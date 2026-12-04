import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  size?: number;
  showWordmark?: boolean;
  href?: string | false;
};

export default function BrandLogo({ size = 40, showWordmark = true, href = "/" }: BrandLogoProps) {
  const inner = (
    <>
      <Image
        src="/tripmate-logo.jpg"
        alt="TripMate AI"
        width={size}
        height={size}
        className="brand-logo-img"
        priority
      />
      {showWordmark ? (
        <span className="brand-wordmark">
          TripMate <span className="brand-wordmark-ai">AI</span>
        </span>
      ) : null}
    </>
  );

  if (href !== false) {
    return (
      <Link href={href ?? "/"} className="brand-logo">
        {inner}
      </Link>
    );
  }

  return <span className="brand-logo brand-logo--static">{inner}</span>;
}