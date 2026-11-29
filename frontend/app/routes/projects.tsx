import { Link, useLoaderData } from "react-router";
import { getPublicProjects, type ProjectPageResponse } from "../api/public.ts";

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

  return (
    <section className="page-section" aria-labelledby="projects-heading">
      <header className="page-header">
        <h1 id="projects-heading" className="page-title">
          Featured Projects & Work
        </h1>
        <p className="page-description">
          A showcase of distributed services, robust web applications, and
          developer platforms.
        </p>
      </header>

      {projects.length === 0
        ? (
          <div className="empty-state" role="status">
            <p className="empty-message">No projects published yet.</p>
            <Link to="/" className="btn btn-outline">
              Return Home
            </Link>
          </div>
        )
        : (
          <div className="card-grid">
            {projects.map((project) => (
              <article key={project.slug} className="content-card project-card">
                <header className="card-header">
                  <h2 className="card-title">{project.title}</h2>
                </header>

                {project.summary && (
                  <p className="card-summary">{project.summary}</p>
                )}

                {project.technologies && project.technologies.length > 0 && (
                  <div className="tag-list" aria-label="Project technologies">
                    {project.technologies.map((tech) => (
                      <span key={tech} className="tag-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {project.links && project.links.length > 0 && (
                  <footer className="card-actions">
                    {project.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                      >
                        {link.label || "Link"} &rarr;
                      </a>
                    ))}
                  </footer>
                )}
              </article>
            ))}
          </div>
        )}

      {pagination.totalPages > 1 && (
        <nav className="pagination-nav" aria-label="Projects Pagination">
          {page > 0
            ? (
              <Link
                to={`/projects?page=${page - 1}`}
                className="btn btn-secondary"
              >
                &larr; Previous Page
              </Link>
            )
            : <span className="btn btn-disabled">&larr; Previous Page</span>}
          <span className="pagination-info">
            Page {pagination.page + 1} of {pagination.totalPages}
          </span>
          {page + 1 < pagination.totalPages
            ? (
              <Link
                to={`/projects?page=${page + 1}`}
                className="btn btn-secondary"
              >
                Next Page &rarr;
              </Link>
            )
            : <span className="btn btn-disabled">Next Page &rarr;</span>}
        </nav>
      )}
    </section>
  );
}
