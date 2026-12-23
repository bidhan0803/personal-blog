
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Post = {
  id: string;
  title: string;
  slug: string;
  status: string;
  visibility: string;
  created_at: string;
  updated_at: string | null;
};

type Filter = "all" | "drafts" | "published" | "private";

export default function Dashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("updated_at", { ascending: false });

      if (error) {
        alert(error.message);
      } else {
        setPosts(data || []);
      }

      setLoading(false);
    }

    loadDashboard();
  }, []);

  async function createDraft() {
    setCreating(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/login";
      return;
    }

    const { data, error } = await supabase
      .from("posts")
      .insert({
        user_id: user.id,
        title: "Untitled",
        slug: `draft-${crypto.randomUUID()}`,
        content: "",
        status: "draft",
        visibility: "private",
      })
      .select()
      .single();

    if (error) {
      alert(error.message);
    } else {
      setPosts((current) => [data, ...current]);
    }

    setCreating(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  const filteredPosts = posts.filter((post) => {
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "drafts" && post.status === "draft") ||
      (activeFilter === "published" && post.status === "published") ||
      (activeFilter === "private" && post.visibility === "private");

    const matchesSearch = post.title
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const filters: { label: string; value: Filter }[] = [
    { label: "All posts", value: "all" },
    { label: "Drafts", value: "drafts" },
    { label: "Published", value: "published" },
    { label: "Private", value: "private" },
  ];

  if (loading) {
    return <main className="site-shell">Loading...</main>;
  }

  return (
    <main className="site-shell">
      <header className="site-header">
        <a href="/" className="site-mark">
          personal blog<span>.</span>
        </a>

        <nav className="navigation">
          <button onClick={signOut}>Sign out</button>
        </nav>
      </header>

      <section className="dashboard-section">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">PRIVATE WORKSPACE</p>
            <h1>Writing dashboard.</h1>
          </div>

          <button
            className="new-post-button"
            onClick={createDraft}
            disabled={creating}
          >
            {creating ? "Creating..." : "+ New post"}
          </button>
        </div>

        <div className="dashboard-filters">
          {filters.map((filter) => {
            const count = posts.filter((post) => {
              if (filter.value === "all") return true;
              if (filter.value === "drafts") return post.status === "draft";
              if (filter.value === "published") return post.status === "published";
              return post.visibility === "private";
            }).length;

            return (
              <button
                key={filter.value}
                className={`dashboard-filter ${
                  activeFilter === filter.value ? "active" : ""
                }`}
                onClick={() => setActiveFilter(filter.value)}
              >
                {filter.label}
                <span>{count}</span>
              </button>
            );
          })}
        </div>

        <input
          className="dashboard-search"
          type="search"
          placeholder="Search posts by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="dashboard-posts">
          {filteredPosts.length === 0 ? (
            <p className="dashboard-empty">No matching posts.</p>
          ) : (
            filteredPosts.map((post) => (
              <a
                href={`/dashboard/${post.id}`}
                className="dashboard-post"
                key={post.id}
              >
                <div>
                  <h3>{post.title || "Untitled"}</h3>
                  <p>
                    {post.status} · {post.visibility}
                  </p>
                </div>

                <span>
                  Updated{" "}
                  {new Date(
                    post.updated_at || post.created_at
                  ).toLocaleDateString()}
                </span>
              </a>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
