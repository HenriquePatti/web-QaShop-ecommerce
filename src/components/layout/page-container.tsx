import { cn } from "@/lib/utils";
import { PAGE_CONTAINER_CLASS } from "@/lib/page-layout";

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  testId?: string;
}

/** Wrapper padrão de páginas — largura, padding e alinhamento centralizados. */
export function PageContainer({
  children,
  className,
  testId,
}: PageContainerProps) {
  return (
    <div
      className={cn(PAGE_CONTAINER_CLASS, className)}
      data-testid={testId}
    >
      {children}
    </div>
  );
}
