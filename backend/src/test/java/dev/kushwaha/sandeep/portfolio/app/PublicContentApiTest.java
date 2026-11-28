package dev.kushwaha.sandeep.portfolio.app;

import com.fasterxml.jackson.databind.ObjectMapper;
import dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry;
import dev.kushwaha.sandeep.portfolio.app.repository.ContentEntryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.Instant;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class PublicContentApiTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:18-alpine");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ContentEntryRepository contentEntryRepository;

    @BeforeEach
    void cleanDatabase() {
        contentEntryRepository.deleteAll();
    }

    @Test
    @DisplayName("GET /api/v1/public/profile returns 200 OK with profile information")
    void getPublicProfileReturns200() throws Exception {
        mockMvc.perform(get("/api/v1/public/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").isNotEmpty())
                .andExpect(jsonPath("$.headline").isNotEmpty())
                .andExpect(jsonPath("$.summary").isNotEmpty());
    }

    @Test
    @DisplayName("GET /api/v1/public/contact returns 200 OK from YAML and POST /api/v1/public/contact is denied")
    void getPublicContactReturns200AndPostIsDenied() throws Exception {
        // Read-only contact
        mockMvc.perform(get("/api/v1/public/contact"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("sandeep@kushwaha.dev"))
                .andExpect(jsonPath("$.links").isArray());

        // POST must be denied / not routed
        mockMvc.perform(post("/api/v1/public/contact")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"spammer@test.com\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Public articles list only returns PUBLISHED items; DRAFT and ARCHIVED items are hidden")
    void publicArticlesExcludesDraftsAndArchived() throws Exception {
        // 1. Published article
        ContentEntry published = new ContentEntry();
        published.setContentType("ARTICLE");
        published.setSlug("public-spring-guide");
        published.setTitle("Spring Guide");
        published.setSummary("Public Summary");
        published.setStatus(ContentEntry.Status.PUBLISHED);
        published.setPublishedAt(Instant.now());
        published.setPayload(objectMapper.writeValueAsString(Map.of("bodyMarkdown", "# Public content", "category", "tech")));
        contentEntryRepository.save(published);

        // 2. Draft article
        ContentEntry draft = new ContentEntry();
        draft.setContentType("ARTICLE");
        draft.setSlug("secret-draft");
        draft.setTitle("Secret Draft");
        draft.setSummary("Draft Summary");
        draft.setStatus(ContentEntry.Status.DRAFT);
        draft.setPayload(objectMapper.writeValueAsString(Map.of("bodyMarkdown", "# Draft content")));
        contentEntryRepository.save(draft);

        // 3. Archived article
        ContentEntry archived = new ContentEntry();
        archived.setContentType("ARTICLE");
        archived.setSlug("old-archived");
        archived.setTitle("Old Archived");
        archived.setSummary("Archived Summary");
        archived.setStatus(ContentEntry.Status.ARCHIVED);
        archived.setPayload(objectMapper.writeValueAsString(Map.of("bodyMarkdown", "# Archived content")));
        contentEntryRepository.save(archived);

        // Verify list returns only the 1 published article
        mockMvc.perform(get("/api/v1/public/articles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].slug").value("public-spring-guide"))
                .andExpect(jsonPath("$.page.totalElements").value(1));

        // Direct lookup of published slug returns 200
        mockMvc.perform(get("/api/v1/public/articles/public-spring-guide"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Spring Guide"))
                .andExpect(jsonPath("$.bodyMarkdown").value("# Public content"));

        // Direct lookup of draft slug returns 404 Not Found
        mockMvc.perform(get("/api/v1/public/articles/secret-draft"))
                .andExpect(status().isNotFound());

        // Direct lookup of archived slug returns 404 Not Found
        mockMvc.perform(get("/api/v1/public/articles/old-archived"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Public projects and journey routes return 200 with PageResult structure")
    void publicProjectsAndJourneyReturn200() throws Exception {
        mockMvc.perform(get("/api/v1/public/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isArray())
                .andExpect(jsonPath("$.page.page").value(0));

        mockMvc.perform(get("/api/v1/public/journey"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isArray())
                .andExpect(jsonPath("$.page.page").value(0));
    }
}
