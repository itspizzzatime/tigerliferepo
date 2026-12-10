import DashboardClient from "@/components/dashboard/dashboard";
import { getDashboardDatasetPayload } from "@/lib/dashboardDatasets";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const data = getDashboardDatasetPayload();
  return <DashboardClient data={data} />;
}
