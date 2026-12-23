
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAuth(isSignup: boolean) {
    setLoading(true);
    setMessage("");

    const { data, error } = isSignup
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (isSignup && !data.session) {
      setMessage("Check the email inbox to confirm the account.");
      return;
    }

    window.location.href = "/";
  }

  return (
    <main className="site-shell">
      <header className="site-header">
        <a href="/" className="site-mark">
          personal blog<span>.</span>
        </a>
      </header>

      <section className="login-section">
        <h1>Sign in</h1>

        <form onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="button"
            disabled={loading}
            onClick={() => handleAuth(false)}
          >
            {loading ? "Please wait..." : "Sign in"}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleAuth(true)}
          >
            Create account
          </button>
        </form>

        {message && <p className="login-message">{message}</p>}
      </section>
    </main>
  );
}
