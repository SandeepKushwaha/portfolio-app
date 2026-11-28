package dev.kushwaha.sandeep.portfolio.app.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.kushwaha.sandeep.portfolio.app.dto.AdminContentDto;
import dev.kushwaha.sandeep.portfolio.app.dto.ContentInput;
import dev.kushwaha.sandeep.portfolio.app.dto.PublicContentDto.*;
import dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry;
import dev.kushwaha.sandeep.portfolio.app.entity.ContentType;
import dev.kushwaha.sandeep.portfolio.app.repository.ContentEntryRepository;
import org.springframework.core.io.ClassPathResource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.yaml.snakeyaml.Yaml;

import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.util.*;

@Service
@Transactional
public class ContentService {
    private static final TypeReference<Map<String, Object>> PAYLOAD_TYPE = new TypeReference<>() {};

    private final ContentEntryRepository contentEntryRepository;
    private final ObjectMapper objectMapper;
    private final Yaml yaml = new Yaml();

    public ContentService(ContentEntryRepository contentEntryRepository, ObjectMapper objectMapper) {
        this.contentEntryRepository = contentEntryRepository;
        this.objectMapper = objectMapper;
    }

    // =========================================================================
    // Admin CMS Lifecycle Operations
    // =========================================================================

    public ContentEntry createDraft(ContentType type, ContentInput input, String actor) {
        String databaseType = type.databaseValue();
        if (contentEntryRepository.existsByContentTypeAndSlug(databaseType, input.slug())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A content item with that type and slug already exists");
        }

        ContentEntry entry = new ContentEntry();
        entry.setContentType(databaseType);
        entry.setSlug(input.slug());
        entry.setStatus(ContentEntry.Status.DRAFT);
        entry.setTitle(input.title());
        entry.setSummary(input.summary());
        entry.setPayload(writePayload(input.payload()));
        entry.setSortOrder(input.sortOrder() == null ? 0 : input.sortOrder());
        entry.setCreatedBy(actor);
        entry.setUpdatedBy(actor);

        try {
            return contentEntryRepository.saveAndFlush(entry);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A content item with that type and slug already exists", ex);
        }
    }

    public ContentEntry updateDraft(ContentType type, UUID id, ContentInput input, String actor) {
        ContentEntry entry = getAdmin(type, id);
        String databaseType = type.databaseValue();

        if (contentEntryRepository.existsByContentTypeAndSlugAndIdNot(databaseType, input.slug(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Another content item already uses that slug");
        }

        entry.setSlug(input.slug());
        entry.setTitle(input.title());
        entry.setSummary(input.summary());
        entry.setPayload(writePayload(input.payload()));
        if (input.sortOrder() != null) {
            entry.setSortOrder(input.sortOrder());
        }
        entry.setUpdatedBy(actor);

        return contentEntryRepository.save(entry);
    }

    public void archive(ContentType type, UUID id, String actor) {
        ContentEntry entry = getAdmin(type, id);
        entry.setStatus(ContentEntry.Status.ARCHIVED);
        entry.setUpdatedBy(actor);
        contentEntryRepository.save(entry);
    }

    public ContentEntry publish(ContentType type, UUID id, String actor) {
        ContentEntry entry = getAdmin(type, id);
        if (entry.getStatus() == ContentEntry.Status.ARCHIVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Archived content cannot be published directly");
        }
        entry.setStatus(ContentEntry.Status.PUBLISHED);
        entry.setPublishedAt(Instant.now());
        entry.setUpdatedBy(actor);
        return contentEntryRepository.save(entry);
    }

    public ContentEntry unpublish(ContentType type, UUID id, String actor) {
        ContentEntry entry = getAdmin(type, id);
        entry.setStatus(ContentEntry.Status.DRAFT);
        entry.setUpdatedBy(actor);
        return contentEntryRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public ContentEntry getAdmin(ContentType type, UUID id) {
        return contentEntryRepository.findById(id)
                .filter(entry -> type.databaseValue().equals(entry.getContentType()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Content was not found"));
    }

    @Transactional(readOnly = true)
    public Page<ContentEntry> listAdmin(ContentType type, ContentEntry.Status status, Pageable pageable) {
        if (status == null) {
            return contentEntryRepository.findByContentType(type.databaseValue(), pageable);
        }
        return contentEntryRepository.findByContentTypeAndStatus(type.databaseValue(), status, pageable);
    }

    public AdminContentDto toAdminDto(ContentEntry entry) {
        Map<String, Object> payload = readPayload(entry.getPayload());
        @SuppressWarnings("unchecked")
        Map<String, Object> metadata = (Map<String, Object>) payload.getOrDefault("metadata", Map.of());
        return new AdminContentDto(
                entry.getId(),
                entry.getSlug(),
                entry.getTitle(),
                entry.getSummary(),
                entry.getStatus(),
                (String) payload.get("bodyMarkdown"),
                (String) payload.get("category"),
                stringList(payload.get("tags")),
                (String) payload.get("coverImageUrl"),
                entry.getSortOrder(),
                metadata,
                entry.getPublishedAt(),
                entry.getCreatedAt(),
                entry.getUpdatedAt()
        );
    }

    public AdminContentDto.PageResult toAdminPageResult(Page<ContentEntry> page) {
        List<AdminContentDto> items = page.getContent().stream()
                .map(this::toAdminDto)
                .toList();
        PageMetadata meta = new PageMetadata(
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages()
        );
        return new AdminContentDto.PageResult(items, meta);
    }

    // =========================================================================
    // Public Read Operations (Strictly Published Only)
    // =========================================================================

    @Transactional(readOnly = true)
    public ProfileDto getPublicProfile() {
        Pageable pageable = PageRequest.of(0, 1,
                Sort.by(Sort.Order.asc("sortOrder"), Sort.Order.desc("publishedAt"), Sort.Order.asc("id")));
        Optional<ContentEntry> opt = contentEntryRepository.findByContentTypeAndStatus(
                ContentType.PROFILE.databaseValue(), ContentEntry.Status.PUBLISHED, pageable
        ).stream().findFirst();

        if (opt.isPresent()) {
            ContentEntry entry = opt.get();
            Map<String, Object> payload = readPayload(entry.getPayload());
            @SuppressWarnings("unchecked")
            List<Map<String, String>> rawLinks = (List<Map<String, String>>) payload.get("socialLinks");
            List<LinkDto> links = rawLinks == null ? List.of() : rawLinks.stream()
                    .map(m -> new LinkDto(m.get("label"), m.get("url")))
                    .toList();

            return new ProfileDto(
                    entry.getTitle(),
                    entry.getSummary(),
                    (String) payload.getOrDefault("bodyMarkdown", entry.getSummary()),
                    (String) payload.get("location"),
                    (String) payload.get("coverImageUrl"),
                    links
            );
        }

        // Return fallback profile if none published yet
        return new ProfileDto(
                "Sandeep Kumar Kushwaha",
                "Full Stack & Cloud Architecture Engineer",
                "Specialized in backend systems, distributed services, and resilient software delivery.",
                "India",
                null,
                List.of(
                        new LinkDto("GitHub", "https://github.com/SandeepKushwaha"),
                        new LinkDto("LinkedIn", "https://linkedin.com/in/sandeep-kushwaha")
                )
        );
    }

    @Transactional(readOnly = true)
    public ContactDto getPublicContact() {
        try {
            ClassPathResource resource = new ClassPathResource("contact/contact.yaml");
            try (InputStream in = resource.getInputStream()) {
                Map<String, Object> data = yaml.load(in);
                String email = (String) data.getOrDefault("email", "sandeep@kushwaha.dev");
                String location = (String) data.get("location");
                String availability = (String) data.get("availability");

                @SuppressWarnings("unchecked")
                List<Map<String, String>> rawLinks = (List<Map<String, String>>) data.get("links");
                List<LinkDto> links = rawLinks == null ? List.of() : rawLinks.stream()
                        .map(m -> new LinkDto(m.get("label"), m.get("url")))
                        .toList();

                return new ContactDto(email, location, availability, links);
            }
        } catch (Exception ex) {
            return new ContactDto(
                    "sandeep@kushwaha.dev",
                    "India",
                    "Available for consulting and engineering opportunities.",
                    List.of(
                            new LinkDto("GitHub", "https://github.com/SandeepKushwaha"),
                            new LinkDto("LinkedIn", "https://linkedin.com/in/sandeep-kushwaha")
                    )
            );
        }
    }

    @Transactional(readOnly = true)
    public PageResult<ContentSummaryDto> listPublicArticles(int page, int size, String category) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Order.asc("sortOrder"), Sort.Order.desc("publishedAt"), Sort.Order.asc("id")));

        Page<ContentEntry> pageEntries = contentEntryRepository.findByContentTypeAndStatus(
                ContentType.ARTICLES.databaseValue(), ContentEntry.Status.PUBLISHED, pageable
        );

        List<ContentSummaryDto> items = pageEntries.getContent().stream()
                .filter(entry -> {
                    if (category == null || category.isBlank()) return true;
                    Map<String, Object> payload = readPayload(entry.getPayload());
                    return category.equalsIgnoreCase((String) payload.get("category"));
                })
                .map(this::toSummaryDto)
                .toList();

        PageMetadata meta = new PageMetadata(page, size, pageEntries.getTotalElements(), pageEntries.getTotalPages());
        return new PageResult<>(items, meta);
    }

    @Transactional(readOnly = true)
    public ArticleDto getPublicArticle(String slug) {
        ContentEntry entry = contentEntryRepository.findByContentTypeAndSlugAndStatus(
                ContentType.ARTICLES.databaseValue(), slug, ContentEntry.Status.PUBLISHED
        ).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Published article was not found"));

        Map<String, Object> payload = readPayload(entry.getPayload());
        return new ArticleDto(
                entry.getSlug(),
                entry.getTitle(),
                entry.getSummary(),
                (String) payload.get("coverImageUrl"),
                entry.getPublishedAt(),
                (String) payload.get("bodyMarkdown"),
                (String) payload.get("category"),
                stringList(payload.get("tags"))
        );
    }

    @Transactional(readOnly = true)
    public ArticleDto getPublicPage(String slug) {
        ContentEntry entry = contentEntryRepository.findByContentTypeAndSlugAndStatus(
                ContentType.PAGES.databaseValue(), slug, ContentEntry.Status.PUBLISHED
        ).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Published page was not found"));

        Map<String, Object> payload = readPayload(entry.getPayload());
        return new ArticleDto(
                entry.getSlug(),
                entry.getTitle(),
                entry.getSummary(),
                (String) payload.get("coverImageUrl"),
                entry.getPublishedAt(),
                (String) payload.get("bodyMarkdown"),
                (String) payload.get("category"),
                stringList(payload.get("tags"))
        );
    }

    @Transactional(readOnly = true)
    public PageResult<ProjectDto> listPublicProjects(int page, int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Order.asc("sortOrder"), Sort.Order.desc("publishedAt"), Sort.Order.asc("id")));

        Page<ContentEntry> pageEntries = contentEntryRepository.findByContentTypeAndStatus(
                ContentType.PROJECTS.databaseValue(), ContentEntry.Status.PUBLISHED, pageable
        );

        List<ProjectDto> items = pageEntries.getContent().stream()
                .map(entry -> {
                    Map<String, Object> payload = readPayload(entry.getPayload());
                    @SuppressWarnings("unchecked")
                    List<Map<String, String>> rawLinks = (List<Map<String, String>>) payload.get("links");
                    List<LinkDto> links = rawLinks == null ? List.of() : rawLinks.stream()
                            .map(m -> new LinkDto(m.get("label"), m.get("url")))
                            .toList();

                    return new ProjectDto(
                            entry.getSlug(),
                            entry.getTitle(),
                            entry.getSummary(),
                            (String) payload.get("coverImageUrl"),
                            entry.getPublishedAt(),
                            stringList(payload.get("technologies")),
                            links
                    );
                })
                .toList();

        PageMetadata meta = new PageMetadata(page, size, pageEntries.getTotalElements(), pageEntries.getTotalPages());
        return new PageResult<>(items, meta);
    }

    @Transactional(readOnly = true)
    public PageResult<JourneyDto> listPublicJourney(int page, int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Order.asc("sortOrder"), Sort.Order.desc("publishedAt"), Sort.Order.asc("id")));

        Page<ContentEntry> pageEntries = contentEntryRepository.findByContentTypeAndStatus(
                ContentType.EXPERIENCE.databaseValue(), ContentEntry.Status.PUBLISHED, pageable
        );

        List<JourneyDto> items = pageEntries.getContent().stream()
                .map(entry -> {
                    Map<String, Object> payload = readPayload(entry.getPayload());
                    return new JourneyDto(
                            entry.getSlug(),
                            entry.getTitle(),
                            entry.getSummary(),
                            (String) payload.get("coverImageUrl"),
                            entry.getPublishedAt(),
                            (String) payload.get("organization"),
                            (String) payload.get("role"),
                            (String) payload.get("startDate"),
                            (String) payload.get("endDate")
                    );
                })
                .toList();

        PageMetadata meta = new PageMetadata(page, size, pageEntries.getTotalElements(), pageEntries.getTotalPages());
        return new PageResult<>(items, meta);
    }

    private ContentSummaryDto toSummaryDto(ContentEntry entry) {
        Map<String, Object> payload = readPayload(entry.getPayload());
        return new ContentSummaryDto(
                entry.getSlug(),
                entry.getTitle(),
                entry.getSummary(),
                (String) payload.get("coverImageUrl"),
                entry.getPublishedAt()
        );
    }

    public Map<String, Object> readPayload(String payload) {
        if (payload == null || payload.isBlank()) return new LinkedHashMap<>();
        try {
            return objectMapper.readValue(payload, PAYLOAD_TYPE);
        } catch (IOException ex) {
            throw new IllegalStateException("Stored content payload is invalid", ex);
        }
    }

    public String writePayload(Map<String, Object> payload) {
        try {
            return objectMapper.writeValueAsString(payload == null ? Map.of() : payload);
        } catch (IOException ex) {
            throw new IllegalArgumentException("Content payload could not be serialized", ex);
        }
    }

    private List<String> stringList(Object value) {
        if (!(value instanceof List<?> list)) return List.of();
        return list.stream().map(Object::toString).toList();
    }
}
