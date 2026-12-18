import { Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type CampusStatus = "VERIFIED" | "PENDING" | string | null | undefined;

export function CampusStatusBadge({ status }: { status: CampusStatus }) {
  const normalized = (status ?? "PENDING").toUpperCase();
  if (normalized === "VERIFIED") {
    return <Badge variant="success" className="gap-1 text-[11px]"><ShieldCheck className="size-3" /> Verified</Badge>;
  }
  return <Badge variant="warning" className="gap-1 text-[11px]"><Clock className="size-3" /> Pending</Badge>;
}
