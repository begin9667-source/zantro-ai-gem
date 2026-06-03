import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Header } from "@/components/Header";
import { EmptyState } from "@/components/EmptyState";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/use-auth";
import { Bell } from "lucide-react";


export const Route = createFileRoute("/notifications")({ component: NotifPage });

function NotifPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50)).data ?? [],
  });
  const mark = useMutation({
    mutationFn: async (id: string) => { await supabase.from("notifications").update({ is_read: true }).eq("id", id); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  if (!user) return <AppShell><Header title={t.notifications} /><div className="p-8 text-center"><Link to="/auth" search={{ redirect: "/notifications" }} className="text-primary font-bold">{t.signIn}</Link></div></AppShell>;

  return (
    <AppShell>
      <Header title={t.notifications} />
      <div className="px-4 space-y-2">
        {q.data && q.data.length > 0 ? q.data.map((n) => (
          <button key={n.id} onClick={() => mark.mutate(n.id)} className={`w-full text-left glass-strong rounded-2xl p-3 ${!n.is_read ? "border-l-4 border-primary" : ""}`}>
            <div className="font-bold text-sm">{lang === "my" ? n.title_my : n.title_en}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{lang === "my" ? n.body_my : n.body_en}</div>
            <div className="text-[10px] text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString()}</div>
          </button>
        )) : <EmptyState icon={<Bell className="size-8" strokeWidth={1.6} />} title={t.empty} />}
      </div>
    </AppShell>
  );
}
