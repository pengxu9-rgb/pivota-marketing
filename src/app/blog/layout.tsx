import type { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function BlogLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      {children}
      <Footer />
    </div>
  );
}
