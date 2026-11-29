import { useLoaderData } from "react-router";
import { type ContactResponse, getPublicContact } from "../api/public.ts";

export async function loader() {
  try {
    const contact = await getPublicContact();
    return { contact };
  } catch (_err) {
    return {
      contact: {
        email: "contact@example.com",
        location: "Bengaluru, India",
        availability:
          "Open to select architectural advisory & consulting opportunities.",
        links: [
          { label: "GitHub", url: "https://github.com/SandeepKushwaha" },
          { label: "LinkedIn", url: "https://linkedin.com/in/sandeepkushwaha" },
        ],
      } as ContactResponse,
    };
  }
}

export function meta() {
  return [
    { title: "Contact & Inquiries | Sandeep Kushwaha" },
    {
      name: "description",
      content:
        "Verified professional contact channels, engineering advisory inquiries, and social profiles for Sandeep Kushwaha.",
    },
  ];
}

export default function ContactRoute() {
  const { contact } = useLoaderData<typeof loader>();

  return (
    <section
      className="page-section contact-section"
      aria-labelledby="contact-heading"
    >
      <header className="page-header">
        <h1 id="contact-heading" className="page-title">
          Get in Touch
        </h1>
        <p className="page-description">
          Reach out for technical consultations, speaking inquiries, or
          architecture discussions.
        </p>
      </header>

      <div className="contact-card-container">
        <div className="contact-card">
          <h2>Direct Communication Channels</h2>
          <ul className="contact-details-list">
            {contact.email && (
              <li>
                <span className="contact-label">Email:</span>
                <a href={`mailto:${contact.email}`} className="contact-value">
                  {contact.email}
                </a>
              </li>
            )}
            {contact.location && (
              <li>
                <span className="contact-label">Location:</span>
                <span className="contact-value">{contact.location}</span>
              </li>
            )}
            {contact.availability && (
              <li>
                <span className="contact-label">Availability:</span>
                <span className="contact-value">{contact.availability}</span>
              </li>
            )}
          </ul>
        </div>

        {contact.links && contact.links.length > 0 && (
          <div className="contact-card">
            <h2>Profiles & Networks</h2>
            <div className="link-cluster">
              {contact.links.map((link) => (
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
          </div>
        )}
      </div>

      <div className="contact-note" role="note">
        <p>
          <em>Note:</em>{" "}
          To prevent unsolicited spam and maintain security, inbound messages
          are received exclusively through direct email. Contact forms are
          omitted in Release 1.0.
        </p>
      </div>
    </section>
  );
}
