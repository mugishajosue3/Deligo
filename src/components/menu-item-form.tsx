"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import type { MenuItem } from "@/lib/types";

export function MenuItemForm({
  merchantId,
  initial,
}: {
  merchantId: string;
  initial?: MenuItem;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [priceRwf, setPriceRwf] = useState(
    initial ? String(initial.price_rwf) : ""
  );
  const [category, setCategory] = useState(initial?.category ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const price = Number(priceRwf);
    if (!Number.isInteger(price) || price < 0) {
      setError("Price must be a whole number of RWF.");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const payload = {
      merchant_id: merchantId,
      name,
      price_rwf: price,
      category,
      description: description || null,
      image_url: imageUrl || null,
    };

    const { error: saveError } = initial
      ? await supabase.from("menu_items").update(payload).eq("id", initial.id)
      : await supabase.from("menu_items").insert(payload);

    if (saveError) {
      setError(saveError.message);
      setLoading(false);
      return;
    }

    router.push("/merchant/menu");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-stone-700 mb-1">
          Name
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-stone-700 mb-1">
            Price (RWF)
          </label>
          <input
            id="price"
            type="number"
            min={0}
            step={1}
            required
            value={priceRwf}
            onChange={(e) => setPriceRwf(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
          />
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-stone-700 mb-1">
            Category
          </label>
          <input
            id="category"
            type="text"
            required
            placeholder="e.g. Mains"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-stone-700 mb-1"
        >
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="image" className="block text-sm font-medium text-stone-700 mb-1">
          Image URL
        </label>
        <input
          id="image"
          type="url"
          placeholder="https://..."
          value={imageUrl ?? ""}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium px-6 py-2.5 transition-colors disabled:opacity-50"
        >
          {loading ? "Saving..." : initial ? "Save changes" : "Add item"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/merchant/menu")}
          className="rounded-lg border border-stone-300 text-stone-600 hover:border-stone-400 text-sm font-medium px-6 py-2.5 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
