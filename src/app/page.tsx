import { EnvDemoCard } from "@/components/EnvDemoCard";

export default function HomePage() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Vercel Next.js Demo";
  const environment = process.env.NEXT_PUBLIC_ENVIRONMENT || "development";

  return (
    <main className="container">
      <header className="header">
        <div>
          <h1 className="title">{appName}</h1>
          <p className="subtitle">
            Next.js App Router demo deployed on Vercel via GitHub Actions
          </p>
        </div>
        <span className="badge">
          <span className="dot" />
          {environment}
        </span>
      </header>

      <EnvDemoCard />

      <section className="card">
        <h2>Deployment Checklist</h2>
        <ol className="steps">
          <li>
            Push this repo to GitHub with <code>.github/workflows/deploy.yml</code>.
          </li>
          <li>
            Add <code>VERCEL_TOKEN</code>, <code>VERCEL_ORG_ID</code>, and{" "}
            <code>VERCEL_PROJECT_ID</code> in GitHub Repository Secrets.
          </li>
          <li>
            Configure your <code>NEXT_PUBLIC_*</code> and server-side secrets in
            Vercel Project Settings (or pass them via GitHub Actions).
          </li>
          <li>
            Change your domain anytime in Vercel Dashboard -&gt; Project Settings
            -&gt; Domains.
          </li>
        </ol>
      </section>
    </main>
  );
}
