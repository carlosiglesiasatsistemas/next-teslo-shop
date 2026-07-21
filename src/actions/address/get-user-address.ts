"use server";

import { Address } from "@/interfaces";
import prisma from "@/lib/prisma";

export const getUserAddress = async (
  userId: string,
): Promise<Address | null> => {
  try {
    const address = await prisma.userAddress.findUnique({ where: { userId } });

    if (!address) return null;
    const { address2, countryId, ...restAddress } = address;
    return {
      ...restAddress,
      country: countryId,
      address2: address2 || undefined,
    };
  } catch (error) {
    console.log(error);
    return null;
  }
};
