import MarketingFooter from "@/components/MarketingFooter";
import MarketingNav from "@/components/MarketingNav";
export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <MarketingNav />
      {children}
      <MarketingFooter />
    </>
  );
}