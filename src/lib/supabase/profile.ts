import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Profile } from "@/lib/types";

// Profiles are normally inserted right after signUp() while the session is
// live. If Supabase's "confirm email" setting is on, signUp() returns no
// session, so we fall back to creating the row here from the signup-time
// metadata the first time the confirmed user logs in.
export async function getOrCreateProfile(
  supabase: SupabaseClient,
  user: User
): Promise<Profile> {
  const { data: existing } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) return existing as Profile;

  const meta = user.user_metadata ?? {};
  const { data: created, error } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      role: meta.role ?? "customer",
      name: meta.name ?? "",
      phone: meta.phone ?? null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return created as Profile;
}

export function dashboardPathForRole(role: Profile["role"]) {
  if (role === "merchant") return "/merchant";
  if (role === "admin") return "/admin";
  return "/customer";
}
