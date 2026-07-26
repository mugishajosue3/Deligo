export type Role = "customer" | "merchant" | "admin";

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "out_for_delivery"
  | "delivered";

export interface Profile {
  id: string;
  role: Role;
  name: string;
  phone: string | null;
}

export interface Merchant {
  id: string;
  owner_id: string;
  name: string;
  address: string;
}

export interface MenuItem {
  id: string;
  merchant_id: string;
  name: string;
  price_rwf: number;
  description: string | null;
  image_url: string | null;
  category: string;
}

export interface Order {
  id: string;
  customer_id: string;
  merchant_id: string;
  status: OrderStatus;
  driver_name: string | null;
  total_rwf: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  price_at_order: number;
}

export const ORDER_STATUSES: OrderStatus[] = [
  "placed",
  "confirmed",
  "out_for_delivery",
  "delivered",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Placed",
  confirmed: "Confirmed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};
