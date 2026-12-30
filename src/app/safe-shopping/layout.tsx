import type { Metadata } from "next";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Compra segura",
  description: "Como funciona o pagamento, a entrega e a ajuda quando compras na Freak Minimalism.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
