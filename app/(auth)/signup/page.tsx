"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup } from "../actions";
import { FormMessage } from "@/components/FormMessage";

export default function SignupPage() {
  const [state, action, pending] = useActionState(signup, null);

  return (
    <form action={action} className="card space-y-4 p-5">
      <h2 className="text-lg font-semibold">Create your account</h2>
      <FormMessage state={state} />
      <div>
        <label htmlFor="full_name" className="label">Full name</label>
        <input id="full_name" name="full_name" autoComplete="name" required maxLength={120} className="input" />
      </div>
      <div>
        <label htmlFor="matric_number" className="label">Matric number</label>
        <input id="matric_number" name="matric_number" required maxLength={40} className="input uppercase" />
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
        <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Creating account…" : "Sign up"}
      </button>
      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
