package dev.kushwaha.sandeep.portfolio.app.service.impl;

import dev.kushwaha.sandeep.portfolio.app.dto.SiteSettingsDto;
import dev.kushwaha.sandeep.portfolio.app.dto.SiteSettingsInput;
import dev.kushwaha.sandeep.portfolio.app.entity.SiteSettingsEntity;
import dev.kushwaha.sandeep.portfolio.app.repository.SiteSettingsRepository;
import dev.kushwaha.sandeep.portfolio.app.service.SiteSettingsService;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SiteSettingsServiceImpl implements SiteSettingsService {

    private static final String DEFAULT_ID = "default";
    private final SiteSettingsRepository repository;

    public SiteSettingsServiceImpl(SiteSettingsRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional(readOnly = true)
    public SiteSettingsDto getPublicSettings() {
        return repository.findById(DEFAULT_ID)
            .map(this::toDto)
            .orElseGet(this::defaultFallback);
    }

    @Override
    @Transactional(readOnly = true)
    public SiteSettingsDto getAdminSettings() {
        return getPublicSettings();
    }

    @Override
    @Transactional
    public SiteSettingsDto updateSettings(SiteSettingsInput input, String actorUsername) {
        validateSafeUrl(input.resumeUrl(), "resumeUrl");
        validateSafeUrl(input.defaultOgImageUrl(), "defaultOgImageUrl");
        validateSafeUrl(input.avatarUrl(), "avatarUrl");
        validateSafeUrl(input.coverImageUrl(), "coverImageUrl");
        validateSafeUrl(input.logoUrl(), "logoUrl");
        if (input.socialLinks() != null) {
            for (Map<String, String> link : input.socialLinks()) {
                if (link != null && link.containsKey("url")) {
                    validateSafeUrl(link.get("url"), "socialLinks[].url");
                }
            }
        }

        SiteSettingsEntity entity = repository.findById(DEFAULT_ID)
            .orElseGet(() -> {
                SiteSettingsEntity created = new SiteSettingsEntity();
                created.setId(DEFAULT_ID);
                created.setCreatedAt(Instant.now());
                return created;
            });

        entity.setOwnerName(input.ownerName().trim());
        entity.setRoleHeadline(input.roleHeadline().trim());
        entity.setHeroSubtitle(trimOrNull(input.heroSubtitle()));
        entity.setShortBio(trimOrNull(input.shortBio()));
        entity.setSeoTagline(trimOrNull(input.seoTagline()));
        entity.setEmail(trimOrNull(input.email()));
        entity.setLocation(trimOrNull(input.location()));
        entity.setAvailable(input.isAvailable() != null ? input.isAvailable() : true);
        entity.setAvailabilityStatus(trimOrNull(input.availabilityStatus()));
        entity.setGetInTouchHeading(trimOrNull(input.getInTouchHeading()));
        entity.setGetInTouchCopy(trimOrNull(input.getInTouchCopy()));
        entity.setResumeUrl(trimOrNull(input.resumeUrl()));
        entity.setDefaultOgImageUrl(trimOrNull(input.defaultOgImageUrl()));
        entity.setFooterNote(trimOrNull(input.footerNote()));
        entity.setAvatarUrl(trimOrNull(input.avatarUrl()));
        entity.setCoverImageUrl(trimOrNull(input.coverImageUrl()));
        entity.setLogoUrl(trimOrNull(input.logoUrl()));
        entity.setSiteTitle(trimOrNull(input.siteTitle()));
        if (input.socialLinks() != null) {
            entity.setSocialLinks(new ArrayList<>(input.socialLinks()));
        }
        if (input.defaultTheme() != null && !input.defaultTheme().isBlank()) {
            entity.setDefaultTheme(input.defaultTheme().trim());
        }
        if (input.defaultAccent() != null && !input.defaultAccent().isBlank()) {
            entity.setDefaultAccent(input.defaultAccent().trim());
        }
        if (input.customMeta() != null) {
            entity.setCustomMeta(new HashMap<>(input.customMeta()));
        }
        entity.setUpdatedAt(Instant.now());
        entity.setUpdatedBy(actorUsername);

        return toDto(repository.save(entity));
    }

    private void validateSafeUrl(String url, String fieldName) {
        if (url == null || url.isBlank()) {
            return;
        }
        String trimmed = url.trim().toLowerCase();
        boolean isHttp = trimmed.startsWith("http://") || trimmed.startsWith("https://");
        boolean isRootRelative = trimmed.startsWith("/") && !trimmed.startsWith("//");
        if (!isHttp && !isRootRelative) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                fieldName + " must use http:, https:, or a safe root-relative / path"
            );
        }
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private SiteSettingsDto toDto(SiteSettingsEntity entity) {
        return new SiteSettingsDto(
            entity.getId(),
            entity.getOwnerName(),
            entity.getRoleHeadline(),
            entity.getHeroSubtitle(),
            entity.getShortBio(),
            entity.getSeoTagline(),
            entity.getEmail(),
            entity.getLocation(),
            entity.isAvailable(),
            entity.getAvailabilityStatus(),
            entity.getGetInTouchHeading(),
            entity.getGetInTouchCopy(),
            entity.getResumeUrl(),
            entity.getDefaultOgImageUrl(),
            entity.getFooterNote(),
            entity.getAvatarUrl(),
            entity.getCoverImageUrl(),
            entity.getLogoUrl(),
            entity.getSiteTitle(),
            entity.getSocialLinks() != null ? entity.getSocialLinks() : List.of(),
            entity.getDefaultTheme(),
            entity.getDefaultAccent(),
            entity.getCustomMeta() != null ? entity.getCustomMeta() : Map.of(),
            entity.getUpdatedAt()
        );
    }

    private SiteSettingsDto defaultFallback() {
        return new SiteSettingsDto(
            DEFAULT_ID,
            "Sandeep Kushwaha",
            "Senior Software Engineer & Distributed Systems Architect",
            "Designing resilient, high-throughput backend services and modern fullstack cloud systems.",
            "Engineering leader focused on fault-tolerant distributed architectures, clean APIs, and developer experience.",
            "Personal portfolio, engineering journey, featured projects, and technical writing by Sandeep Kushwaha.",
            "contact@sandeep.kushwaha.dev",
            "Bengaluru, India",
            true,
            "Available for architectural & engineering work",
            "Get in Touch",
            "Open to architectural consulting, advisory, and select engineering collaborations.",
            null,
            null,
            "Built with Spring Boot, React Router SSR, and PostgreSQL.",
            null,
            null,
            null,
            null,
            List.of(
                Map.of("label", "GitHub", "url", "https://github.com/SandeepKushwaha"),
                Map.of("label", "LinkedIn", "url", "https://linkedin.com/in/sandeepkushwaha")
            ),
            "dark",
            "indigo",
            Map.of(),
            Instant.now()
        );
    }
}
