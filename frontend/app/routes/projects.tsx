import { useMemo, useState } from "react";
import { useLoaderData } from "react-router";
import { Search } from "lucide-react";
import { getPublicProjects, type ProjectPageResponse } from "../api/public.ts";
import { PageHeader } from "../components/PageHeader.tsx";
import { FilterPills } from "../components/FilterPills.tsx";
import { ContentCard } from "../components/ContentCard.tsx";
import { PaginationBar } from "../components/PaginationBar.tsx";
import { EmptyState } from "../components/EmptyState.tsx";
import { StaggerGrid } from "../components/motion/MotionPrimitives.tsx";
import { Input } from "../components/ui/input.tsx";

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const pageStr = url.searchParams.get("page");
  const sizeStr = url.searchParams.get("size");

  const page = pageStr ? parseInt(pageStr, 10) : 0;
  const size = sizeStr ? parseInt(sizeStr, 10) : 10;

  try {
    const data = await getPublicProjects({ page, size });
    return { data, page, size };
  } catch (_err) {
    return {
      data: {
        items: [],
        page: { page: 0, size: 10, totalElements: 0, totalPages: 0 },
      } as ProjectPageResponse,
      page,
      size,
    };
  }
}

export function meta() {
  return [
    { title: "Featured Projects & Architecture | Sandeep Kushwaha" },
    {
      name: "description",
      content:
        "Selected production systems, open source architectures, and developer tools built by Sandeep Kushwaha.",
    },
  ];
}

export default function ProjectsIndex() {
  const { data, page } = useLoaderData<typeof loader>();
  const projects = data.items || [];
  const pagination = data.page ||
    { page: 0, size: 10, totalElements: 0, totalPages: 0 };

  const [selectedTech, setSelectedTech] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const techOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      for (const tech of p.technologies || []) {
        counts.set(tech, (counts.get(tech) || 0) + 1);
      }
    }
    const topTechs = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tech, count]) => ({
        label: tech,
        value: tech,
        count,
      }));
    return [
      { label: "All", value: "all", count: projects.length },
      ...topTechs,
    ];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesTech = selectedTech === "all" ||
        (p.technologies || []).includes(selectedTech);
      const matchesQuery = !q ||
        p.title.toLowerCase().includes(q) ||
        (p.summary || "").toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.toLowerCase().includes(q));
      return matchesTech && matchesQuery;
    });
  }, [projects, selectedTech, searchQuery]);

  return (
    <section
      className="page-section space-y-10 pt-2 pb-6"
      aria-labelledby="projects-heading"
    >
      <PageHeader
        headingId="projects-heading"
        title="Featured Projects & Work"
        description="A showcase of distributed services, robust web applications, and developer platforms."
      />

      {projects.length > 0 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterPills
            options={techOptions}
            activeValue={selectedTech}
            onSelect={setSelectedTech}
            ariaLabel="Filter projects by technology"
          />
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              aria-label="Search projects"
              className="pl-9"
            />
          </div>
        </div>
      )}

      {projects.length === 0
        ? (
          <EmptyState
            title="No projects published yet."
            message="Check back soon for featured systems and open-source work."
            actionLabel="Return Home"
            actionHref="/"
          />
        )
        : filteredProjects.length === 0
        ? (
          <EmptyState
            title="No matching projects"
            message="Try clearing your search query or selecting a different technology filter."
            actionLabel="Reset filters"
            onAction={() => {
              setSelectedTech("all");
              setSearchQuery("");
            }}
          />
        )
        : (
          <>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <ContentCard
                  key={project.slug}
                  kind="project"
                  item={project}
                />
              ))}
            </StaggerGrid>

            <PaginationBar
              page={page}
              totalPages={pagination.totalPages ?? 0}
              buildHref={(p) => `/projects?page=${p}`}
            />
          </>
        )}
    </section>
  );
}
