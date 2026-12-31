import { DashboardClient } from '@/components/dashboard-client';
export default async function DashboardSection({ params }: { params: Promise<{ role: string; slug?: string[] }> }) {
  const { role, slug = [] } = await params;
  return <DashboardClient role={role} slug={slug}/>;
}
