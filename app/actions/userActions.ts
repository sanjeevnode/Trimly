"use server";

import { RegisterUserData } from "@/types/registerUserType";
import connectToDB from "../../config/database";
import { UserService } from "@/service/userService";
import { UserAlreadyExistsException } from "@/exceptions";
import { getCurrentUser } from "@/lib/session";
import { TUser, UserAuthType } from "@/types/user";
import { ActionResult } from "@/types/shortUrl";

const NAME_MAX = 80;
const PASSWORD_MIN = 6;
const PASSWORD_MAX = 128;

export async function registerUser(data: RegisterUserData) {
  try {
    const { email, password, name } = data;
    const authType = UserAuthType.CREDENTIALS;

    if (!email || !password || !name) {
      throw new Error("Missing Info");
    }
    await connectToDB();
    const user = await UserService.createUser({
      name,
      email,
      password,
      authType,
    });

    return user;
  } catch (error: unknown) {
    console.error("Registration error:", error);
    if (error instanceof UserAlreadyExistsException) {
      throw new Error("User already exists");
    }
    throw new Error("Failed to register user");
  }
}

export async function getMyAccount(): Promise<TUser | null> {
  try {
    return await getCurrentUser();
  } catch (error) {
    console.error("Error reading the signed-in user:", error);
    return null;
  }
}

export async function updateMyName(name: string): Promise<ActionResult<{ name: string }, "name">> {
  const user = await getMyAccount();
  if (!user) return { ok: false, error: "Log in again to change your name" };

  const clean = (name || "").trim();
  if (!clean) return { ok: false, error: "Enter your name", field: "name" };
  if (clean.length > NAME_MAX) return { ok: false, error: `Use at most ${NAME_MAX} characters`, field: "name" };

  try {
    const updated = await UserService.updateUser(user.id, { name: clean });
    if (!updated) return { ok: false, error: "Could not save your name" };
    return { ok: true, data: { name: updated.name } };
  } catch (error) {
    console.error("Error updating name:", error);
    return { ok: false, error: "Could not save your name" };
  }
}

export async function changeMyPassword(
  current: string,
  next: string
): Promise<ActionResult<null, "current" | "password">> {
  const user = await getMyAccount();
  if (!user) return { ok: false, error: "Log in again to change your password" };
  if (user.authType !== UserAuthType.CREDENTIALS) {
    return { ok: false, error: "This account signs in with Google and has no password" };
  }
  if (!next || next.length < PASSWORD_MIN) {
    return { ok: false, error: `Use at least ${PASSWORD_MIN} characters`, field: "password" };
  }
  if (next.length > PASSWORD_MAX) {
    return { ok: false, error: `Use at most ${PASSWORD_MAX} characters`, field: "password" };
  }

  try {
    const valid = await UserService.authenticateUser(user.email, current || "").catch(() => null);
    if (!valid) return { ok: false, error: "That is not your current password", field: "current" };
    await UserService.updateUser(user.id, { name: user.name, password: next });
    return { ok: true, data: null };
  } catch (error) {
    console.error("Error changing password:", error);
    return { ok: false, error: "Could not change your password" };
  }
}
