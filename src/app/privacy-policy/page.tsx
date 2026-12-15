import type { Metadata } from "next";

import PrivacyPolicy from "@/components/more-info/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how LúUNA collects, uses, and protects your personal data.",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
