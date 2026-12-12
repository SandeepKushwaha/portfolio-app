import { type FormEvent, useState } from "react";
import { useLoaderData } from "react-router";
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Send,
  Sparkles,
} from "lucide-react";
import {
  type ContactResponse,
  getPublicContact,
  getPublicSettings,
  type SiteSettingsResponse,
  submitPublicInquiry,
} from "../api/public.ts";
import { ApiError } from "../api/errors.ts";
import { PageHeader } from "../components/PageHeader.tsx";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "../components/ui/alert.tsx";
import { Button } from "../components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card.tsx";
import { Input } from "../components/ui/input.tsx";
import { Label } from "../components/ui/label.tsx";
import { Textarea } from "../components/ui/textarea.tsx";

export async function loader() {
  const [contactResult, settingsResult] = await Promise.allSettled([
    getPublicContact(),
    getPublicSettings(),
  ]);

  const contact: ContactResponse = contactResult.status === "fulfilled"
    ? contactResult.value
    : {
      email: "contact@example.com",
      location: "Bengaluru, India",
      availability:
        "Open to select architectural advisory & consulting opportunities.",
      links: [
        { label: "GitHub", url: "https://github.com/SandeepKushwaha" },
        {
          label: "LinkedIn",
          url: "https://linkedin.com/in/sandeepkushwaha",
        },
      ],
    };

  const settings: SiteSettingsResponse | null =
    settingsResult.status === "fulfilled" ? settingsResult.value : null;

  return { contact, settings };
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

const INQUIRY_CATEGORIES = [
  { value: "CONSULTING", label: "Architecture & Consulting" },
  { value: "ADVISORY", label: "Technical Advisory" },
  { value: "SPEAKING", label: "Speaking / Workshop" },
  { value: "FULL_TIME", label: "Leadership / Full-Time Role" },
  { value: "OTHER", label: "General Inquiry" },
];

export default function ContactRoute() {
  const { contact, settings } = useLoaderData<typeof loader>();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [inquiryCategory, setInquiryCategory] = useState("CONSULTING");
  const [projectBudget, setProjectBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const displayEmail = settings?.email || contact.email;
  const displayAvailability = settings?.availabilityStatus ||
    contact.availability;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicInquiry({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || "Portfolio Inquiry",
        inquiryCategory,
        projectBudget: projectBudget.trim() || undefined,
        timeline: timeline.trim() || undefined,
        message: message.trim(),
        websiteUrl: websiteUrl || undefined,
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setProjectBudget("");
      setTimeline("");
      setMessage("");
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 429) {
          setErrorMessage(
            "You have sent several inquiries recently. Please wait a few minutes before submitting another, or reach out directly via email.",
          );
        } else {
          setErrorMessage(
            err.detail || err.message || "Unable to submit inquiry right now.",
          );
        }
      } else {
        setErrorMessage(
          "An unexpected error occurred while sending your inquiry. Please try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="page-section contact-section space-y-10 pt-2 pb-6"
      aria-labelledby="contact-heading"
    >
      <PageHeader
        eyebrow="CONTACT"
        title="Get in Touch"
        description="Reach out for technical consultations, speaking inquiries, or architecture discussions."
        headingId="contact-heading"
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 items-start">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Direct Communication Channels
              </CardTitle>
              <CardDescription>
                Verified ways to connect directly.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {displayEmail && (
                <div className="flex items-start gap-3">
                  <Mail
                    className="h-4 w-4 mt-0.5 text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-foreground">Email</p>
                    <a
                      href={`mailto:${displayEmail}`}
                      className="text-[var(--text-secondary)] hover:text-[var(--accent)] break-all"
                    >
                      {displayEmail}
                    </a>
                  </div>
                </div>
              )}

              {contact.location && (
                <div className="flex items-start gap-3">
                  <MapPin
                    className="h-4 w-4 mt-0.5 text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-foreground">Location</p>
                    <p className="text-[var(--text-secondary)]">
                      {contact.location}
                    </p>
                  </div>
                </div>
              )}

              {displayAvailability && (
                <div className="flex items-start gap-3">
                  <Sparkles
                    className="h-4 w-4 mt-0.5 text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-foreground">Availability</p>
                    <p className="text-[var(--text-secondary)]">
                      {displayAvailability}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {contact.links && contact.links.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Profiles & Networks</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {contact.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    {link.label || link.url}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-xl">Work with Me</CardTitle>
            <CardDescription>
              Share your project goals, timeline, or advisory needs and I will
              respond promptly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitted && (
              <Alert variant="success" className="mb-6">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <div>
                  <AlertTitle>Inquiry received</AlertTitle>
                  <AlertDescription>
                    Thank you for reaching out. Your message has been recorded
                    and I will follow up shortly.
                  </AlertDescription>
                </div>
              </Alert>
            )}

            {errorMessage && (
              <Alert variant="destructive" className="mb-6">
                <div>
                  <AlertTitle>Could not send inquiry</AlertTitle>
                  <AlertDescription>{errorMessage}</AlertDescription>
                </div>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot field for spam bots */}
              <div className="hidden" aria-hidden="true">
                <Label htmlFor="inquiry-website-url">Website</Label>
                <Input
                  id="inquiry-website-url"
                  name="websiteUrl"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="inquiry-name">Name *</Label>
                  <Input
                    id="inquiry-name"
                    name="name"
                    required
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="inquiry-email">Email *</Label>
                  <Input
                    id="inquiry-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="inquiry-category">Category</Label>
                  <select
                    id="inquiry-category"
                    name="inquiryCategory"
                    value={inquiryCategory}
                    onChange={(e) => setInquiryCategory(e.target.value)}
                    disabled={submitting}
                    className="flex h-10 w-full rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    {INQUIRY_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="inquiry-subject">Subject</Label>
                  <Input
                    id="inquiry-subject"
                    name="subject"
                    placeholder="Brief topic"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="inquiry-budget">
                    Project Budget (optional)
                  </Label>
                  <Input
                    id="inquiry-budget"
                    name="projectBudget"
                    placeholder="e.g. $5k - $15k"
                    value={projectBudget}
                    onChange={(e) => setProjectBudget(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="inquiry-timeline">Timeline (optional)</Label>
                  <Input
                    id="inquiry-timeline"
                    name="timeline"
                    placeholder="e.g. Q2 / 4 weeks"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="inquiry-message">Message *</Label>
                <Textarea
                  id="inquiry-message"
                  name="message"
                  required
                  rows={5}
                  placeholder="Tell me about your architecture challenge, scope, or goals..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={submitting}>
                  <Send className="h-4 w-4 mr-2" aria-hidden="true" />
                  {submitting ? "Sending..." : "Send Inquiry"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
