import { notFound } from "next/navigation";
import { MenuItemForm } from "@/components/menu-item-form";
import { createClient } from "@/lib/supabase/server";
import { getMerchantForOwner } from "@/lib/supabase/merchant";
import type { MenuItem } from "@/lib/types";

export default async function EditMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const merchant = await getMerchantForOwner(supabase, user!.id);

  const { data: item } = await supabase
    .from("menu_items")
    .select("*")
    .eq("id", id)
    .maybeSingle<MenuItem>();

  if (!item || item.merchant_id !== merchant!.id) notFound();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900">Edit menu item</h1>
      <div className="mt-6">
        <MenuItemForm merchantId={merchant!.id} initial={item} />
      </div>
    </div>
  );
}
