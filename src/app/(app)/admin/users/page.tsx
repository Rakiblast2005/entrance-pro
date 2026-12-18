import { redirect } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  GraduationCap,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string; err?: string }>;
}) {
  const currentUser = await requireUser("/admin/users");
  if (currentUser.role !== "ADMIN") redirect("/dashboard");

  const { msg, err } = await searchParams;
  const users = await db.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: [{ role: "desc" }, { createdAt: "desc" }],
  });

  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const reviewerCount = users.filter((u) => u.role === "REVIEWER").length;
  const studentCount = users.filter((u) => u.role === "STUDENT").length;

  const stats = [
    { label: "Total Accounts", value: users.length.toLocaleString(), icon: Users },
    { label: "Administrators", value: adminCount.toLocaleString(), icon: Shield },
    { label: "Reviewers", value: reviewerCount.toLocaleString(), icon: UserCheck },
    { label: "Students", value: studentCount.toLocaleString(), icon: GraduationCap },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
            <ShieldCheck className="size-3.5" aria-hidden />
            Access Control
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            User &amp; Role Management
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            View all platform accounts and assign STUDENT, REVIEWER, or ADMIN permissions.
          </p>
        </div>
        <Badge variant="outline" className="w-fit shrink-0 tabular-nums">
          {users.length} registered {users.length === 1 ? "account" : "accounts"}
        </Badge>
      </div>

      {/* Banners */}
      {msg === "role_updated" && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>User role updated successfully.</span>
        </div>
      )}
      {err === "cannot_demote_self" && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          <AlertTriangle className="size-4 shrink-0" />
          <span>You cannot demote your own active ADMIN account.</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="border-border/70 transition-colors hover:border-primary/40"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <stat.icon className="size-4" aria-hidden />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Accounts List */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-base font-semibold tracking-tight">
            All Registered Accounts
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/60 p-0 text-sm">
          {users.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No accounts found.</div>
          ) : (
            users.map((u) => {
              const initials = (u.name || u.email || "U")
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              const isSelf = u.id === currentUser.id;

              return (
                <div
                  key={u.id}
                  className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-foreground">{u.name}</p>
                        <Badge
                          variant={u.role === "ADMIN" ? "default" : "outline"}
                          className="text-[11px]"
                        >
                          {u.role}
                        </Badge>
                        {isSelf && (
                          <Badge variant="muted" className="text-[11px]">
                            You
                          </Badge>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {u.email} · Joined {new Date(u.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <form
                    action="/api/admin/users"
                    method="POST"
                    className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0"
                  >
                    <input type="hidden" name="userId" value={u.id} />
                    <select
                      name="role"
                      defaultValue={u.role}
                      aria-label={`Role for ${u.name || u.email}`}
                      className="rounded-lg border border-border/80 bg-background px-2.5 py-1.5 text-xs transition-colors focus:border-primary focus:outline-none"
                    >
                      <option value="STUDENT">STUDENT</option>
                      <option value="REVIEWER">REVIEWER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <Button type="submit" size="sm" variant="outline">
                      Update Role
                    </Button>
                  </form>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}