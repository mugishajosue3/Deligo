import { redirect } from "next/navigation";
import { RoleHeader } from "@/components/role-header";
import { RestaurantSetupForm } from "@/components/restaurant-setup-form";
import { createClient } from "@/lib/supabase/server";
import { dashboardPathForRole, getOrCreateProfile } from "@/lib/supabase/profile";
import { getMerchantForOwner } from "@/lib/supabase/merchant";

export default async function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await getOrCreateProfile(supabase, user);
  if (profile.role !== "merchant") redirect(dashboardPathForRole(profile.role));

  const merchant = await getMerchantForOwner(supabase, user.id);

  return (
    <div className="flex-1 flex flex-col bg-stone-50">
      <RoleHeader
        name={profile.name}
        links={
          merchant
            ? [
                { href: "/merchant", label: "Orders" },
                { href: "/merchant/menu", label: "Menu" },
              ]
            : []
        }
      />
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
        {merchant ? children : <RestaurantSetupForm />}
      </main>
    </div>
  );
}
