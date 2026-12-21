import { cookies } from "next/headers";
import { verifyToken } from "../jwt";
import { prisma } from "../prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function getCurrentUser() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  return session.user;
}

export async function getCurrentUserData() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return null;
  }

  return prisma.user.findUnique({
    where: {
      id: currentUser.id,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      image: true,
    },
  });
}

export async function requireAuth() {
  const user = await getCurrentUserData();

  if (!user) {
    redirect("/login");
  }

  return user;
}