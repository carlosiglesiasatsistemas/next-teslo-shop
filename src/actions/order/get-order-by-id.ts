"use server";

import { auth } from "@/auth.config";
import prisma from "@/lib/prisma";

export const getOrderById = async (id: string) => {
  const session = await auth();
  const order = await prisma.order.findUnique({
    where: {
      id: id,
    },
    include: {
      OrderAddress: true,
      OrderItem: {
        select: {
          price: true,
          quantity: true,
          size: true,
          product: {
            select: {
              title: true,
              slug: true,
              ProductImage: {
                select: {
                  url: true,
                },
                take: 1,
              },
            },
          },
        },
      },
    },
  });
  if (!order) throw `${id} no existe`;
  if (session?.user.role === "user") {
    if (session.user.id !== order.userId)
      throw `${id} no es del usuario ${session.user.id}`;
  }

  return {
    ok: true,
    order: order,
  };
};
