import { Link, useLoaderData } from "react-router";
import {
  getPublicArticles,
  getPublicProfile,
  getPublicProjects,
  type ProfileResponse,
} from "../api/public.ts";

export async function loader() {
  try {
    const [profile, projectsData, articlesData] = await Promise.all([
      getPublicProfile().catch(() => null),
      getPublicProjects({ page: 0, size: 3 }).catch(() => null),
      getPublicArticles({ page: 0, size: 3 }).catch(() => null),
    ]);

    return {
      profile: profile || ({
        displayName: "Sandeep Kushwaha",
        headline: "Senior Software Engineer & Distributed Systems Architect",
        summary:
          "Designing and building high-performance, fault-tolerant backend architectures, modern web experiences, and scalable cloud solutions.",
      } as ProfileResponse),
      projects: projectsData?.items || [],
      articles: articlesData?.items || [],
    };
  } catch (_err) {
    return {
      profile: {
        displayName: "Sandeep Kushwaha",
        headline: "Senior Software Engineer & Distributed Systems Architect",
        summary: "Designing scalable backend architectures and web systems.",
      } as ProfileResponse,
      projects: [],
      articles: [],
    };
  }
}

export function meta() {
  return [
    { title: "Sandeep Kushwaha | Software Engineer & Architect Portfolio" },
    {
      name: "description",
      content:
        "Personal portfolio, engineering journey, featured projects, and technical writing by Sandeep Kushwaha.",
    },
  ];
}

export default function Home() {
  const { profile, projects, articles } = useLoaderData<typeof loader>();

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section aria-labelledby="hero-title" className="hero-section">
        <div className="hero-content">
          <h1 id="hero-title" className="hero-title">
            {profile.displayName}
          </h1>
          <p className="hero-subtitle">{profile.headline}</p>
          <p className="hero-description">{profile.summary}</p>
          <div className="hero-actions">
            <Link to="/projects" className="btn btn-primary">
              Explore Work
            </Link>
            <Link to="/journey" className="btn btn-secondary">
              View Journey
            </Link>
            <Link to="/contact" className="btn btn-outline">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Projects Highlight */}
      {projects.length > 0 && (
        <section
          className="home-section"
          aria-labelledby="featured-projects-title"
        >
          <div className="section-header-row">
            <h2 id="featured-projects-title" className="section-title">
              Featured Projects
            </h2>
            <Link to="/projects" className="see-all-link">
              View all projects &rarr;
            </Link>
          </div>
          <div className="card-grid">
            {projects.map((project) => (
              <article key={project.slug} className="content-card">
                <h3 className="card-title">{project.title}</h3>
                {project.summary && (
                  <p className="card-summary">{project.summary}</p>
                )}
                {project.technologies && project.technologies.length > 0 && (
                  <div className="tag-list">
                    {project.technologies.slice(0, 3).map((tech) => (
                      <span key={tech} className="tag-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Latest Articles Highlight */}
      {articles.length > 0 && (
        <section
          className="home-section"
          aria-labelledby="latest-writing-title"
        >
          <div className="section-header-row">
            <h2 id="latest-writing-title" className="section-title">
              Latest Articles
            </h2>
            <Link to="/articles" className="see-all-link">
              View all articles &rarr;
            </Link>
          </div>
          <div className="card-grid">
            {articles.map((article) => (
              <article key={article.slug} className="content-card">
                <h3 className="card-title">
                  <Link to={`/articles/${article.slug}`}>{article.title}</Link>
                </h3>
                {article.summary && (
                  <p className="card-summary">{article.summary}</p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
