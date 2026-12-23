
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Post = {
  id: string;
  title: string;
  slug: string;
  created_at: string;
};

export default function RecentWriting() {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    async function loadPosts() {
      const { data, error } = await supabase
        .from("posts")
        .select("id, title, slug, created_at")
        .eq("visibility", "public")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(5);

      if (!error && data) {
        setPosts(data);
      }
    }

    loadPosts();
  }, []);

  return (
    <div className="home-recent-writing">
      {posts.map((post) => (
        <a
          href={`/writing/${post.slug}`}
          className="home-writing-post"
          key={post.id}
        >
          <h3>{post.title}</h3>
          <span>
            {new Date(post.created_at).toLocaleDateString()}
          </span>
        </a>
      ))}
    </div>
  );
}
