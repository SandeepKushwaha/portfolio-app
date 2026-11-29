import { Link, useLoaderData } from "react-router";
import { getPublicJourney, type JourneyPageResponse } from "../api/public.ts";

export async function loader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const pageStr = url.searchParams.get("page");
  const sizeStr = url.searchParams.get("size");

  const page = pageStr ? parseInt(pageStr, 10) : 0;
  const size = sizeStr ? parseInt(sizeStr, 10) : 20;

  try {
    const data = await getPublicJourney({ page, size });
    return { data, page, size };
  } catch (_err) {
    return {
      data: {
        items: [],
        page: { page: 0, size: 20, totalElements: 0, totalPages: 0 },
      } as JourneyPageResponse,
      page,
      size,
    };
  }
}

export function meta() {
  return [
    { title: "Engineering Journey & Experience | Sandeep Kushwaha" },
    {
      name: "description",
      content:
        "Career timeline, leadership milestones, and architectural experience of Sandeep Kushwaha.",
    },
  ];
}

export default function JourneyTimeline() {
  const { data } = useLoaderData<typeof loader>();
  const items = data.items || [];

  return (
    <section className="page-section" aria-labelledby="journey-heading">
      <header className="page-header">
        <h1 id="journey-heading" className="page-title">
          Engineering Journey
        </h1>
        <p className="page-description">
          A chronicle of roles, system challenges tackled, and engineering teams
          led over the years.
        </p>
      </header>

      {items.length === 0
        ? (
          <div className="empty-state" role="status">
            <p className="empty-message">No journey entries published yet.</p>
            <Link to="/" className="btn btn-outline">
              Return Home
            </Link>
          </div>
        )
        : (
          <div
            className="timeline-container"
            role="feed"
            aria-label="Career Timeline"
          >
            {items.map((item) => (
              <article key={item.slug} className="timeline-item">
                <div className="timeline-marker" aria-hidden="true" />
                <div className="timeline-content">
                  <header className="timeline-header">
                    <h2 className="timeline-role">{item.role || item.title}</h2>
                    {item.organization && (
                      <h3 className="timeline-company">{item.organization}</h3>
                    )}
                    <div className="timeline-dates">
                      <time>{item.startDate || "Earlier"}</time> &mdash;{" "}
                      <time>{item.endDate || "Present"}</time>
                    </div>
                  </header>

                  {item.summary && (
                    <p className="timeline-summary">{item.summary}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
    </section>
  );
}
