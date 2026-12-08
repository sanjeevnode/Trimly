"use client";

import CustomButton from "@/components/custom/CustomButton";
import CustomTextField from "@/components/custom/CustomTextField";
import { userStore } from "@/store/userStore";
import { Pencil, Save, X } from "lucide-react";
import React, { useState, useEffect } from "react";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { updateUser } from "../actions/userActions";

export default function Profile() {
    const { user, syncUser } = userStore();
    const [isLoading, setIsLoading] = useState(false);
    const [changePassword, setChangePassword] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const { register, handleSubmit, reset } = useForm<FieldValues>({
        defaultValues: {
            name: "",
            email: "",
            password: "",
            cpassword: "",
        },
    });

    useEffect(() => {
        if (user) {
            reset({
                name: user.name || "",
                email: user.email || "",
                password: "",
                cpassword: "",
            });
        }
    }, [user, reset]);

    const toggleChangePassword = () => {
        if (isLoading || !isEdit) return;
        setChangePassword(!changePassword);
    };

    const toggleEdit = () => {
        if (isLoading) return;
        if (isEdit) {
            setChangePassword(false);
        }
        setIsEdit(!isEdit);
    };

    const onSubmit: SubmitHandler<FieldValues> = async (data) => {
        setIsLoading(true);
        try {
            if (!isEdit || !user) return;
            const { name, password, cpassword } = data;
            if (changePassword) {
                if (password && password.length < 6) {
                    toast.error("Password must be at least 6 characters long");
                    return;
                }
                if (password && password !== cpassword) {
                    toast.error("Passwords do not match");
                    return;
                }
            }
            await updateUser(
                {
                    id: user?.id,
                    updateData: {
                        name,
                        password,
                    },
                }
            );
            await syncUser(user.email);
            setIsEdit(false);
            setChangePassword(false);
            toast.success("Profile updated");
        } catch (error) {
            console.error("Failed to update profile:", error);
            toast.error("Could not update your profile");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="wrap py-12 sm:py-16">
            <div className="mx-auto flex max-w-[48rem] flex-col gap-8">
                <div className="flex flex-col gap-2">
                    <h1 className="text-[length:var(--text-3xl)]">Profile</h1>
                    <p className="text-ink-2">Manage your account settings</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="cut flex flex-col">
                    <div className="flex items-center justify-between gap-4 border-b border-rule px-6 py-4 sm:px-8">
                        <h2 className="text-[length:var(--text-lg)] font-medium">Account settings</h2>
                        {
                            isEdit ? (
                                <div className="flex items-center gap-2">
                                    <CustomButton
                                        type="button"
                                        disabled={isLoading}
                                        className="key--sm"
                                        variant="NORMAL"
                                        onClick={toggleEdit}
                                    >
                                        <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                        <span>Cancel</span>
                                    </CustomButton>
                                    <CustomButton
                                        type="submit"
                                        isLoading={isLoading}
                                        loadingText="Saving"
                                        className="key--sm"
                                    >
                                        <Save className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                        <span>Save</span>
                                    </CustomButton>
                                </div>
                            ) : (
                                <CustomButton
                                    type="button"
                                    onClick={toggleEdit}
                                    className="key--sm"
                                    variant="NORMAL"
                                >
                                    <Pencil className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                    <span>Edit</span>
                                </CustomButton>
                            )
                        }
                    </div>

                    <div className="grid grid-cols-1 gap-6 px-6 py-6 sm:px-8 sm:py-8 md:grid-cols-2">

                        <CustomTextField
                            type="email"
                            label="Email"
                            placeholder="you@example.com"
                            disabled
                            required
                            {...register("email", { required: true })}
                        />

                        <CustomTextField
                            label="Name"
                            placeholder="Your name"
                            disabled={isLoading || !isEdit}
                            required
                            {...register("name", { required: true })}
                        />

                        <div className="md:col-span-2">
                            <input
                                type="checkbox"
                                id="changePassword"
                                className="size-4 cursor-pointer accent-accent align-middle disabled:cursor-not-allowed"
                                disabled={isLoading || !isEdit}
                                checked={changePassword && isEdit}
                                onChange={toggleChangePassword}
                            />
                            <label
                                htmlFor="changePassword"
                                className={`ml-2 align-middle text-sm ${isEdit ? "cursor-pointer text-ink" : "text-muted"}`}
                                onClick={toggleChangePassword}
                            >
                                Change password
                            </label>
                        </div>
                        {changePassword && (
                            <>
                                <CustomTextField
                                    type="password"
                                    label="New password"
                                    isPassword
                                    placeholder="At least 6 characters"
                                    disabled={isLoading || !isEdit}
                                    required
                                    {...register("password", { required: true })}
                                />

                                <CustomTextField
                                    type="password"
                                    isPassword
                                    label="Confirm password"
                                    placeholder="Type it again"
                                    disabled={isLoading || !isEdit}
                                    required
                                    {...register("cpassword", { required: true })}
                                />
                                <p className="text-sm text-muted md:col-span-2">
                                    Passwords must be at least 6 characters long
                                </p>
                            </>
                        )}

                    </div>
                </form>
            </div>
        </div>
    );
}
