import Link from "next/link";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  titleClassName?: string;
}

export function SectionHeader({
  title,
  href,
  linkLabel = "Ver mais",
  className,
  titleClassName,
}: SectionHeaderProps) {
  return (
    <div className={cn("mb-3 flex items-baseline justify-between gap-2", className)}>
      <h2 className={cn("text-sm font-bold text-[#0f1111]", titleClassName)}>
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="shrink-0 text-xs hover:underline"
          data-testid="section-see-more"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
