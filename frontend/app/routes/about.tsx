import { Link, useLoaderData } from "react-router";
import { Compass, ExternalLink, FolderGit2, Mail, MapPin } from "lucide-react";
import { getPublicProfile, type ProfileResponse } from "../api/public.ts";
import { MarkdownBody } from "../components/MarkdownBody.tsx";
import { PageHeader } from "../components/PageHeader.tsx";
import { AnimatedSection } from "../components/motion/MotionPrimitives.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card.tsx";
import { Button } from "../components/ui/button.tsx";
import { Badge } from "../components/ui/badge.tsx";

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
      className="page-section about-section space-y-10"
      aria-labelledby="about-heading"
    >
      <PageHeader
        headingId="about-heading"
        title={`About ${profile.displayName}`}
        description={profile.headline}
        actions={profile.location
          ? (
            <Badge
              variant="outline"
              className="inline-flex items-center gap-1.5"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {profile.location}
            </Badge>
          )
          : undefined}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <AnimatedSection className="lg:col-span-2">
          <section aria-label="Executive Summary">
            <Card>
              <CardContent className="pt-6">
                {profile.summary
                  ? <MarkdownBody content={profile.summary} />
                  : (
                    <p className="text-[var(--text-muted)]">
                      Engineering profile summary is being updated.
                    </p>
                  )}
              </CardContent>
            </Card>
          </section>
        </AnimatedSection>

        <aside
          className="space-y-6 lg:sticky lg:top-24"
          aria-label="Professional Links and Navigation"
        >
          {profile.socialLinks && profile.socialLinks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Connect &amp; Follow</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2.5">
                {profile.socialLinks.map((link) => (
                  <Button
                    key={link.url}
                    asChild
                    variant="secondary"
                    className="justify-between w-full"
                  >
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{link.label || link.url}</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </Button>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Explore More</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              <Button
                asChild
                variant="default"
                className="justify-start w-full"
              >
                <Link to="/projects">
                  <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                  View Projects
                </Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                className="justify-start w-full"
              >
                <Link to="/journey">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Explore Journey
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="justify-start w-full"
              >
                <Link to="/contact">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Get in Touch
                </Link>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </article>
  );
}
