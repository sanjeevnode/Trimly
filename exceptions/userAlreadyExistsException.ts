export class UserAlreadyExistsException extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(email: string) {
    super(`User with email '${email}' already exists`);
    this.name = "UserAlreadyExistsException";
    this.statusCode = 409;
    this.code = "USER_ALREADY_EXISTS";

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, UserAlreadyExistsException);
    }
  }
}
