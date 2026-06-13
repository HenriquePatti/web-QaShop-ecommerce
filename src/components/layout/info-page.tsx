import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { PAGE_PANEL_CLASS } from "@/lib/page-layout";

interface InfoPageProps {
  title: string;
  children: React.ReactNode;
}

export function InfoPage({ title, children }: InfoPageProps) {
  return (
    <PageContainer>
      <article className={PAGE_PANEL_CLASS}>
        <h1 className="text-2xl font-bold text-[#0f1111] mb-4">{title}</h1>
        <div className="prose-sm max-w-none space-y-4 text-sm text-[#0f1111] leading-relaxed">
          {children}
        </div>
        <p className="mt-8 text-xs text-[#565959]">
          <Link href="/">Voltar à loja</Link>
        </p>
      </article>
    </PageContainer>
  );
}
