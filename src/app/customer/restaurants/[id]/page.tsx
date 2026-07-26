import Link from "next/link";
import { notFound } from "next/navigation";
import { MenuList } from "@/components/menu-list";
import { createClient } from "@/lib/supabase/server";
import type { MenuItem } from "@/lib/types";

export default async function RestaurantMenuPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: merchant } = await supabase
    .from("merchants")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!merchant) notFound();

  const { data: menuItems } = await supabase
    .from("menu_items")
    .select("*")
    .eq("merchant_id", id)
    .order("category");

  return (
    <div>
      <Link
        href="/customer"
        className="text-sm text-stone-500 hover:text-stone-700"
      >
        ← All restaurants
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-stone-900">
        {merchant.name}
      </h1>
      <p className="text-stone-500">{merchant.address}</p>

      <div className="mt-6">
        <MenuList
          merchantId={merchant.id}
          merchantName={merchant.name}
          menuItems={(menuItems as MenuItem[] | null) ?? []}
        />
      </div>

      {menuItems?.length === 0 && (
        <p className="mt-8 text-stone-500">This restaurant has no menu items yet.</p>
      )}
    </div>
  );
}
