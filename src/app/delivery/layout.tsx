import type { Metadata } from "next";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Entrega",
  description: "Prazos e custos de envio da Freak Minimalism para Portugal.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
