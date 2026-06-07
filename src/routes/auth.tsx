import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";
import { useAuth } from "@/lib/use-auth";
import { ZantroLogo, ZantroWordmark } from "@/components/ZantroLogo";
import { Mail, LogIn, UserPlus, MessageCircle, RefreshCw } from "lucide-react";

const search = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => search.parse(s),
  head: () => ({ meta: [{ title: "ZANTRO — Sign in to Digital Marketplace" }] }),
  component: AuthPage,
});

type Mode = "menu" | "signin" | "signup";

const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name too long"),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password too long")
    .regex(/[A-Za-z]/, "Password must contain a letter")
    .regex(/[0-9]/, "Password must contain a number"),
});

function makeCaptcha() {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  return { a, b, answer: a + b };
}

function AuthPage() {
  const { lang } = useI18n();
  const { user } = useAuth();
  const nav = useNavigate();
  const { redirect } = useSearch({ from: "/auth" });
  const [mode, setMode] = useState<Mode>("menu");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [captcha, setCaptcha] = useState(makeCaptcha);
  const [captchaInput, setCaptchaInput] = useState("");

  useEffect(() => {
    if (user) nav({ to: (redirect as "/") ?? "/", replace: true });
  }, [user, redirect, nav]);

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (mode === "signup") {
        const parsed = signupSchema.safeParse({ name, email, password });
        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          return;
        }
        if (!agreeTerms) {
          toast.error(lang === "my" ? "စည်းကမ်းချက်များကို သဘောတူရန် လိုအပ်ပါသည်" : "Please agree to the Terms and Privacy Policy");
          return;
        }
        if (Number(captchaInput) !== captcha.answer) {
          toast.error(lang === "my" ? "Captcha မှားနေပါသည်" : "Captcha answer is incorrect");
          setCaptcha(makeCaptcha());
          setCaptchaInput("");
          return;
        }
        setLoading(true);
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/`, data: { display_name: name || email.split("@")[0] } },
        });
        if (error) throw error;
        toast.success(lang === "my" ? "အကောင့်တည်ဆောက်ပြီးပါပြီ" : "Account created");
      } else {
        setLoading(true);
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
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      <div className="starfield" />
      <div className="ambient-orb" style={{ width: 420, height: 420, top: -160, right: -120, background: "var(--electric)", opacity: 0.45 }} />
      <div className="ambient-orb" style={{ width: 340, height: 340, top: 80, left: -140, background: "var(--magenta)", opacity: 0.4 }} />
      <div className="ambient-orb" style={{ width: 260, height: 260, bottom: -80, right: 20, background: "var(--primary)", opacity: 0.35 }} />

      <div className="flex-1 flex flex-col justify-center px-6 py-10 max-w-md mx-auto w-full relative z-10">
        {/* Brand lockup */}
        <div className="flex flex-col items-center justify-center text-center mb-10 w-full">
          <ZantroLogo size="xl" glow />
          <div className="mt-5 flex flex-col items-center">
            <ZantroWordmark size="xl" tagline />
          </div>
        </div>

        {/* Card */}
        <div className="glass-strong rounded-3xl p-6 shadow-glow">
          {mode === "menu" && (
            <div className="space-y-3">
              <h1
                className="text-center font-bold text-[20px] text-foreground tracking-wide"
                style={{ fontFamily: "var(--font-tech)" }}
              >
                {lang === "my" ? "ZANTRO သို့ ကြိုဆိုပါသည်" : "Welcome to ZANTRO"}
              </h1>
              <p className="text-center text-[12.5px] text-muted-foreground leading-relaxed px-2">
                {lang === "my"
                  ? "ZANTRO သည် မြန်မာအသုံးပြုသူများကို နိုင်ငံတကာ digital marketplace များနှင့်တူသော ခေတ်မီ digital products နှင့် services များကို လွယ်ကူစွာ ဝင်ရောက်အသုံးပြုနိုင်ရန် ပံ့ပိုးပေးပါသည်။"
                  : "ZANTRO helps Myanmar users easily access modern digital products and services similar to international marketplaces."}
              </p>

              <button
                onClick={handleGoogle}
                className="w-full h-12 mt-4 rounded-xl bg-white text-black font-semibold text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <svg viewBox="0 0 24 24" className="size-4"><path fill="#4285F4" d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.32z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09A6.94 6.94 0 0 1 5.47 12c0-.73.13-1.43.36-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>
                {lang === "my" ? "Google ဖြင့်ဆက်လုပ်ရန်" : "Continue with Google"}
              </button>

              <button
                onClick={() => setMode("signup")}
                className="w-full h-12 rounded-xl bg-cosmic text-white font-semibold text-[14px] flex items-center justify-center gap-2 shadow-glow active:scale-[0.98] transition"
              >
                <UserPlus className="size-4" strokeWidth={2.4} />
                {lang === "my" ? "Email ဖြင့်အကောင့်ဖွင့်ရန်" : "Sign up with Email"}
              </button>

              <button
                onClick={() => setMode("signin")}
                className="w-full h-12 rounded-xl surface text-foreground font-semibold text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition hover:border-electric/40"
              >
                <LogIn className="size-4" strokeWidth={2.4} />
                {lang === "my" ? "လက်ရှိအကောင့်ဖြင့်ဝင်ရန်" : "Sign in to existing account"}
              </button>

              <a
                href="https://t.me/ZantroDigitalMarket"
                target="_blank"
                rel="noreferrer"
                className="w-full h-12 rounded-xl bg-[#229ED9] text-white font-semibold text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <MessageCircle className="size-4" strokeWidth={2.4} />
                {lang === "my" ? "Telegram ဖြင့်ဆက်လုပ်ရန်" : "Continue with Telegram"}
              </a>
              <p className="text-center text-[10.5px] text-muted-foreground pt-1">
                {lang === "my"
                  ? "ဖုန်းနံပါတ်ဖြင့်ဝင်ရောက်ခြင်းကို မကြာမီ ထည့်သွင်းပါမည်။"
                  : "Phone number sign-in is coming soon."}
              </p>
            </div>
          )}

          {mode !== "menu" && (
            <form onSubmit={handleEmail} className="space-y-3">
              <button
                type="button"
                onClick={() => setMode("menu")}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                ← {lang === "my" ? "နောက်ပြန်" : "Back"}
              </button>
              <h2
                className="font-bold text-[18px] text-foreground"
                style={{ fontFamily: "var(--font-tech)", letterSpacing: "0.04em" }}
              >
                {mode === "signin"
                  ? lang === "my" ? "ဝင်ရောက်ရန်" : "Sign in"
                  : lang === "my" ? "အကောင့်အသစ်ဖွင့်ရန်" : "Create account"}
              </h2>
              {mode === "signup" && (
                <div>
                  <Label>{lang === "my" ? "နာမည်" : "Display name"}</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ko Min" maxLength={50} />
                </div>
              )}
              <div>
                <Label>{lang === "my" ? "အီးမေးလ်" : "Email"}</Label>
                <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>
              <div>
                <Label>{lang === "my" ? "လျှို့ဝှက်နံပါတ်" : "Password"}</Label>
                <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 chars, letters + numbers" />
              </div>
              {mode === "signup" && (
                <>
                  <div className="surface rounded-xl p-3 flex items-center gap-3">
                    <div className="flex-1">
                      <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                        {lang === "my" ? "လူသား စစ်ဆေး" : "Human check"}
                      </div>
                      <div className="text-[15px] font-bold">
                        {captcha.a} + {captcha.b} = ?
                      </div>
                    </div>
                    <Input
                      type="number"
                      inputMode="numeric"
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      className="w-16 h-10 text-center"
                      placeholder="?"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setCaptcha(makeCaptcha());
                        setCaptchaInput("");
                      }}
                      className="size-9 rounded-lg surface flex items-center justify-center hover:border-electric/40 transition"
                      aria-label="New captcha"
                    >
                      <RefreshCw className="size-4" />
                    </button>
                  </div>
                  <label className="flex items-start gap-2 cursor-pointer text-[12px] leading-snug">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-0.5 size-4 accent-[var(--electric)]"
                      required
                    />
                    <span className="text-muted-foreground">
                      {lang === "my" ? "ZANTRO ၏ " : "I agree to ZANTRO's "}
                      <a href="/terms" className="text-electric underline">
                        {lang === "my" ? "စည်းကမ်းချက်များ" : "Terms"}
                      </a>
                      {lang === "my" ? " နှင့် " : " and "}
                      <a href="/privacy" className="text-electric underline">
                        {lang === "my" ? "ကိုယ်ရေးကိုယ်တာမူဝါဒ" : "Privacy Policy"}
                      </a>
                      {lang === "my" ? " ကို သဘောတူပါသည်။" : "."}
                    </span>
                  </label>
                </>
              )}
              <Button type="submit" disabled={loading} className="w-full h-12 bg-cosmic shadow-glow text-white" size="lg">
                <Mail className="size-4 mr-2" />
                {loading ? (lang === "my" ? "ဖွင့်နေသည်..." : "Loading...") : mode === "signin"
                  ? lang === "my" ? "ဝင်ရောက်" : "Sign in"
                  : lang === "my" ? "အကောင့်ဖွင့်" : "Create account"}
              </Button>
            </form>
          )}
        </div>

        {/* Footer links */}
        <div className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground">
          {[
            { label: lang === "my" ? "Privacy Policy" : "Privacy", to: "/privacy" },
            { label: lang === "my" ? "Terms of Service" : "Terms", to: "/terms" },
            { label: lang === "my" ? "Support" : "Support", to: "/support" },
            { label: lang === "my" ? "Contact" : "Contact", to: "/contact" },
            { label: lang === "my" ? "About ZANTRO" : "About", to: "/about" },
          ].map((l) => (
            <a key={l.to} href={l.to} className="hover:text-foreground transition">
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
