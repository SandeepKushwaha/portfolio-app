import { Link, useLoaderData } from "react-router";
import { getPublicProfile, type ProfileResponse } from "../api/public.ts";
import { MarkdownBody } from "../components/MarkdownBody.tsx";

export async function loader() {
  try {
    const profile = await getPublicProfile();
    return { profile };
  } catch (_err) {
    return {
      profile: {
        displayName: "Sandeep Kushwaha",
        headline: "Senior Software Engineer & Distributed Systems Architect",
        summary:
          "Designing resilient, high-throughput backend services and modern fullstack cloud systems.",
        location: "Bengaluru, India",
        socialLinks: [
          { label: "GitHub", url: "https://github.com/SandeepKushwaha" },
          { label: "LinkedIn", url: "https://linkedin.com/in/sandeepkushwaha" },
        ],
      } as ProfileResponse,
    };
  }
}

export function meta({ data }: { data?: { profile?: ProfileResponse } }) {
  const name = data?.profile?.displayName || "Sandeep Kushwaha";
  const headline = data?.profile?.headline || "Software Engineer & Architect";
  return [
    { title: `About | ${name}` },
    {
      name: "description",
      content:
        `${name} — ${headline}. Background, engineering philosophy, and architectural focus.`,
    },
  ];
}

export default function AboutPage() {
  const { profile } = useLoaderData<typeof loader>();

  return (
    <article
      className="page-section about-section"
      aria-labelledby="about-heading"
    >
      <header className="page-header">
        <h1 id="about-heading" className="page-title">
          About {profile.displayName}
        </h1>
        {profile.headline && <p className="page-subtitle">{profile.headline}
        </p>}
        {profile.location && (
          <p className="about-location">📍 {profile.location}</p>
        )}
      </header>

      {profile.summary && (
        <section className="about-summary-block" aria-label="Executive Summary">
          <MarkdownBody content={profile.summary} />
        </section>
      )}

      {profile.socialLinks && profile.socialLinks.length > 0 && (
        <section
          className="about-connect-block"
          aria-label="Professional Links"
        >
          <h2>Connect & Follow</h2>
          <div className="link-cluster">
            {profile.socialLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                {link.label || link.url} &rarr;
              </a>
            ))}
          </div>
        </section>
      )}

      <footer className="about-actions">
        <Link to="/projects" className="btn btn-primary">
          View Projects
        </Link>
        <Link to="/journey" className="btn btn-secondary">
          Explore Journey
        </Link>
        <Link to="/contact" className="btn btn-outline">
          Get in Touch
        </Link>
      </footer>
    </article>
  );
}
