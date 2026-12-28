import type { Metadata } from "next";
import { ProposalGenerator } from "@/components/proposals/ProposalGenerator";

export const metadata: Metadata = {
  title: "AI Proposal Generator",
};

export default function ProposalsPage() {
  return <ProposalGenerator />;
}
