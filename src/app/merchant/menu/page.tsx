import Link from "next/link";
import { DeleteMenuItemButton } from "@/components/delete-menu-item-button";
import { createClient } from "@/lib/supabase/server";
import { formatRwf } from "@/lib/format";
import { getMerchantForOwner } from "@/lib/supabase/merchant";
import type { MenuItem } from "@/lib/types";

export default async function MerchantMenuPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const merchant = await getMerchantForOwner(supabase, user!.id);

  const { data: menuItems } = await supabase
    .from("menu_items")
    .select("*")
    .eq("merchant_id", merchant!.id)
    .order("category")
    .returns<MenuItem[]>();

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Menu</h1>
          <p className="mt-1 text-stone-500">Manage what customers can order.</p>
        </div>
        <Link
          href="/merchant/menu/new"
          className="rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium px-4 py-2 transition-colors"
        >
          Add item
        </Link>
      </div>

      {(!menuItems || menuItems.length === 0) && (
        <p className="mt-8 text-stone-500">No menu items yet. Add your first one.</p>
      )}

      <div className="mt-6 bg-white rounded-2xl border border-stone-200 shadow-sm divide-y divide-stone-100">
        {menuItems?.map((item) => (
          <div key={item.id} className="p-4 flex items-center gap-4">
            {item.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image_url}
                alt={item.name}
                className="h-14 w-14 rounded-lg object-cover shrink-0"
              />
            ) : (
              <div className="h-14 w-14 rounded-lg bg-stone-100 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-stone-900">{item.name}</p>
              <p className="text-sm text-stone-500">
                {item.category} · {formatRwf(item.price_rwf)}
              </p>
            </div>
            <Link
              href={`/merchant/menu/${item.id}/edit`}
              className="text-sm font-medium text-brand hover:underline"
            >
              Edit
            </Link>
            <DeleteMenuItemButton itemId={item.id} name={item.name} />
          </div>
        ))}
      </div>
    </div>
  );
}
