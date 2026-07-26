import type { SupabaseClient } from "@supabase/supabase-js";
import type { Merchant } from "@/lib/types";

export async function getMerchantForOwner(
  supabase: SupabaseClient,
  ownerId: string
): Promise<Merchant | null> {
  const { data } = await supabase
    .from("merchants")
    .select("*")
    .eq("owner_id", ownerId)
    .maybeSingle();

  return data as Merchant | null;
}
