import type { Metadata } from "next";

import ReturnsRefunds from "@/components/more-info/returns-refunds";

export const metadata: Metadata = {
  title: "Returns & Refunds Policy",
};

export default function ReturnsRefundsPage() {
  return <ReturnsRefunds />;
}
