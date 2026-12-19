import { apiClient } from "./api-client";

export interface Claim {
  id: string;
  number: string;
  quantity: number;
  status: string;
  reason: string;
  description: string;
  createdAt: string;
  itemId: string;
  item: {
    quantity: number;
    product: { sku: string; name: string; availableStock: number };
    order: {
      orderNumber: string;
      user: { name: string | null; email: string };
    };
  };
  replacement: null | {
    id: string;
    orderNumber: string;
    orderStatus: string;
    shipment: {
      trackingNumber: string | null;
      courierName: string | null;
      shipmentStatus: string;
    }[];
  };
  media: { id: string; mime: string }[];
  history: { status: string; message: string; createdAt: string }[];
}
export const readable = (value: string) =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase());
export async function requests(path: string) {
  return (await apiClient<{ data: Claim[] }>(path)).data;
}
export const reasons = [
  "DAMAGED_PRODUCT",
  "BROKEN_PRODUCT",
  "DEFECTIVE_PRODUCT",
  "WRONG_PRODUCT",
  "MISSING_PARTS",
  "NOT_AS_DESCRIBED",
  "MANUFACTURING_DEFECT",
  "OTHER",
];
