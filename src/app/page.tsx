export const runtime = 'edge';

import {
  getSiteSettings,
  listCategories,
  listProducts,
  listWorkshops,
} from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, categories, featuredProducts, workshops] = await Promise.all([
    getSiteSettings(),
    listCategories(),
    listProducts({ featuredOnly: true }),
    listWorkshops(),
  ]);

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