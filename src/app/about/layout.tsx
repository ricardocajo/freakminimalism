import type { Metadata } from "next";

// The page itself is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Sobre nós",
  description: "Conhece a Freak Minimalism — a nossa história, valores e missão.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
