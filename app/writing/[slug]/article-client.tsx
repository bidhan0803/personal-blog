
"use client";

import ReactMarkdown from "react-markdown";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Post = {
  title: string;
  content: string;
  created_at: string;
};

export default function ArticleClient() {
  const params = useParams();
  const slug = params.slug as string;

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadArticle() {
      const { data, error } = await supabase
        .from("posts")
        .select("title, content, created_at")
        .eq("slug", slug)
        .eq("visibility", "public")
        .eq("status", "published")
        .single();

      if (!error) {
        setPost(data);
      }

      setLoading(false);
    }

    loadArticle();
  }, [slug]);

  if (loading) {
    return <main className="site-shell">Loading article...</main>;
  }

  if (!post) {
    return <main className="site-shell">Article not found.</main>;
  }

  return (
    <main className="site-shell">
      <header className="site-header">
        <a href="/" className="site-mark">
          personal blog<span>.</span>
        </a>

        <nav className="navigation">
          <a href="/">Home</a>
          <a href="/writing">Writing</a>
        </nav>
      </header>

      <article className="article-page">
        <a href="/writing" className="article-back">
          ← All writings
        </a>

        <p className="eyebrow">
          {new Date(post.created_at).toLocaleDateString()}
        </p>

        <h1>{post.title}</h1>

        <div className="article-content">
            <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </article>

      <footer className="site-footer">
        <p>A small corner of the internet.</p>
        <p>Made with care.</p>
      </footer>
    </main>
  );
}
