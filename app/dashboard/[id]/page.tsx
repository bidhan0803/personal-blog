
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/lib/supabase";

type Post = {
  id: string;
  title: string;
  content: string;
  status: string;
  visibility: string;
};

function EditorContent() {
  const params = useParams();
  const id = params.id as string;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    async function loadPost() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("posts")
        .select("id, title, content, status, visibility")
        .eq("id", id)
        .single();

      if (error) {
        setMessage("Unable to load this post.");
      } else {
        setPost(data);
      }

      setLoading(false);
    }

    loadPost();
  }, [id]);

  useEffect(() => {
    if (!post) return;

    const timeout = setTimeout(async () => {
      setSaving(true);

      const { error } = await supabase
        .from("posts")
        .update({
          title: post.title,
          content: post.content,
          status: post.status,
          visibility: post.visibility,
          updated_at: new Date().toISOString(),
        })
        .eq("id", post.id);

      setSaving(false);
      setMessage(error ? "Save failed." : "All changes saved.");
    }, 1000);

    return () => clearTimeout(timeout);
  }, [post]);

  function insertMarkdown(
    before: string,
    after: string = "",
    placeholder: string = "Text"
  ) {
    if (!post || !textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const selectedText = post.content.slice(start, end);
    const textToInsert = selectedText || placeholder;

    const replacement = before + textToInsert + after;

    const newContent =
      post.content.slice(0, start) +
      replacement +
      post.content.slice(end);

    const selectionStart = start + before.length;
    const selectionEnd = selectionStart + textToInsert.length;

    setPost({ ...post, content: newContent });

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(selectionStart, selectionEnd);
    }, 0);
  }

  async function deletePost() {
    if (!post || !window.confirm("Delete this post permanently?")) return;

    const { error } = await supabase
      .from("posts")
      .delete()
      .eq("id", post.id);

    if (error) {
      setMessage(error.message);
    } else {
      window.location.href = "/dashboard";
    }
  }

  if (loading) {
    return <main className="site-shell">Loading editor...</main>;
  }

  if (!post) {
    return <main className="site-shell">Post not found or inaccessible.</main>;
  }

  return (
    <main className="site-shell">
      <header className="site-header">
        <a href="/dashboard" className="site-mark">
          personal blog<span>.</span>
        </a>

        <nav className="navigation">
          <a href="/dashboard">Dashboard</a>
        </nav>
      </header>

      <section className="editor-section">
        <div className="editor-toolbar">
          <a href="/dashboard">← All posts</a>
          <span>{saving ? "Saving..." : message || "Editing draft"}</span>
        </div>

        <div className="editor-controls">
          <label>
            Visibility
            <select
              value={post.visibility}
              onChange={(e) =>
                setPost({ ...post, visibility: e.target.value })
              }
            >
              <option value="private">Private</option>
              <option value="public">Public</option>
            </select>
          </label>

          <span className="post-status">
            Status: {post.status}
          </span>

          <button
            onClick={() =>
              setPost({
                ...post,
                status: post.status === "published" ? "draft" : "published",
              })
            }
          >
            {post.status === "published" ? "Unpublish" : "Publish"}
          </button>

          <button onClick={() => setPreview(!preview)}>
            {preview ? "Edit" : "Preview"}
          </button>

          <button className="delete-button" onClick={deletePost}>
            Delete
          </button>
        </div>

        {preview ? (
          <article className="post-preview">
            <h1>{post.title}</h1>
            <div className="article-content">
              <ReactMarkdown>{post.content}</ReactMarkdown>
            </div>
          </article>
        ) : (
          <>
            <input
              className="editor-title"
              value={post.title}
              onChange={(e) =>
                setPost({ ...post, title: e.target.value })
              }
              placeholder="Title"
            />

            <div className="formatting-toolbar">
              <button
                type="button"
                className="format-button"
                onClick={() => insertMarkdown("# ", "", "Heading")}
                title="Heading 1"
              >
                H1
              </button>

              <button
                type="button"
                className="format-button"
                onClick={() => insertMarkdown("## ", "", "Heading")}
                title="Heading 2"
              >
                H2
              </button>

              <button
                type="button"
                className="format-button"
                onClick={() => insertMarkdown("**", "**", "Bold text")}
                title="Bold"
              >
                <strong>B</strong>
              </button>

              <button
                type="button"
                className="format-button"
                onClick={() => insertMarkdown("*", "*", "Italic text")}
                title="Italic"
              >
                <em>I</em>
              </button>

              <button
                type="button"
                className="format-button"
                onClick={() => insertMarkdown("- ", "", "List item")}
                title="Bullet list"
              >
                • List
              </button>

              <button
                type="button"
                className="format-button"
                onClick={() => insertMarkdown("1. ", "", "List item")}
                title="Numbered list"
              >
                1. List
              </button>

              <button
                type="button"
                className="format-button"
                onClick={() => insertMarkdown("> ", "", "Quote")}
                title="Blockquote"
              >
                Quote
              </button>

              <button
                type="button"
                className="format-button"
                onClick={() => insertMarkdown("[", "](https://)", "Link text")}
                title="Insert link"
              >
                Link
              </button>
            </div>

            <textarea
              ref={textareaRef}
              className="editor-content"
              value={post.content}
              onChange={(e) =>
                setPost({ ...post, content: e.target.value })
              }
              placeholder="Start writing..."
            />
          </>
        )}
      </section>
    </main>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<main className="site-shell">Loading editor...</main>}>
      <EditorContent />
    </Suspense>
  );
}
