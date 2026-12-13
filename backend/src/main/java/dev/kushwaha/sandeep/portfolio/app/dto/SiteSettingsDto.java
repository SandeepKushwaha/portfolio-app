package dev.kushwaha.sandeep.portfolio.app.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record SiteSettingsDto(
    String id,
    String ownerName,
    String roleHeadline,
    String heroSubtitle,
    String shortBio,
    String seoTagline,
    String email,
    String location,
    boolean isAvailable,
    String availabilityStatus,
    String getInTouchHeading,
    String getInTouchCopy,
    String resumeUrl,
    String defaultOgImageUrl,
    String footerNote,
    String avatarUrl,
    String coverImageUrl,
    String logoUrl,
    String siteTitle,
    List<Map<String, String>> socialLinks,
    String defaultTheme,
    String defaultAccent,
    Map<String, Object> customMeta,
    Instant updatedAt
) {}
