import type { Metadata } from "next";
import AdminOverview from "@/components/admin/AdminOverview";

export const metadata: Metadata = {
  title: "Property Overview · Zain's Serenity Admin",
  description: "A consolidated operational overview of reservations, room readiness, guest activity and recorded payment entries.",
};

export default function AdminOverviewPage() {
  return (
    <div className="admin-overview-entry min-w-0 w-full" data-sola-screen="admin-overview">
      <AdminOverview />
    </div>
  );
}
