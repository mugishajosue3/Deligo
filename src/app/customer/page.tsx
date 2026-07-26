import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Merchant } from "@/lib/types";

export default async function CustomerHome() {
  const supabase = await createClient();
  const { data: merchants } = await supabase
    .from("merchants")
    .select("*")
    .order("name");

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900">Restaurants</h1>
      <p className="mt-1 text-stone-500">Order from restaurants near you.</p>

      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(merchants as Merchant[] | null)?.map((merchant) => (
          <Link
            key={merchant.id}
            href={`/customer/restaurants/${merchant.id}`}
            className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <div className="h-12 w-12 rounded-xl bg-brand-light text-brand flex items-center justify-center text-xl font-semibold">
              {merchant.name.charAt(0)}
            </div>
            <h2 className="mt-4 font-semibold text-stone-900">{merchant.name}</h2>
            <p className="mt-1 text-sm text-stone-500">{merchant.address}</p>
          </Link>
        ))}
      </div>

      {merchants?.length === 0 && (
        <p className="mt-8 text-stone-500">No restaurants available yet.</p>
      )}
    </div>
  );
}
