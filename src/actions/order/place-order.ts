"use server";

import { auth } from "@/auth.config";
import { Address, Size } from "@/interfaces";
import prisma from "@/lib/prisma";

interface ProductoOrder {
  productId: string;
  quantity: number;
  size: Size;
}
export const placeOrder = async (
  productIds: ProductoOrder[],
  address: Address,
) => {
  const session = await auth();
  const userId = session?.user.id;
  if (!userId) {
    return {
      ok: false,
      message: "No hay sesión de usuario",
    };
  }

  // optenemos productos
  const products = await prisma.product.findMany({
    where: {
      id: {
        in: productIds.map((p) => p.productId),
      },
    },
  });

  // calculamos los montos
  const itemsInOrder = productIds.reduce((count, p) => count + p.quantity, 0);
  // totales tax, subtotal
  const { subTotal, tax, total } = productIds.reduce(
    (totals, item) => {
      const product = products.find((product) => product.id === item.productId);
      if (!product) throw new Error(`${item.productId} no existe - 500`);

      const productQuantity = item.quantity;
      const subTotal = product.price * productQuantity;

      totals.subTotal += subTotal;
      totals.tax += subTotal * 0.15;
      totals.total += subTotal * 1.15;
      return totals;
    },
    { subTotal: 0, tax: 0, total: 0 },
  );

  try {
    // transacción en base de datos
    const prismaTx = await prisma.$transaction(async (tx) => {
      // 1. actualizar stock de los productos

      const updatedProductsPromises = products.map((product) => {
        // acumular valores
        const productQuantity = productIds
          .filter((p) => p.productId === product.id)
          .reduce((acc, item) => item.quantity + acc, 0);
        if (productQuantity === 0)
          throw new Error(`${product.id} no tiene cantidad definida`);

        return tx.product.update({
          where: { id: product.id },
          data: {
            inStock: {
              decrement: productQuantity,
            },
          },
        });
      });

      const updatedProducts = await Promise.all(updatedProductsPromises);

      //verificar no numeros negativos

      updatedProducts.forEach((product) => {
        if (product.inStock < 0) {
          throw new Error(`${product.title} no tiene inventario suficiente`);
        }
      });

      // 2 crear la orden - encabezado - detalle

      const order = await tx.order.create({
        data: {
          userId: userId,
          itemsInOrder: itemsInOrder,
          subTotal: subTotal,
          tax: tax,
          total: total,
          OrderItem: {
            createMany: {
              data: productIds.map((p) => ({
                productId: p.productId,
                quantity: p.quantity,
                size: p.size,
                price:
                  products.find((product) => product.id === p.productId)
                    ?.price ?? 0,
              })),
            },
          },
        },
      });

      console.log(1);
      // 3 crear la direccion de la orden

      const country = await tx.country.findUnique({
        where: {
          id: address.country,
        },
      });
      if (!country) throw new Error("error with countries");

      const addressStored = await tx.orderAddress.create({
        data: {
          address: address.address,
          city: address.city,
          firstName: address.firstName,
          lastName: address.lastName,
          phone: address.phone,
          postalCode: address.postalCode,
          address2: address.address2,
          countryId: country?.id,
          orderId: order.id,
        },
      });
      console.log(2);
      return {
        updatedProducts: updatedProducts,
        order: order,
        address: addressStored,
      };
    });

    return {
      ok: true,
      order: prismaTx.order,
      prismaTx,
    };
  } catch (error: any) {
    return {
      ok: false,
      message: error?.message,
    };
  }
};
