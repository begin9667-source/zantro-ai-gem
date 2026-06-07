import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/use-auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronLeft, Upload } from "lucide-react";
import { toast } from "sonner";
import { uploadScreenshot } from "@/lib/uploads";

/** Center-crop to square and resize to 512x512 JPEG (~0.9 quality). */
async function cropResizeSquare(file: File, size = 512): Promise<File> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = dataUrl;
  });
  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2;
  const sy = (img.height - side) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), "image/jpeg", 0.9));
  return new File([blob], `avatar-${Date.now()}.jpg`, { type: "image/jpeg" });
}

export const Route = createFileRoute("/profile/edit")({
  head: () => ({ meta: [{ title: "Edit profile — ZANTRO" }] }),
  component: EditProfilePage,
});

function EditProfilePage() {
  const { user } = useAuth();
  const { lang } = useI18n();
  const nav = useNavigate();
  const router = useRouter();

  const profile = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle()).data,
  });

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile.data) return;
    setDisplayName(profile.data.display_name ?? "");
    setUsername(profile.data.username ?? "");
    setPhone(profile.data.phone ?? "");
    setAvatarUrl(profile.data.avatar_url ?? null);
  }, [profile.data]);

  if (!user || profile.isLoading) {
    return <AppShell><div className="p-10 text-center text-muted-foreground">…</div></AppShell>;
  }

  const goBack = () => (window.history.length > 1 ? router.history.back() : nav({ to: "/profile" }));

  const onAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      if (file.size > 8 * 1024 * 1024) {
        toast.error("Image must be under 8 MB");
        return;
      }
      // Center-crop to square and resize to 512x512 for a clean, consistent avatar.
      const processed = await cropResizeSquare(file, 512);
      const path = await uploadScreenshot(processed, user.id);
      const { data } = await supabase.storage.from("screenshots").createSignedUrl(path, 60 * 60 * 24 * 365);
      if (data?.signedUrl) setAvatarUrl(data.signedUrl);
      toast.success("Photo updated");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const save = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: displayName.trim() || null,
          username: username.trim().toLowerCase() || null,
          phone: phone.trim() || null,
          avatar_url: avatarUrl,
        })
        .eq("id", user.id);
      if (error) throw error;
      toast.success(lang === "my" ? "သိမ်းပြီးပါပြီ" : "Saved");
      nav({ to: "/profile" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="px-4 pt-4 pb-3 flex items-center gap-2">
        <button onClick={goBack} className="h-10 pl-2 pr-3 inline-flex items-center gap-1.5 rounded-full surface hover:border-electric/40 active:scale-[0.97] transition shadow-glow">
          <ChevronLeft className="size-5" strokeWidth={2.4} />
          <span className="text-[13px] font-semibold">{lang === "my" ? "နောက်" : "Back"}</span>
        </button>
      </div>
      <h1 className="px-4 pb-3 text-[22px] font-extrabold tracking-tight" style={{ fontFamily: "var(--font-tech)" }}>
        {lang === "my" ? "ပရိုဖိုင် ပြင်ဆင်ရန်" : "Edit profile"}
      </h1>

      <div className="px-4 space-y-4 pb-10">
        <div className="glass-strong rounded-3xl p-5 flex flex-col items-center gap-3">
          <div className="size-24 rounded-full bg-cosmic flex items-center justify-center text-white text-3xl font-black shadow-glow overflow-hidden">
            {avatarUrl ? <img src={avatarUrl} alt="" className="size-full object-cover" /> : (displayName[0] ?? user.email?.[0] ?? "Z").toUpperCase()}
          </div>
          <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold cursor-pointer surface px-3 py-1.5 rounded-full hover:border-electric/40 transition">
            <Upload className="size-3.5" strokeWidth={2.4} />
            {lang === "my" ? "ပုံပြောင်းရန်" : "Change photo"}
            <input type="file" accept="image/*" className="hidden" onChange={onAvatar} />
          </label>
          {profile.data?.zantro_id && (
            <div className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground font-bold">{profile.data.zantro_id}</div>
          )}
        </div>

        <div className="surface rounded-2xl p-4 space-y-3">
          <div>
            <Label>{lang === "my" ? "အမည်" : "Display name"}</Label>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Ko Min" />
          </div>
          <div>
            <Label>{lang === "my" ? "သုံးစွဲသူအမည် (Username)" : "Username"}</Label>
            <Input value={username} onChange={(e) => setUsername(e.target.value.replace(/[^a-z0-9_]/gi, ""))} placeholder="komin" />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={user.email ?? ""} disabled />
          </div>
          <div>
            <Label>{lang === "my" ? "ဖုန်းနံပါတ်" : "Phone"}</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+95 9 ..." />
            <p className="text-[10.5px] text-muted-foreground mt-1">
              {lang === "my"
                ? "ဖုန်း OTP စစ်ဆေးခြင်းကို SMS ဝန်ဆောင်မှု ထည့်ပြီးပါက အလိုအလျောက် အသုံးပြုနိုင်ပါမည်။"
                : "Phone OTP verification activates automatically once an SMS provider is configured."}
            </p>
          </div>
        </div>

        <Button onClick={save} disabled={saving} className="w-full h-12 bg-cosmic shadow-glow text-white rounded-2xl text-base font-bold">
          {saving ? "…" : lang === "my" ? "သိမ်းရန်" : "Save changes"}
        </Button>
      </div>
    </AppShell>
  );
}