import Link from "next/link";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  href?: string;
}

/**
 * Renders the exact official CurioVentors logo asset supplied by the user
 * (/public/brand/curioventors-logo.jpg, 1024x686) inside a clean light frame
 * so its original proportions, colors, and appearance remain completely intact
 * against the deep charcoal UI.
 */
export function BrandLogo({ size = "md", href = "/" }: BrandLogoProps) {
  const heightClass =
    size === "sm" ? "h-8" : size === "lg" ? "h-12" : "h-10";

  const content = (
    <span className="inline-flex items-center gap-3 group">
      <span className="inline-flex items-center justify-center rounded-xl bg-white px-2.5 py-1 shadow-sm ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-[1.02]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/curioventors-logo.jpg"
          alt="CurioVentors official logo"
          width={1024}
          height={686}
          className={`${heightClass} w-auto object-contain select-none`}
        />
      </span>
      <span className="hidden sm:flex flex-col leading-none">
        <span className="font-display text-sm font-semibold tracking-wider text-white">
          CURIO<span className="text-[#FF6B1A]">V</span>ENTORS
        </span>
        <span className="font-mono-tech text-[10px] tracking-[0.18em] text-zinc-400 uppercase mt-1">
          Build. Learn. Innovate.
        </span>
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="CurioVentors Home" className="focus:outline-none">
      {content}
    </Link>
  );
}
