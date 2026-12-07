export type VerificationStatus = "VERIFIED" | "PENDING" | "UNVERIFIED" | "SAMPLE";

export const STATUS_META: Record<VerificationStatus, { label: string; variant: "success" | "warning" | "muted" | "destructive"; help: string }> = {
  VERIFIED: { label: "Officially verified", variant: "success", help: "Checked against an official source by an admin." },
  PENDING: { label: "Pending verification", variant: "warning", help: "Not yet checked against an official source. Do not rely on it." },
  UNVERIFIED: { label: "Unverified", variant: "muted", help: "Source could not be confirmed." },
  SAMPLE: { label: "SAMPLE – not officially verified", variant: "destructive", help: "Placeholder data for development. Not an official pattern, date or syllabus." },
};
