import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hikari — Master Japanese for JLPT N5 & N4",
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
