package dev.kushwaha.sandeep.portfolio.app.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;

public record SiteSettingsInput(
    @NotBlank @Size(max = 200) String ownerName,
    @NotBlank @Size(max = 300) String roleHeadline,
    @Size(max = 400) String heroSubtitle,
    @Size(max = 4000) String shortBio,
    @Size(max = 300) String seoTagline,
    @Email @Size(max = 254) String email,
    @Size(max = 200) String location,
    Boolean isAvailable,
    @Size(max = 200) String availabilityStatus,
    @Size(max = 200) String getInTouchHeading,
    @Size(max = 4000) String getInTouchCopy,
    @Size(max = 500) String resumeUrl,
    @Size(max = 500) String defaultOgImageUrl,
    @Size(max = 300) String footerNote,
    @Size(max = 500) String avatarUrl,
    @Size(max = 500) String coverImageUrl,
    @Size(max = 500) String logoUrl,
    @Size(max = 120) String siteTitle,
    List<Map<String, String>> socialLinks,
    @Pattern(regexp = "^(dark|light)$", message = "defaultTheme must be dark or light") String defaultTheme,
    @Pattern(regexp = "^(indigo|emerald|amber|violet)$", message = "defaultAccent must be indigo, emerald, amber, or violet") String defaultAccent,
    Map<String, Object> customMeta
) {}
