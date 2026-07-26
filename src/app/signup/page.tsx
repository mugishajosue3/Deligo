"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/logo";
import { createClient } from "@/lib/supabase/client";
import { dashboardPathForRole, getOrCreateProfile } from "@/lib/supabase/profile";
import type { Role } from "@/lib/types";

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<Extract<Role, "customer" | "merchant">>(
    "customer"
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role, name, phone } },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (!data.session || !data.user) {
      // Email confirmation is required — profile gets created on first login.
      setCheckEmail(true);
      setLoading(false);
      return;
    }

    try {
      const profile = await getOrCreateProfile(supabase, data.user);
      router.push(dashboardPathForRole(profile.role));
      router.refresh();
    } catch {
      setError("Account created, but couldn't set up your profile. Try logging in.");
      setLoading(false);
    }
  }

  if (checkEmail) {
    return (
      <div className="flex-1 flex items-center justify-center bg-brand-light px-4 py-12">
        <div className="w-full max-w-sm text-center">
          <div className="mb-8 flex justify-center">
            <Logo />
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
            <h1 className="text-xl font-semibold text-stone-900 mb-2">
              Check your email
            </h1>
            <p className="text-sm text-stone-500">
              We sent a confirmation link to <strong>{email}</strong>. Confirm
              your account, then log in.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium py-2.5 px-6 transition-colors"
            >
              Go to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center bg-brand-light px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
          <h1 className="text-xl font-semibold text-stone-900 mb-1">
            Create your account
          </h1>
          <p className="text-sm text-stone-500 mb-6">
            Order from local restaurants or list your own.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="block text-sm font-medium text-stone-700 mb-1">
                I am a...
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    role === "customer"
                      ? "border-brand bg-brand-light text-brand-dark"
                      : "border-stone-300 text-stone-600 hover:border-stone-400"
                  }`}
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setRole("merchant")}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    role === "merchant"
                      ? "border-brand bg-brand-light text-brand-dark"
                      : "border-stone-300 text-stone-600 hover:border-stone-400"
                  }`}
                >
                  Restaurant owner
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Full name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Phone number
              </label>
              <input
                id="phone"
                type="tel"
                required
                placeholder="07XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium py-2.5 transition-colors disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-stone-500">
          Already have an account?{" "}
          <Link href="/login" className="text-brand font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
