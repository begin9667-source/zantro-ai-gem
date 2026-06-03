import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { useEffect } from "react";
import { ShoppingBag, Package, BarChart3, Home } from "lucide-react";

export const Route = createFileRoute("/admin")({ component: AdminLayout });

function AdminLayout() {
  const { user, loading } = useAuth();
  const nav = useNavigate();
  const role = useQuery({
    queryKey: ["admin-role", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("user_roles").select("role").eq("user_id", user!.id)).data ?? [],
  });
  const isStaff = (role.data ?? []).some((r) => ["super_admin","admin","moderator"].includes(r.role));

  useEffect(() => {
    if (!loading && !user) nav({ to: "/auth", search: { redirect: "/admin" } });
  }, [loading, user, nav]);

  if (loading || role.isLoading) return <div className="p-8 text-center text-muted-foreground">Loading…</div>;
  if (!isStaff) return <div className="p-8 text-center">
    <h1 className="font-black text-2xl">Not authorized</h1>
    <p className="text-sm text-muted-foreground mt-2">You don't have access to the admin dashboard.</p>
    <Link to="/" className="text-primary font-bold mt-4 inline-block">← Home</Link>
  </div>;

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="px-4 py-4 flex items-center justify-between border-b border-border">
        <Link to="/admin" className="font-black text-lg">Zantro Admin</Link>
        <Link to="/" className="text-xs text-muted-foreground inline-flex items-center gap-1"><Home className="size-3" /> Storefront</Link>
      </header>
      <main className="max-w-4xl mx-auto"><Outlet /></main>
      <nav className="fixed bottom-0 inset-x-0 z-40 px-3 safe-bottom">
        <div className="glass-strong shadow-soft rounded-3xl mx-auto max-w-md grid grid-cols-3 gap-1 p-2">
          <AdminTab to="/admin" icon={BarChart3} label="Overview" />
          <AdminTab to="/admin/products" icon={Package} label="Products" />
          <AdminTab to="/admin/orders" icon={ShoppingBag} label="Orders" />
        </div>
      </nav>
    </div>
  );
}

function AdminTab({ to, icon: Icon, label }: { to: string; icon: typeof Home; label: string }) {
  return (
    <Link to={to} activeOptions={{ exact: to === "/admin" }} activeProps={{ className: "bg-primary text-primary-foreground" }} className="flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-medium text-muted-foreground">
      <Icon className="size-5" />{label}
    </Link>
  );
}
