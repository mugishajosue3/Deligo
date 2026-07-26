// One-off demo data seeder. Run with: npm run seed
// Requires SUPABASE_SERVICE_ROLE_KEY in .env.local (Project Settings > API > service_role).
// Never expose that key to the browser — this script only runs locally with Node.

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_PASSWORD = "password123";

async function getOrCreateUser({ email, name, phone, role }) {
  const { data: created, error: createError } =
    await supabase.auth.admin.createUser({
      email,
      password: DEMO_PASSWORD,
      email_confirm: true,
    });

  let userId;
  if (createError) {
    if (!/already been registered|already exists/i.test(createError.message)) {
      throw createError;
    }
    // Already seeded before — look the user up instead.
    let page = 1;
    while (!userId) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page,
        perPage: 200,
      });
      if (error) throw error;
      const match = data.users.find((u) => u.email === email);
      if (match) userId = match.id;
      if (data.users.length < 200) break;
      page += 1;
    }
    if (!userId) throw new Error(`Could not find existing user ${email}`);
  } else {
    userId = created.user.id;
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: userId, role, name, phone });
  if (profileError) throw profileError;

  return userId;
}

async function main() {
  console.log("Seeding profiles...");

  await getOrCreateUser({
    email: "admin@demo.dev",
    name: "Admin User",
    phone: "0788000000",
    role: "admin",
  });

  const customer1 = await getOrCreateUser({
    email: "customer1@demo.dev",
    name: "Alice Uwase",
    phone: "0788111111",
    role: "customer",
  });

  const customer2 = await getOrCreateUser({
    email: "customer2@demo.dev",
    name: "Jean Mugisha",
    phone: "0788222222",
    role: "customer",
  });

  const owner1 = await getOrCreateUser({
    email: "owner1@demo.dev",
    name: "Eric Niyonzima",
    phone: "0788333333",
    role: "merchant",
  });

  const owner2 = await getOrCreateUser({
    email: "owner2@demo.dev",
    name: "Marie Ingabire",
    phone: "0788444444",
    role: "merchant",
  });

  const owner3 = await getOrCreateUser({
    email: "owner3@demo.dev",
    name: "Patrick Habimana",
    phone: "0788555555",
    role: "merchant",
  });

  console.log("Seeding merchants...");

  async function upsertMerchant(ownerId, name, address) {
    const { data: existing } = await supabase
      .from("merchants")
      .select("id")
      .eq("owner_id", ownerId)
      .maybeSingle();
    if (existing) return existing.id;

    const { data, error } = await supabase
      .from("merchants")
      .insert({ owner_id: ownerId, name, address })
      .select("id")
      .single();
    if (error) throw error;
    return data.id;
  }

  const merchant1 = await upsertMerchant(
    owner1,
    "Kigali Bites",
    "KG 7 Ave, Kimironko, Kigali"
  );
  const merchant2 = await upsertMerchant(
    owner2,
    "Nyamirambo Grill",
    "Rue de Nyamirambo, Kigali"
  );
  const merchant3 = await upsertMerchant(
    owner3,
    "Kacyiru Kitchen",
    "KG 5 Roundabout, Kacyiru, Kigali"
  );

  console.log("Seeding menu items...");

  async function seedMenu(merchantId, items) {
    const { data: existing } = await supabase
      .from("menu_items")
      .select("id, name")
      .eq("merchant_id", merchantId);
    if (existing && existing.length > 0) {
      return Object.fromEntries(existing.map((i) => [i.name, i.id]));
    }

    const { data, error } = await supabase
      .from("menu_items")
      .insert(items.map((i) => ({ ...i, merchant_id: merchantId })))
      .select("id, name");
    if (error) throw error;
    return Object.fromEntries(data.map((i) => [i.name, i.id]));
  }

  const menu1 = await seedMenu(merchant1, [
    { name: "Beef Brochettes", price_rwf: 3500, description: "Grilled beef skewers with onions and peppers", category: "Grill", image_url: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600" },
    { name: "Chips & Fish", price_rwf: 4000, description: "Crispy fries with fried tilapia fillet", category: "Mains", image_url: "https://images.unsplash.com/photo-1580217593608-61931cefc821?w=600" },
    { name: "Isombe with Beef", price_rwf: 3000, description: "Cassava leaves stewed with beef", category: "Mains", image_url: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600" },
    { name: "Grilled Tilapia", price_rwf: 6000, description: "Whole tilapia, grilled with local spices", category: "Grill", image_url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600" },
    { name: "Pilau Rice", price_rwf: 2500, description: "Spiced rice with vegetables", category: "Sides", image_url: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600" },
    { name: "Mandazi", price_rwf: 500, description: "Sweet fried dough, 3 pieces", category: "Snacks", image_url: "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600" },
  ]);

  const menu2 = await seedMenu(merchant2, [
    { name: "Ubugali n'Isombe", price_rwf: 2500, description: "Cassava paste with cassava leaves", category: "Mains", image_url: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600" },
    { name: "Akabenz", price_rwf: 4500, description: "Rwandan-style roasted pork", category: "Grill", image_url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600" },
    { name: "Chicken Brochette", price_rwf: 3000, description: "Grilled chicken skewers", category: "Grill", image_url: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600" },
    { name: "Mizuzu", price_rwf: 800, description: "Fried sweet plantains", category: "Snacks", image_url: "https://images.unsplash.com/photo-1571167530149-c72f2b71f9d0?w=600" },
    { name: "Ibirayi na Sombe", price_rwf: 2000, description: "Potatoes with cassava leaf stew", category: "Mains", image_url: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600" },
    { name: "Fanta Citron", price_rwf: 1000, description: "Chilled soft drink, 500ml", category: "Drinks", image_url: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=600" },
  ]);

  const menu3 = await seedMenu(merchant3, [
    { name: "Chapati", price_rwf: 500, description: "Pan-fried flatbread", category: "Sides", image_url: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600" },
    { name: "Beef Pilau", price_rwf: 3500, description: "Spiced rice with tender beef", category: "Mains", image_url: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600" },
    { name: "Vegetable Samosa", price_rwf: 600, description: "Crispy pastry with spiced vegetables, 2 pieces", category: "Snacks", image_url: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600" },
    { name: "Roast Chicken", price_rwf: 5000, description: "Quarter chicken, oven roasted", category: "Grill", image_url: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=600" },
    { name: "Ugali na Nyama", price_rwf: 3000, description: "Maize meal with beef stew", category: "Mains", image_url: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600" },
    { name: "Avocado Salad", price_rwf: 1500, description: "Fresh avocado, tomato, and onion salad", category: "Sides", image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600" },
  ]);

  console.log("Seeding orders...");

  async function seedOrder({ customerId, merchantId, status, driverName, items }) {
    const total = items.reduce((sum, i) => sum + i.price_at_order * i.quantity, 0);

    const { data: existing } = await supabase
      .from("orders")
      .select("id")
      .eq("customer_id", customerId)
      .eq("merchant_id", merchantId)
      .eq("total_rwf", total)
      .maybeSingle();
    if (existing) return;

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_id: customerId,
        merchant_id: merchantId,
        status,
        driver_name: driverName,
        total_rwf: total,
      })
      .select("id")
      .single();
    if (orderError) throw orderError;

    const { error: itemsError } = await supabase.from("order_items").insert(
      items.map((i) => ({
        order_id: order.id,
        menu_item_id: i.menu_item_id,
        quantity: i.quantity,
        price_at_order: i.price_at_order,
      }))
    );
    if (itemsError) throw itemsError;
  }

  await seedOrder({
    customerId: customer1,
    merchantId: merchant1,
    status: "delivered",
    driverName: "Emmanuel K.",
    items: [
      { menu_item_id: menu1["Beef Brochettes"], quantity: 2, price_at_order: 3500 },
      { menu_item_id: menu1["Pilau Rice"], quantity: 1, price_at_order: 2500 },
    ],
  });

  await seedOrder({
    customerId: customer1,
    merchantId: merchant2,
    status: "out_for_delivery",
    driverName: "Claude B.",
    items: [
      { menu_item_id: menu2["Akabenz"], quantity: 1, price_at_order: 4500 },
      { menu_item_id: menu2["Mizuzu"], quantity: 2, price_at_order: 800 },
    ],
  });

  await seedOrder({
    customerId: customer2,
    merchantId: merchant3,
    status: "confirmed",
    driverName: null,
    items: [
      { menu_item_id: menu3["Roast Chicken"], quantity: 1, price_at_order: 5000 },
      { menu_item_id: menu3["Chapati"], quantity: 2, price_at_order: 500 },
    ],
  });

  await seedOrder({
    customerId: customer2,
    merchantId: merchant1,
    status: "placed",
    driverName: null,
    items: [{ menu_item_id: menu1["Grilled Tilapia"], quantity: 1, price_at_order: 6000 }],
  });

  await seedOrder({
    customerId: customer1,
    merchantId: merchant3,
    status: "delivered",
    driverName: "Emmanuel K.",
    items: [
      { menu_item_id: menu3["Vegetable Samosa"], quantity: 3, price_at_order: 600 },
      { menu_item_id: menu3["Beef Pilau"], quantity: 1, price_at_order: 3500 },
    ],
  });

  await seedOrder({
    customerId: customer2,
    merchantId: merchant2,
    status: "placed",
    driverName: null,
    items: [{ menu_item_id: menu2["Chicken Brochette"], quantity: 2, price_at_order: 3000 }],
  });

  console.log("\nDone. Demo accounts (all use password: %s):", DEMO_PASSWORD);
  console.log("  admin@demo.dev      (admin)");
  console.log("  customer1@demo.dev  (customer, Alice Uwase)");
  console.log("  customer2@demo.dev  (customer, Jean Mugisha)");
  console.log("  owner1@demo.dev     (merchant, Kigali Bites)");
  console.log("  owner2@demo.dev     (merchant, Nyamirambo Grill)");
  console.log("  owner3@demo.dev     (merchant, Kacyiru Kitchen)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
