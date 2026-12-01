import type { Metadata } from "next";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Personalizar",
  description: "Escolhe a peça, a cor e a zona de impressão e envia-nos a tua ideia.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
