"use server";
import prisma from "@/lib/prisma";

export const geStockBySlug = async (slug: string) => {
  try {
    const product = await prisma.product.findFirst({
      where: {
        slug: slug,
      },
    });
    console.log("product stock is", product);

    return product?.inStock ?? 0;
  } catch (error) {
    return 0;
  }
};
