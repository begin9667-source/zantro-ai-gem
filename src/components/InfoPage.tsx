import { type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";

export function InfoPage({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const router = useRouter();
  const goBack = () => (window.history.length > 1 ? router.history.back() : router.navigate({ to: "/" }));
  return (
    <AppShell>
      <div className="px-4 pt-4 pb-3 flex items-center gap-2">
        <button
          onClick={goBack}
          className="h-10 pl-2 pr-3 inline-flex items-center gap-1.5 rounded-full surface hover:border-electric/40 active:scale-[0.97] transition shadow-glow"
        >
          <ChevronLeft className="size-5" strokeWidth={2.4} />
          <span className="text-[13px] font-semibold">Back</span>
        </button>
      </div>
      <div className="px-5 pb-12 max-w-2xl mx-auto">
        <h1
          className="text-[26px] font-extrabold tracking-tight bg-gradient-to-r from-electric via-primary to-magenta bg-clip-text text-transparent"
          style={{ fontFamily: "var(--font-tech)" }}
        >
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 text-[13px] text-muted-foreground">{subtitle}</p>}
        <div className="mt-6 space-y-5 text-[13.5px] leading-relaxed text-foreground/90 [&_h2]:text-[16px] [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-1.5 [&_h2]:text-foreground [&_p]:text-muted-foreground [&_a]:text-electric [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_li]:text-muted-foreground">
          {children}
        </div>
      </div>
    </AppShell>
  );
}