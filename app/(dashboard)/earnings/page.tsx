import type { Metadata } from "next";
import { EarningsAnalytics } from "@/components/earnings/EarningsAnalytics";

export const metadata: Metadata = {
  title: "Earnings",
};

export default function EarningsPage() {
  return <EarningsAnalytics />;
}
