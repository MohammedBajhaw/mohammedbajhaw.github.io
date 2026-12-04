import Image from "next/image";
import { isSafeHttpOrRelativeUrl } from "@/lib/security/sanitize";

/** An organization name with an optional location suffix and uploaded/linked logo. */
export function OrgBadge({ name, suffix, logoUrl }: { name: string; suffix?: string; logoUrl?: string | null }) {
  const logo = typeof logoUrl === "string" ? logoUrl.trim() : "";
  const validLogo = Boolean(logo && isSafeHttpOrRelativeUrl(logo));
  const canOptimize = logo.startsWith("/uploads/") || logo.startsWith("/figures/");

  return (
    <p className="flex items-center gap-3 m-0 mt-1.5 text-[#5a6968] leading-[1.65]">
      {validLogo && (
        <Image
          className="shrink-0 w-14 h-14 object-contain rounded-full bg-white"
          src={logo}
          alt={name}
          width={56}
          height={56}
          unoptimized={!canOptimize}
        />
      )}
      <span>
        {name}
        {suffix}
      </span>
    </p>
  );
}
