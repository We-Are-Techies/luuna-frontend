import type { Metadata } from "next";

import Shipping_Delivery from "@/components/more-info/shipping_delivery";

export const metadata: Metadata = {
  title: "Standard Shipping Details",
};

export default function ShippingPage() {
  return <Shipping_Delivery />;
}
