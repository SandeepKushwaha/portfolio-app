package dev.kushwaha.sandeep.portfolio.app.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "site_settings")
public class SiteSettingsEntity {

    @Id
    @Column(name = "id", length = 64, nullable = false)
    private String id = "default";

    @Column(name = "owner_name", length = 200, nullable = false)
    private String ownerName;

    @Column(name = "role_headline", length = 300, nullable = false)
    private String roleHeadline;

    @Column(name = "hero_subtitle", length = 400)
    private String heroSubtitle;

    @Column(name = "short_bio", columnDefinition = "TEXT")
    private String shortBio;

    @Column(name = "seo_tagline", length = 300)
    private String seoTagline;

    @Column(name = "email", length = 254)
    private String email;

    @Column(name = "location", length = 200)
    private String location;

    @Column(name = "is_available", nullable = false)
    private boolean available = true;

    @Column(name = "availability_status", length = 200)
    private String availabilityStatus;

    @Column(name = "get_in_touch_heading", length = 200)
    private String getInTouchHeading;

    @Column(name = "get_in_touch_copy", columnDefinition = "TEXT")
    private String getInTouchCopy;

    @Column(name = "resume_url", length = 500)
    private String resumeUrl;

    @Column(name = "default_og_image_url", length = 500)
    private String defaultOgImageUrl;

    @Column(name = "footer_note", length = 300)
    private String footerNote;

    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Column(name = "cover_image_url", length = 500)
    private String coverImageUrl;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(name = "site_title", length = 120)
    private String siteTitle;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "social_links", columnDefinition = "jsonb", nullable = false)
    private List<Map<String, String>> socialLinks = new ArrayList<>();

    @Column(name = "default_theme", length = 32, nullable = false)
    private String defaultTheme = "dark";

    @Column(name = "default_accent", length = 32, nullable = false)
    private String defaultAccent = "indigo";

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "custom_meta", columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> customMeta = new HashMap<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @Column(name = "updated_by", length = 150)
    private String updatedBy;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public String getRoleHeadline() { return roleHeadline; }
    public void setRoleHeadline(String roleHeadline) { this.roleHeadline = roleHeadline; }

    public String getHeroSubtitle() { return heroSubtitle; }
    public void setHeroSubtitle(String heroSubtitle) { this.heroSubtitle = heroSubtitle; }

    public String getShortBio() { return shortBio; }
    public void setShortBio(String shortBio) { this.shortBio = shortBio; }

    public String getSeoTagline() { return seoTagline; }
    public void setSeoTagline(String seoTagline) { this.seoTagline = seoTagline; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }

    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }

    public String getGetInTouchHeading() { return getInTouchHeading; }
    public void setGetInTouchHeading(String getInTouchHeading) { this.getInTouchHeading = getInTouchHeading; }

    public String getGetInTouchCopy() { return getInTouchCopy; }
    public void setGetInTouchCopy(String getInTouchCopy) { this.getInTouchCopy = getInTouchCopy; }

    public String getResumeUrl() { return resumeUrl; }
    public void setResumeUrl(String resumeUrl) { this.resumeUrl = resumeUrl; }

    public String getDefaultOgImageUrl() { return defaultOgImageUrl; }
    public void setDefaultOgImageUrl(String defaultOgImageUrl) { this.defaultOgImageUrl = defaultOgImageUrl; }

    public String getFooterNote() { return footerNote; }
    public void setFooterNote(String footerNote) { this.footerNote = footerNote; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public String getCoverImageUrl() { return coverImageUrl; }
    public void setCoverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; }

    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }

    public String getSiteTitle() { return siteTitle; }
    public void setSiteTitle(String siteTitle) { this.siteTitle = siteTitle; }

    public List<Map<String, String>> getSocialLinks() { return socialLinks; }
    public void setSocialLinks(List<Map<String, String>> socialLinks) { this.socialLinks = socialLinks != null ? socialLinks : new ArrayList<>(); }

    public String getDefaultTheme() { return defaultTheme; }
    public void setDefaultTheme(String defaultTheme) { this.defaultTheme = defaultTheme; }

    public String getDefaultAccent() { return defaultAccent; }
    public void setDefaultAccent(String defaultAccent) { this.defaultAccent = defaultAccent; }

    public Map<String, Object> getCustomMeta() { return customMeta; }
    public void setCustomMeta(Map<String, Object> customMeta) { this.customMeta = customMeta != null ? customMeta : new HashMap<>(); }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public String getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(String updatedBy) { this.updatedBy = updatedBy; }
}
