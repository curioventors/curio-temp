import {
  getSiteSettings,
  listCategories,
  listProducts,
  listWorkshops,
} from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const categories = listCategories();
  const featuredProducts = listProducts({ featuredOnly: true });
  const workshops = listWorkshops();

  return (
    <HomeClient
      homepage={settings.homepage}
      achievements={settings.achievements}
      categories={categories}
      featuredProducts={featuredProducts}
      workshops={workshops}
    />
  );
}