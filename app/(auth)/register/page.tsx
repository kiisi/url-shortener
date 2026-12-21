"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, User } from "lucide-react";
import {
  AuthCard,
  AuthHeader,
  AuthFooter,
  FormInput,
  PasswordInput,
  PasswordStrength,
  LoadingButton,
  SocialLoginButtons,
  FormDivider,
} from "@/app/components/auth";
import { registerSchema, type RegisterFormData } from "@/validation/auth";
import { cn } from "@/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { signInWithGitHub, signInWithGoogle } from "../login/action";

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const password = watch("password");

  async function onSubmit(payload: RegisterFormData) {
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data: { message?: string; field?: string } | null =
        await response.json().catch(() => null);

      console.log(data);

      if (!response.ok) {
        if (response.status === 409) {
          toast.error(data?.message ?? "This email is already registered")
        } else {
          toast.error(data?.message ?? "Couldn't create your account. Please try again.");
        }
        return; // stay on the page
      }

      toast.success(data?.message ?? "Account created!");
      router.push("/home");
      router.refresh();
    }
    catch (error) {
      console.log(error)
    }
    finally {
      setIsLoading(false);
    }
    console.log("Register:", payload);
    setIsLoading(false);
  }

  return (
    <AuthCard>
      <AuthHeader
        title="Create your account"
        description="Start shortening links in seconds"
      />

      <SocialLoginButtons
        signInWithGoogle={signInWithGoogle}
        signInWithGitHub={signInWithGitHub}
        isLoading={isLoading}
      />

      <FormDivider />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormInput
          label="First name"
          type="text"
          placeholder="John"
          icon={User}
          autoComplete="firstName"
          error={errors.firstName?.message}
          {...register("firstName")}
        />

        <FormInput
          label="Last name"
          type="text"
          placeholder="Doe"
          icon={User}
          autoComplete="lastName"
          error={errors.lastName?.message}
          {...register("lastName")}
        />

        <FormInput
          label="Email address"
          type="email"
          placeholder="you@example.com"
          icon={Mail}
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="space-y-3">
          <PasswordInput
            label="Password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordStrength password={password || ""} />
        </div>

        <PasswordInput
          label="Confirm password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {/* Terms checkbox */}
        <div className="pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              className={cn(
                "mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary/20 accent-primary cursor-pointer shrink-0",
                errors.acceptTerms && "border-danger"
              )}
              {...register("acceptTerms")}
            />
            <span className="text-xs text-paragraph leading-relaxed">
              I agree to the{" "}
              <a
                href="#"
                className="font-medium text-primary hover:text-primary-hover transition-colors"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="#"
                className="font-medium text-primary hover:text-primary-hover transition-colors"
              >
                Privacy Policy
              </a>
            </span>
          </label>
          {errors.acceptTerms && (
            <p
              role="alert"
              className="text-xs text-danger mt-1.5 ml-6 animate-fade-in"
            >
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <LoadingButton type="submit" loading={isLoading} className="mt-2">
          Create account
        </LoadingButton>
      </form>

      <AuthFooter
        text="Already have an account?"
        linkText="Sign in"
        href="/login"
      />
    </AuthCard>
  );
}
