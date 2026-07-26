"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function DeleteMenuItemButton({ itemId, name }: { itemId: string; name: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Remove "${name}" from your menu?`)) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase.from("menu_items").delete().eq("id", itemId);
    if (error) {
      window.alert(error.message);
      setDeleting(false);
      return;
    }
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="text-sm text-stone-400 hover:text-red-600 disabled:opacity-50"
    >
      {deleting ? "Removing..." : "Delete"}
    </button>
  );
}
