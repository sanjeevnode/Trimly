import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth";
import { UserService } from "@/service/userService";
import { TUser } from "@/types/user";

export async function getCurrentUser(): Promise<TUser | null> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) return null;
  return UserService.findUserByEmail(email);
}
