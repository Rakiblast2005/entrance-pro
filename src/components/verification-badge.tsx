import { AlertTriangle, BadgeCheck, CircleHelp, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STATUS_META, type VerificationStatus } from "@/lib/exam-config/status";

const ICON = { VERIFIED: BadgeCheck, PENDING: AlertTriangle, UNVERIFIED: CircleHelp, SAMPLE: FlaskConical } as const;

export function VerificationBadge({ status, className }: { status: VerificationStatus; className?: string }) {
  const meta = STATUS_META[status];
  const Icon = ICON[status];
  return (
    <Badge variant={meta.variant} className={className} title={meta.help}>
      <Icon className="size-3" aria-hidden /> {meta.label}
    </Badge>
  );
}
