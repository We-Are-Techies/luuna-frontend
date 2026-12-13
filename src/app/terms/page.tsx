import type { Metadata } from "next";

import Terms_Conditions from "@/components/more-info/terms_conditions";

export const metadata: Metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return <Terms_Conditions />;
}
