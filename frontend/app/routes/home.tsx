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
  return (
    <section aria-labelledby="hero-title" className="hero-section">
      <div className="hero-content">
        <h1 id="hero-title" className="hero-title">
          Sandeep Kushwaha
        </h1>
        <p className="hero-subtitle">
          Senior Software Engineer & Distributed Systems Architect
        </p>
        <p className="hero-description">
          Designing and building high-performance, fault-tolerant backend
          architectures, modern web experiences, and scalable cloud solutions.
        </p>
        <div className="hero-actions">
          <a href="/projects" className="btn btn-primary">
            Explore Work
          </a>
          <a href="/journey" className="btn btn-secondary">
            View Journey
          </a>
          <a href="/contact" className="btn btn-outline">
            Get in Touch
          </a>
        </div>
      </div>
    </section>
  );
}
