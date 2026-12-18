import { useState, type FormEvent } from "react";
import { api } from "../../shared/api/client";
import type { User } from "../../shared/types";

export function LoginPage({
  onLogin,
  notice,
}: {
  onLogin: (user: User, token: string) => void;
  notice: string;
}) {
  const [email, setEmail] = useState("hr@peoplehub.local");
  const [password, setPassword] = useState("PeopleHub!2026");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await api<{
        accessToken: string;
        user: User;
      }>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onLogin(response.data.user, response.data.accessToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="brand">
          <span className="brand-mark">P</span>
          <span>PeopleHub</span>
        </div>
        <form className="login-form" onSubmit={submit}>
          <div>
            <h1>Welcome back</h1>
            <p>Sign in to your HR workspace.</p>
          </div>
          {error && <div className="alert error">{error}</div>}
          {notice && (
            <div className="alert error" role="status">
              {notice}
            </div>
          )}
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button className="primary" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
          <div className="demo-note">
            <strong>Demo account</strong>
            <span>hr@peoplehub.local / PeopleHub!2026</span>
          </div>
        </form>
      </section>
      <aside className="login-visual">
        <div className="visual-copy">
          <span className="eyebrow">People operations, simplified</span>
          <h2>One place to manage your team.</h2>
          <p>
            Empower people, streamline HR workflows, and keep every employee
            detail in one secure workspace.
          </p>
          <div className="visual-card">
            <div className="visual-card-head">
              <span>Team overview</span>
              <span className="status-green">Live</span>
            </div>
            <div className="visual-stats">
              <div>
                <strong>248</strong>
                <span>Employees</span>
              </div>
              <div>
                <strong>94%</strong>
                <span>Retention</span>
              </div>
              <div>
                <strong>12</strong>
                <span>On leave</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}
