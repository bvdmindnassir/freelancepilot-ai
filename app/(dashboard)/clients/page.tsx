import type { Metadata } from "next";
import { ClientsDirectory } from "@/components/clients/ClientsDirectory";

export const metadata: Metadata = {
  title: "Clients",
};

export default function ClientsPage() {
  return <ClientsDirectory />;
}
