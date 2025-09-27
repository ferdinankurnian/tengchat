"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

export function SignInForm() {
  const { signIn } = useAuthActions();
  const setupUserProfile = useMutation(api.users.setupUserProfile);

  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.target as HTMLFormElement);

    if (flow === "signIn") {
      formData.set("flow", "signIn");
      await signIn("password", formData)
        .catch((error) => {
          console.error(error);
          toast.error("Could not sign in. Check your email and password.");
        })
        .finally(() => {
          setSubmitting(false);
        });
    } else {
      formData.set("flow", "signUp");
      const name = formData.get("name") as string;
      localStorage.setItem("tengchat_signup_name", name);

      try {
        // This will create the auth user and trigger a redirect
        await signIn("password", formData);
      } catch (error: any) {
        // Clear the stored name if sign-in fails
        localStorage.removeItem("tengchat_signup_name");
        let toastTitle = "Could not sign up. Please try again.";
        if (error.message?.includes("Invalid password")) {
          toastTitle = "Password must be at least 10 characters long.";
        } else if (error.message?.includes("User already exists")) {
          toastTitle = "An account with this email already exists. Please sign in.";
        }
        toast.error(toastTitle);
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="w-full">
      <form className="flex flex-col gap-form-field" onSubmit={handleSubmit}>
        {flow === "signUp" && (
          <>
            <input
              className="auth-input-field"
              name="name"
              placeholder="Name"
              required
            />
          </>
        )}
        <input
          className="auth-input-field"
          type="email"
          name="email"
          placeholder="Email"
          required
        />
        <input
          className="auth-input-field"
          type="password"
          name="password"
          placeholder="Password"
          required
        />
        <button className="auth-button" type="submit" disabled={submitting}>
          {submitting
            ? flow === "signIn"
              ? "Signing in..."
              : "Signing up..."
            : flow === "signIn"
            ? "Sign in"
            : "Sign up"}
        </button>
        <div className="text-center text-sm text-secondary">
          <span>
            {flow === "signIn"
              ? "Don't have an account? "
              : "Already have an account? "}
          </span>
          <button
            type="button"
            className="text-[#d63384] hover:text-[#d63384]/80 hover:underline font-medium cursor-pointer"
            onClick={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
          >
            {flow === "signIn" ? "Sign up instead" : "Sign in instead"}
          </button>
        </div>
      </form>
    </div>
  );
}