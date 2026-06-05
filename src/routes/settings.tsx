import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/use-auth";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ChevronLeft, Globe, Moon, Sun, Bell, ShieldAlert, LogOut } from "lucide-react";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — ZANTRO" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const { signOut } = useAuth();
  const nav = useNavigate();
  const router = useRouter();
  const [notifs, setNotifs] = useState(true);

  useEffect(() => {
    const v = localStorage.getItem("zantro:notif");
    if (v != null) setNotifs(v === "1");
  }, []);
  useEffect(() => {
    localStorage.setItem("zantro:notif", notifs ? "1" : "0");
  }, [notifs]);

  const goBack = () => (window.history.length > 1 ? router.history.back() : nav({ to: "/profile" }));

  return (
    <AppShell>
      <div className="px-4 pt-4 pb-3 flex items-center gap-2">
        <button onClick={goBack} className="h-10 pl-2 pr-3 inline-flex items-center gap-1.5 rounded-full surface hover:border-electric/40 active:scale-[0.97] transition shadow-glow">
          <ChevronLeft className="size-5" strokeWidth={2.4} />
          <span className="text-[13px] font-semibold">{lang === "my" ? "နောက်" : "Back"}</span>
        </button>
      </div>
      <h1 className="px-4 pb-3 text-[22px] font-extrabold tracking-tight" style={{ fontFamily: "var(--font-tech)" }}>
        {lang === "my" ? "ဆက်တင်" : "Settings"}
      </h1>

      <div className="px-4 space-y-3 pb-10">
        <Row icon={<Globe className="size-4" />} label={lang === "my" ? "ဘာသာစကား" : "Language"} value={lang === "my" ? "မြန်မာ" : "English"} onClick={() => setLang(lang === "my" ? "en" : "my")} />
        <Row icon={theme === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />} label="Theme" value={theme}
          onClick={() => setTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light")} />
        <div className="surface rounded-2xl p-4 flex items-center gap-3">
          <Bell className="size-4 text-muted-foreground" />
          <span className="flex-1 text-sm font-semibold">{lang === "my" ? "အသိပေးချက်" : "Notifications"}</span>
          <Switch checked={notifs} onCheckedChange={setNotifs} />
        </div>

        <div className="surface rounded-2xl p-4 mt-6 border-destructive/40">
          <div className="flex items-center gap-2 text-destructive font-bold text-sm mb-2">
            <ShieldAlert className="size-4" /> {lang === "my" ? "အန္တရာယ်ဇုန်" : "Danger zone"}
          </div>
          <p className="text-[12px] text-muted-foreground mb-3">
            {lang === "my" ? "အကောင့်ဖျက်ရန် Telegram ပံ့ပိုးကူညီရေးကို ဆက်သွယ်ပါ။" : "To delete your account, contact Telegram support."}
          </p>
          <Button onClick={async () => { await signOut(); nav({ to: "/" }); }} variant="outline" className="w-full rounded-2xl h-11">
            <LogOut className="size-4 mr-2" /> {lang === "my" ? "ထွက်ရန်" : "Sign out"}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}

function Row({ icon, label, value, onClick }: { icon: React.ReactNode; label: string; value: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full surface rounded-2xl p-4 flex items-center gap-3 hover:border-electric/40 transition">
      <span className="text-muted-foreground">{icon}</span>
      <span className="flex-1 text-left text-sm font-semibold">{label}</span>
      <span className="text-xs text-muted-foreground capitalize">{value}</span>
    </button>
  );
}