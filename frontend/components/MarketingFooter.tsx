import Image from "next/image";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import FooterNewsletter from "@/components/FooterNewsletter";
import { FEATURED_DESTINATION_SUMMARIES } from "@/lib/destination-summaries";

const QUICK_LINKS = [
  { label: "Search destinations", href: "/destinations" },
  { label: "AI Trip planner", href: "/planner" },
  { label: "Home", href: "/" },
  { label: "Contact", href: "/contact" },
  { label: "Pricing", href: "/pricing" },
] as const;

/** Official Shopify checkout footer icons (from y9yn6k-me.myshopify.com). */
const PAYMENT_METHODS = [
  { name: "Amazon", src: "/payments/shopify/amazon.svg" },
  { name: "American Express", src: "/payments/shopify/amex.svg" },
  { name: "Apple Pay", src: "/payments/shopify/applepay.svg" },
  { name: "Diners Club", src: "/payments/shopify/diners.svg" },
  { name: "Discover", src: "/payments/shopify/discover.svg" },
  { name: "Google Pay", src: "/payments/shopify/googlepay.svg" },
  { name: "Mastercard", src: "/payments/shopify/mastercard.svg" },
  { name: "PayPal", src: "/payments/shopify/paypal.svg" },
  { name: "Shop Pay", src: "/payments/shopify/shoppay.svg" },
  { name: "Visa", src: "/payments/shopify/visa.svg" },
] as const;

export default function MarketingFooter() {
  const topDestinations = FEATURED_DESTINATION_SUMMARIES.slice(0, 5);

  return (
    <footer className="marketing-footer">
      <div className="marketing-footer-inner">
        <div className="marketing-footer-grid">
          <div className="marketing-footer-col marketing-footer-col--brand">
            <BrandLogo size={52} href="/" />
            <p className="marketing-footer-kicker">AI travel intelligence</p>
            <p className="marketing-footer-copy">
              Multi-agent trip planning — flights, hotels, and day-by-day itineraries powered by LangGraph
              and Groq. Plan as a guest or save trips to your account.
            </p>
          </div>

          <div className="marketing-footer-col">
            <h3 className="marketing-footer-heading">Top destinations</h3>
            <ul className="marketing-footer-links">
              {topDestinations.map((d) => (
                <li key={d.slug}>
                  <Link href={`/destinations/${d.slug}`}>{d.name}</Link>
                </li>
              ))}
              <li>
                <Link href="/destinations" className="marketing-footer-link-accent">
                  View all destinations
                </Link>
              </li>
            </ul>
          </div>

          <div className="marketing-footer-col">
            <h3 className="marketing-footer-heading">Quick links</h3>
            <ul className="marketing-footer-links">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <FooterNewsletter />
        </div>

        <div className="marketing-footer-divider" role="presentation" />

        <ul className="marketing-footer-payments" aria-label="Accepted payment methods">
          {PAYMENT_METHODS.map((p) => (
            <li key={p.name}>
              <Image src={p.src} alt={p.name} width={38} height={24} className="marketing-footer-pay-icon" />
            </li>
          ))}
        </ul>

        <p className="marketing-footer-legal">
          © {new Date().getFullYear()}, TripMate AI · Built with Next.js, FastAPI & LangGraph
        </p>
      </div>
    </footer>
  );
}