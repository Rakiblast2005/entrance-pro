import { redirect } from "next/navigation";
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

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="default" className="mb-1">Access Control</Badge>
        <h1 className="text-2xl font-bold tracking-tight">User &amp; Role Management ({users.length})</h1>
        <p className="text-sm text-muted-foreground">View all platform accounts and assign STUDENT, REVIEWER, or ADMIN permissions.</p>
      </div>

      {msg === "role_updated" && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          User role updated successfully.
        </div>
      )}
      {err === "cannot_demote_self" && (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-400">
          You cannot demote your own active ADMIN account.
        </div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">All Registered Accounts</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {users.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{u.name}</p>
                  <Badge variant={u.role === "ADMIN" ? "default" : "outline"}>{u.role}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{u.email} · Joined {new Date(u.createdAt).toLocaleDateString()}</p>
              </div>
              <form action="/api/admin/users" method="POST" className="flex items-center gap-2">
                <input type="hidden" name="userId" value={u.id} />
                <select name="role" defaultValue={u.role} className="rounded-md border bg-background px-2.5 py-1.5 text-xs">
                  <option value="STUDENT">STUDENT</option>
                  <option value="REVIEWER">REVIEWER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <Button type="submit" size="sm" variant="outline">Update Role</Button>
              </form>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}