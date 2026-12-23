
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import ArticleClient from "./article-client";

export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  const { data: post } = await supabase
    .from("posts")
    .select("title, content")
    .eq("slug", slug)
    .eq("visibility", "public")
    .eq("status", "published")
    .single();

  if (!post) {
    return {
      title: "Article not found",
      robots: { index: false, follow: false },
    };
  }

  const description = post.content
    .replace(/[#*_~>`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

  return {
    title: post.title,
    description: description || "Read this article on Personal Blog.",
    openGraph: {
      title: post.title,
      description: description || "Read this article on Personal Blog.",
      type: "article",
    },
    twitter: {
      card: "summary",
      title: post.title,
      description: description || "Read this article on Personal Blog.",
    },
  };
}

export default function ArticlePage() {
  return <ArticleClient />;
}
