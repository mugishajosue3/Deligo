import { redirect } from "next/navigation";
import { RoleHeader } from "@/components/role-header";
import { CartProvider } from "@/components/cart-context";
import { CartLink } from "@/components/cart-link";
import { createClient } from "@/lib/supabase/server";
import { dashboardPathForRole, getOrCreateProfile } from "@/lib/supabase/profile";

export default async function CustomerLayout({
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
  if (profile.role !== "customer") redirect(dashboardPathForRole(profile.role));

  return (
    <CartProvider>
      <div className="flex-1 flex flex-col bg-stone-50">
        <RoleHeader
          name={profile.name}
          links={[
            { href: "/customer", label: "Restaurants" },
            { href: "/customer/orders", label: "My orders" },
          ]}
          extra={<CartLink />}
        />
        <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
          {children}
        </main>
      </div>
    </CartProvider>
  );
}
