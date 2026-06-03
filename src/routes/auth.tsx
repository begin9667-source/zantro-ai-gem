import { createFileRoute, useNavigate, useSearch, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";
import { useAuth } from "@/lib/use-auth";
import { useEffect } from "react";

const search = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => search.parse(s),
  head: () => ({ meta: [{ title: "Sign in — Zantro" }] }),
  component: AuthPage,
});

function AuthPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const nav = useNavigate();
  const { redirect } = useSearch({ from: "/auth" });
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) nav({ to: (redirect as "/") ?? "/", replace: true });
  }, [user, redirect, nav]);

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/`, data: { display_name: name || email.split("@")[0] } },
        });
        if (error) throw error;
        toast.success(lang === "my" ? "အကောင့်တည်ဆောက်ပြီးပါပြီ" : "Account created");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success(lang === "my" ? "ဝင်ရောက်အောင်မြင်ပါသည်" : "Signed in");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/" });
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-24 size-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute bottom-0 -right-20 size-80 rounded-full bg-gold/30 blur-3xl" />
      </div>
      <div className="flex-1 flex flex-col justify-center px-6 py-8 max-w-md mx-auto w-full">
        <Link to="/" className="self-center mb-6 flex items-center gap-2">
          <div className="size-12 rounded-2xl bg-gradient-to-br from-primary to-primary-glow shadow-glow flex items-center justify-center text-primary-foreground font-black text-2xl">Z</div>
          <span className="font-black text-2xl">{t.appName}</span>
        </Link>
        <div className="glass-strong rounded-3xl p-6 shadow-soft">
          <h1 className="font-black text-2xl text-center">
            {mode === "signin" ? t.signIn : t.signUp}
          </h1>
          <p className="text-xs text-muted-foreground text-center mt-1">{t.tagline}</p>

          <Button onClick={handleGoogle} className="w-full mt-5 bg-card text-foreground hover:bg-accent border border-border" size="lg">
            <svg viewBox="0 0 24 24" className="size-4 mr-2"><path fill="#4285F4" d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.32z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09A6.94 6.94 0 0 1 5.47 12c0-.73.13-1.43.36-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>
            {t.continueWithGoogle}
          </Button>

          <div className="flex items-center gap-3 my-4 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-border" />or<div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={handleEmail} className="space-y-3">
            {mode === "signup" && (
              <div>
                <Label>{lang === "my" ? "နာမည်" : "Display name"}</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ko Min" />
              </div>
            )}
            <div>
              <Label>{t.email}</Label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label>{t.password}</Label>
              <Input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? t.loading : mode === "signin" ? t.signIn : t.signUp}
            </Button>
          </form>

          <div className="text-center text-xs mt-4">
            {mode === "signin" ? (
              <button onClick={() => setMode("signup")} className="text-primary font-semibold">
                {lang === "my" ? "အကောင့်အသစ်ဖန်တီးရန်" : "Create new account"}
              </button>
            ) : (
              <button onClick={() => setMode("signin")} className="text-primary font-semibold">
                {lang === "my" ? "လက်ရှိအကောင့်ဖြင့်ဝင်ရန်" : "Already have an account"}
              </button>
            )}
          </div>
        </div>
        <Link to="/" className="text-center text-xs text-muted-foreground mt-4">← {t.backToHome}</Link>
      </div>
    </div>
  );
}
