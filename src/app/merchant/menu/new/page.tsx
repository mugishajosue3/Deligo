import { MenuItemForm } from "@/components/menu-item-form";
import { createClient } from "@/lib/supabase/server";
import { getMerchantForOwner } from "@/lib/supabase/merchant";

export default async function NewMenuItemPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const merchant = await getMerchantForOwner(supabase, user!.id);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900">Add menu item</h1>
      <div className="mt-6">
        <MenuItemForm merchantId={merchant!.id} />
      </div>
    </div>
  );
}
