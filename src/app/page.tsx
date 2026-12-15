import { getInitialPublicData } from "@/lib/server-data";
import { HomeView } from "@/components/HomeView";

export default async function HomePage() {
  const { settings, services, staff } = await getInitialPublicData();
  return (
    <HomeView
      initialSettings={settings}
      initialServices={services}
      initialStaff={staff}
    />
  );
}
