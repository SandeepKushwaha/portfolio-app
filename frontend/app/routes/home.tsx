import { Link, useLoaderData } from "react-router";
import { ArrowRight, Compass, FolderGit2, Mail } from "lucide-react";
import {
  getPublicArticles,
  getPublicProfile,
  getPublicProjects,
  getPublicSettings,
  type ProfileResponse,
} from "../api/public.ts";
import {
  AnimatedSection,
  StaggerGrid,
} from "../components/motion/MotionPrimitives.tsx";
import { StatusBeacon } from "../components/StatusBeacon.tsx";
import { ContentCard } from "../components/ContentCard.tsx";
import { Button } from "../components/ui/button.tsx";

export async function loader() {
  try {
    const [profile, settings, projectsData, articlesData] = await Promise.all([
      getPublicProfile().catch(() => null),
      getPublicSettings().catch(() => null),
      getPublicProjects({ page: 0, size: 3 }).catch(() => null),
      getPublicArticles({ page: 0, size: 3 }).catch(() => null),
    ]);

    return {
      profile: profile || ({
        displayName: settings?.ownerName || "Sandeep Kushwaha",
        headline: settings?.roleHeadline ||
          "Senior Software Engineer & Distributed Systems Architect",
        summary: settings?.shortBio ||
          "Designing and building high-performance, fault-tolerant backend architectures, modern web experiences, and scalable cloud solutions.",
      } as ProfileResponse),
      settings,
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
      settings: null,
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
  const { profile, settings, projects, articles } = useLoaderData<
    typeof loader
  >();
  const ownerName = settings?.ownerName || profile.displayName;
  const roleHeadline = settings?.roleHeadline || profile.headline;
  const shortBio = settings?.shortBio || profile.summary;
  const isAvailable = settings?.isAvailable ?? true;
  const availabilityStatus = settings?.availabilityStatus ||
    "Available for architectural & engineering work";
  const avatarUrl = settings?.avatarUrl || null;
  const coverImageUrl = settings?.coverImageUrl || null;
  const hasProfileMedia = Boolean(avatarUrl || coverImageUrl);

  return (
    <div className="home-container space-y-20">
      {/* Hero Section */}
      <AnimatedSection className="hero-section pt-8 pb-10 lg:pt-12 lg:pb-12">
        <section aria-labelledby="hero-title">
          <div className="hero-content max-w-4xl space-y-6">
            <StatusBeacon available={isAvailable} status={availabilityStatus} />
            <h1
              id="hero-title"
              className="hero-title text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]"
            >
              {ownerName}
            </h1>
            <p className="hero-subtitle text-xl sm:text-2xl text-[var(--text-secondary)] font-medium leading-snug max-w-3xl">
              {roleHeadline}
            </p>
            <p className="hero-description text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-2xl">
              {shortBio}
            </p>
            <div className="hero-actions flex flex-wrap gap-3 pt-2">
              <Button asChild variant="default">
                <Link to="/projects">
                  <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                  Explore Work
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to="/journey">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  View Journey
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/contact">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Get in Touch
                </Link>
              </Button>
            </div>
          </div>
          {hasProfileMedia && (
            <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
              {coverImageUrl && (
                <div className="h-36 sm:h-48 w-full overflow-hidden bg-surface-hover">
                  <img
                    src={coverImageUrl}
                    alt={`${ownerName} cover`}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5">
                {avatarUrl && (
                  <img
                    src={avatarUrl}
                    alt={ownerName}
                    className={`size-20 rounded-full object-cover ring-4 ring-background border border-border ${
                      coverImageUrl ? "-mt-12 sm:-mt-14" : ""
                    }`}
                  />
                )}
                <div className="min-w-0">
                  <p className="text-base font-semibold text-foreground truncate">
                    {ownerName}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)] truncate">
                    {roleHeadline}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </AnimatedSection>

      {/* Featured Projects Highlight */}
      {projects.length > 0 && (
        <AnimatedSection className="home-section space-y-6">
          <section aria-labelledby="featured-projects-title">
            <div className="section-header-row flex items-center justify-between gap-4">
              <h2
                id="featured-projects-title"
                className="section-title text-2xl font-semibold tracking-tight"
              >
                Featured Projects
              </h2>
              <Link
                to="/projects"
                className="see-all-link inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
              >
                View all projects
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <ContentCard
                  key={project.slug}
                  kind="project"
                  item={project}
                />
              ))}
            </StaggerGrid>
          </section>
        </AnimatedSection>
      )}

      {/* Latest Articles Highlight */}
      {articles.length > 0 && (
        <AnimatedSection className="home-section space-y-6">
          <section aria-labelledby="latest-articles-title">
            <div className="section-header-row flex items-center justify-between gap-4">
              <h2
                id="latest-articles-title"
                className="section-title text-2xl font-semibold tracking-tight"
              >
                Latest Writing
              </h2>
              <Link
                to="/articles"
                className="see-all-link inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
              >
                Read all articles
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <ContentCard
                  key={article.slug}
                  kind="article"
                  item={article}
                />
              ))}
            </StaggerGrid>
          </section>
        </AnimatedSection>
      )}
    </div>
  );
}
