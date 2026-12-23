
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Post = {
  id: string;
  title: string;
  slug: string;
  created_at: string;
};

export default function Writing() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      const { data, error } = await supabase
        .from("posts")
        .select("id, title, slug, created_at")
        .eq("visibility", "public")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setPosts(data);
      }

      setLoading(false);
    }

    loadPosts();
  }, []);

  return (
    <main className="site-shell">
      <header className="site-header">
        <a href="/" className="site-mark">
          personal blog<span>.</span>
        </a>

        <nav className="navigation">
          <a href="/">Home</a>
          <a href="/writing">Writing</a>
          <a href="/#about">About</a>
        </nav>
      </header>

      <section className="archive-hero">
        <p className="eyebrow">WORDS, THOUGHTS & OBSERVATIONS</p>
        <h1>Writing.</h1>
      </section>

      <section className="archive-content">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE ARCHIVE</p>
            <h2>All writings</h2>
          </div>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : posts.length === 0 ? null : (
          <div className="archive-list">
            {posts.map((post) => (
              <a
                href={`/writing/${post.slug}`}
                className="archive-post"
                key={post.id}
              >
                <h3>{post.title}</h3>
                <span>
                  {new Date(post.created_at).toLocaleDateString()}
                </span>
              </a>
            ))}
          </div>
        )}
      </section>

      <footer className="site-footer">
        <p>A small corner of the internet.</p>
        <p>Made with care.</p>
      </footer>
    </main>
  );
}
