"use client"

import { Loader2Icon } from 'lucide-react'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react'
import { FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { RegisterUserData } from '@/types/registerUserType';
import { registerUser } from '@/app/actions/userActions';
import { UserAuthType } from '@/types/user';
import CustomTextField from '@/components/custom/CustomTextField';


type Variant = "LOGIN" | "REGISTER";

export default function Login() {
    const [variant, setVariant] = useState<Variant>("LOGIN");
    const [isLoading, setIsLoading] = useState(false);
    const session = useSession();
    const router = useRouter();

    useEffect(() => {
        if (session?.status === "authenticated") {
            const next = new URLSearchParams(window.location.search).get("callbackUrl");
            router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/")
        }
    }, [session?.status, router])


    const toggleVariant = useCallback(() => {
        if (variant === "LOGIN") {
            setVariant("REGISTER");
        } else {
            setVariant("LOGIN");
        }
    }, [variant]);


    const {
        register,
        handleSubmit,
    } = useForm<FieldValues>({
        defaultValues: {
            name: "",
            email: "",
            password: "",
        },
    });

    const onSubmit: SubmitHandler<FieldValues> = async (data) => {
        try {
            setIsLoading(true);
            if (variant === "REGISTER") {
                const userInfo: RegisterUserData = {
                    name: data.name,
                    email: data.email,
                    password: data.password,
                    authType: UserAuthType.CREDENTIALS,
                };
                await registerUser(userInfo)
                toast.success("Account created. Log in to continue");
                setVariant("LOGIN");

            } else {
                const result = await signIn("credentials", {
                    email: data.email,
                    password: data.password,
                    redirect: false,
                });

                if (result?.error) {
                    throw new Error("Invalid credentials");
                }
            }
        } catch (error: Error | unknown) {
            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error("Something went wrong");
            }

        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="wrap flex justify-center py-10 sm:py-14">
            <div className="flex w-full max-w-[26rem] flex-col gap-8">
                <div className="flex flex-col gap-3">
                    <h1 className="text-[length:var(--text-3xl)]">
                        {
                            variant === "LOGIN" ? "Log in to Trimly" : "Create a Trimly account"
                        }
                    </h1>
                    <p className="text-ink-2">
                        {
                            variant === "LOGIN" ?
                                "Log in to your account to continue"
                                :
                                "Create a new account to get started"
                        }
                    </p>
                </div>

                <div className="cut flex flex-col gap-6 p-6 sm:p-8">
                    <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
                        {
                            variant === "REGISTER" && (
                                <CustomTextField
                                    label="Name"
                                    placeholder="Your name"
                                    disabled={isLoading}
                                    required
                                    {...register("name", { required: true })}
                                />
                            )
                        }
                        <CustomTextField
                            type='email'
                            label='Email'
                            placeholder="you@example.com"
                            disabled={isLoading}
                            required
                            className="w-full"
                            {...register("email", { required: true })}
                        />

                        <CustomTextField
                            label="Password"
                            placeholder="At least 6 characters"
                            disabled={isLoading}
                            required
                            isPassword={true}
                            {...register("password", { required: true, minLength: 6 })}
                        />

                        <button
                            type="submit"
                            disabled={isLoading}
                            aria-busy={isLoading || undefined}
                            className="key key--primary mt-1 w-full"
                        >
                            {isLoading ? (
                                <span className='flex w-full items-center justify-center gap-2'>
                                    <Loader2Icon className="size-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                                    <span>{variant === "LOGIN" ? "Logging in" : "Creating account"}</span>
                                </span>
                            ) :
                                variant === "LOGIN" ? "Log in" : "Create account"
                            }
                        </button>
                    </form>

                    <div className="flex flex-col gap-6">
                        <div className="flex items-center gap-3 text-sm text-muted">
                            <span className="h-px flex-1 bg-rule" aria-hidden="true" />
                            <span>Or continue with</span>
                            <span className="h-px flex-1 bg-rule" aria-hidden="true" />
                        </div>


                        <button
                            onClick={() => {
                                signIn("google", {
                                    redirect: false,
                                })
                            }}
                            className="key w-full">
                            <svg className="size-[18px]" viewBox="0 0 24 24" aria-hidden="true">
                                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            <span>Google</span>
                        </button>

                    </div>
                </div>

                <div className="text-center">
                    {
                        variant === "LOGIN" ? (
                            <p className="text-sm text-ink-2">
                                Don&apos;t have an account?{" "}
                                <button
                                    onClick={toggleVariant}
                                    className="text-link inline-flex min-h-11 items-center font-medium cursor-pointer"
                                >
                                    Create an account
                                </button>
                            </p>
                        ) : (
                            <p className="text-sm text-ink-2">
                                Already have an account?{" "}
                                <button
                                    onClick={toggleVariant}
                                    className="text-link inline-flex min-h-11 items-center font-medium cursor-pointer"
                                >
                                    Log in
                                </button>
                            </p>
                        )
                    }
                </div>
            </div>
        </div>
    )
}
