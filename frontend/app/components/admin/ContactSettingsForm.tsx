import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  type SiteSettingsInput,
  type SiteSettingsResponse,
  updateAdminSettings,
} from "../../api/owner.ts";
import { StatusBeacon } from "../StatusBeacon.tsx";
import { Alert, AlertDescription } from "../ui/alert.tsx";
import { Button } from "../ui/button.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card.tsx";
import { Input } from "../ui/input.tsx";
import { Label } from "../ui/label.tsx";
import { Textarea } from "../ui/textarea.tsx";

export interface ContactSettingsFormProps {
  initialSettings: SiteSettingsResponse;
  onSaved?: (updated: SiteSettingsResponse) => void;
}

export function ContactSettingsForm({
  initialSettings,
  onSaved,
}: ContactSettingsFormProps) {
  const [ownerName, setOwnerName] = useState(initialSettings.ownerName || "");
  const [roleHeadline, setRoleHeadline] = useState(
    initialSettings.roleHeadline || "",
  );
  const [heroSubtitle, setHeroSubtitle] = useState(
    initialSettings.heroSubtitle || "",
  );
  const [shortBio, setShortBio] = useState(initialSettings.shortBio || "");
  const [seoTagline, setSeoTagline] = useState(
    initialSettings.seoTagline || "",
  );
  const [email, setEmail] = useState(initialSettings.email || "");
  const [location, setLocation] = useState(initialSettings.location || "");
  const [isAvailable, setIsAvailable] = useState(
    initialSettings.isAvailable ?? true,
  );
  const [availabilityStatus, setAvailabilityStatus] = useState(
    initialSettings.availabilityStatus || "",
  );
  const [getInTouchHeading, setGetInTouchHeading] = useState(
    initialSettings.getInTouchHeading || "",
  );
  const [getInTouchCopy, setGetInTouchCopy] = useState(
    initialSettings.getInTouchCopy || "",
  );
  const [resumeUrl, setResumeUrl] = useState(initialSettings.resumeUrl || "");
  const [footerNote, setFooterNote] = useState(
    initialSettings.footerNote || "",
  );
  const [avatarUrl, setAvatarUrl] = useState(
    initialSettings.avatarUrl || "",
  );
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialSettings.coverImageUrl || "",
  );
  const [logoUrl, setLogoUrl] = useState(
    initialSettings.logoUrl || "",
  );
  const [siteTitle, setSiteTitle] = useState(
    initialSettings.siteTitle || "",
  );
  const [defaultTheme, setDefaultTheme] = useState<"dark" | "light">(
    initialSettings.defaultTheme === "light" ? "light" : "dark",
  );
  const [defaultAccent, setDefaultAccent] = useState<
    "indigo" | "emerald" | "amber" | "violet"
  >(
    (initialSettings.defaultAccent as
      | "indigo"
      | "emerald"
      | "amber"
      | "violet") || "indigo",
  );
  const [socialLinks, setSocialLinks] = useState<
    Array<{ label: string; url: string }>
  >(
    (initialSettings.socialLinks || []).map((l) => ({
      label: l.label || "",
      url: l.url || "",
    })),
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const payload: SiteSettingsInput = {
      ownerName: ownerName.trim(),
      roleHeadline: roleHeadline.trim(),
      heroSubtitle: heroSubtitle.trim() || null,
      shortBio: shortBio.trim() || null,
      seoTagline: seoTagline.trim() || null,
      email: email.trim() || null,
      location: location.trim() || null,
      isAvailable,
      availabilityStatus: availabilityStatus.trim() || null,
      getInTouchHeading: getInTouchHeading.trim() || null,
      getInTouchCopy: getInTouchCopy.trim() || null,
      resumeUrl: resumeUrl.trim() || null,
      footerNote: footerNote.trim() || null,
      avatarUrl: avatarUrl.trim() || null,
      coverImageUrl: coverImageUrl.trim() || null,
      logoUrl: logoUrl.trim() || null,
      siteTitle: siteTitle.trim() || null,
      socialLinks: socialLinks.filter((l) => l.url.trim().length > 0),
      defaultTheme,
      defaultAccent,
    };

    try {
      const updated = await updateAdminSettings(payload);
      setSuccess("Site & contact settings saved.");
      onSaved?.(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save site settings.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Identity, Hero &amp; Presence</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="settings-owner-name">Owner Name *</Label>
              <Input
                id="settings-owner-name"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-role-headline">Role Headline *</Label>
              <Input
                id="settings-role-headline"
                value={roleHeadline}
                onChange={(e) => setRoleHeadline(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-hero-subtitle">Hero Subtitle</Label>
            <Input
              id="settings-hero-subtitle"
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-short-bio">Short Bio</Label>
            <Textarea
              id="settings-short-bio"
              rows={3}
              value={shortBio}
              onChange={(e) => setShortBio(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <Label htmlFor="settings-availability-status">
                Availability Status
              </Label>
              <Input
                id="settings-availability-status"
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                />
                <span>Available for work</span>
              </label>
              <StatusBeacon
                available={isAvailable}
                status={availabilityStatus || "Available"}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile Media &amp; Branding</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="settings-site-title">Site Title</Label>
              <Input
                id="settings-site-title"
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
                placeholder="Sandeep Kushwaha"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-logo-url">Logo URL</Label>
              <Input
                id="settings-logo-url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://... or /images/logo.png"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="settings-avatar-url">Avatar URL</Label>
              <Input
                id="settings-avatar-url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://... or /images/avatar.jpg"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-cover-url">Cover Image URL</Label>
              <Input
                id="settings-cover-url"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://... or /images/cover.jpg"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact, SEO &amp; Theme Defaults</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="settings-email">Contact Email</Label>
              <Input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-location">Location</Label>
              <Input
                id="settings-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="settings-touch-heading">
                Get in Touch Heading
              </Label>
              <Input
                id="settings-touch-heading"
                value={getInTouchHeading}
                onChange={(e) => setGetInTouchHeading(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-resume-url">Resume URL</Label>
              <Input
                id="settings-resume-url"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                placeholder="https://... or /resume.pdf"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-touch-copy">Get in Touch Copy</Label>
            <Textarea
              id="settings-touch-copy"
              rows={2}
              value={getInTouchCopy}
              onChange={(e) => setGetInTouchCopy(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="settings-seo-tagline">SEO Tagline</Label>
              <Input
                id="settings-seo-tagline"
                value={seoTagline}
                onChange={(e) => setSeoTagline(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-footer-note">Footer Note</Label>
              <Input
                id="settings-footer-note"
                value={footerNote}
                onChange={(e) => setFooterNote(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="settings-default-theme">Default Theme</Label>
              <select
                id="settings-default-theme"
                value={defaultTheme}
                onChange={(e) =>
                  setDefaultTheme(
                    e.target.value === "light" ? "light" : "dark",
                  )}
                className="flex h-10 w-full rounded-md border border-border bg-[var(--bg-primary)] px-3 py-2 text-sm"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-default-accent">Default Accent</Label>
              <select
                id="settings-default-accent"
                value={defaultAccent}
                onChange={(e) =>
                  setDefaultAccent(
                    e.target.value as "indigo" | "emerald" | "amber" | "violet",
                  )}
                className="flex h-10 w-full rounded-md border border-border bg-[var(--bg-primary)] px-3 py-2 text-sm"
              >
                <option value="indigo">Indigo</option>
                <option value="emerald">Emerald</option>
                <option value="amber">Amber</option>
                <option value="violet">Violet</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Social Links</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setSocialLinks((prev) => [...prev, { label: "", url: "" }])}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Link
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {socialLinks.map((link, index) => (
            <div key={index} className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Label (e.g. GitHub)"
                value={link.label}
                onChange={(e) =>
                  setSocialLinks((prev) =>
                    prev.map((item, i) =>
                      i === index ? { ...item, label: e.target.value } : item
                    )
                  )}
              />
              <Input
                placeholder="https://..."
                value={link.url}
                onChange={(e) =>
                  setSocialLinks((prev) =>
                    prev.map((item, i) =>
                      i === index ? { ...item, url: e.target.value } : item
                    )
                  )}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Remove social link"
                onClick={() =>
                  setSocialLinks((prev) =>
                    prev.filter((_, i) =>
                      i !== index
                    )
                  )}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save Site Settings"}
        </Button>
      </div>
    </form>
  );
}
