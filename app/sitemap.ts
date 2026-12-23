
import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  const { data: posts } = await supabase
    .from("posts")
    .select("slug, created_at")
    .eq("visibility", "public")
    .eq("status", "published");

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "weekly",
    },
    {
      url: `${siteUrl}/writing`,
      changeFrequency: "weekly",
    },
  ];

  const articlePages: MetadataRoute.Sitemap = (posts || []).map(
    (post) => ({
      url: `${siteUrl}/writing/${post.slug}`,
      lastModified: post.created_at,
      changeFrequency: "monthly",
    })
  );

  return [...staticPages, ...articlePages];
}
