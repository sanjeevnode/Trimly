import { getServerSession } from "next-auth";
import { authOptions } from "@/config/auth";
import { UserService } from "@/service/userService";
import { TUser } from "@/types/user";

/**
 * The signed-in user, read from the session cookie on the server. Server
 * actions use this instead of trusting an id sent by the browser.
 */
export async function getCurrentUser(): Promise<TUser | null> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) return null;
  return UserService.findUserByEmail(email);
}
