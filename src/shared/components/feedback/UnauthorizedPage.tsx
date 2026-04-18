import { AccessDenied } from "@/shared/components/feedback/AccessDenied";

export function UnauthorizedPage() {
  return (
    <div className="page-container">
      <AccessDenied />
    </div>
  );
}
