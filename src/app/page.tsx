import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { createClient } from "@/lib/supabase/server";
import { dashboardPathForRole, getOrCreateProfile } from "@/lib/supabase/profile";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const profile = await getOrCreateProfile(supabase, user);
    redirect(dashboardPathForRole(profile.role));
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto w-full">
        <Logo />
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium bg-brand hover:bg-brand-dark text-white rounded-lg px-4 py-2 transition-colors"
          >
            Sign up
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center">
        <div className="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12 items-center w-full">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-stone-900 leading-tight">
              Kigali&apos;s favorite meals,{" "}
              <span className="text-brand">delivered.</span>
            </h1>
            <p className="mt-4 text-lg text-stone-600">
              Order from local restaurants across the city. Pay cash on
              delivery — no cards, no hassle.
            </p>
            <div className="mt-8 flex gap-3">
              <Link
                href="/signup"
                className="rounded-lg bg-brand hover:bg-brand-dark text-white font-medium px-6 py-3 transition-colors"
              >
                Order now
              </Link>
              <Link
                href="/signup"
                className="rounded-lg border border-stone-300 hover:border-stone-400 text-stone-700 font-medium px-6 py-3 transition-colors"
              >
                List your restaurant
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { emoji: "🍢", label: "Grilled brochettes" },
              { emoji: "🍚", label: "Pilau & rice dishes" },
              { emoji: "🐟", label: "Fresh tilapia" },
              { emoji: "🥟", label: "Snacks & sides" },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 flex flex-col items-center gap-2 text-center"
              >
                <span className="text-4xl">{item.emoji}</span>
                <span className="text-sm font-medium text-stone-600">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
