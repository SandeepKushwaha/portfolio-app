package dev.kushwaha.sandeep.portfolio.app;

import com.fasterxml.jackson.databind.ObjectMapper;
import dev.kushwaha.sandeep.portfolio.app.dto.ContentInput;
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

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class AdminContentApiTest {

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
    @DisplayName("Anonymous write request to /api/v1/admin/articles is denied with 401")
    void anonymousWriteIsDenied() throws Exception {
        ContentInput input = new ContentInput(
                "unauthorized-slug", "Title", "Summary",
                "Body", "tech", List.of("java"), null, 0, Map.of()
        );

        mockMvc.perform(post("/api/v1/admin/articles")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Owner write request without CSRF is rejected with 403")
    void ownerWriteWithoutCsrfIsForbidden() throws Exception {
        ContentInput input = new ContentInput(
                "no-csrf-slug", "Title", "Summary",
                "Body", "tech", List.of("java"), null, 0, Map.of()
        );

        mockMvc.perform(post("/api/v1/admin/articles")
                        .with(user("owner@example.com").roles("OWNER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Owner creates a draft with CSRF, verifies persistence, and duplicate slug returns 409")
    void ownerCreatesDraftAndDuplicateSlugReturnsConflict() throws Exception {
        ContentInput input = new ContentInput(
                "first-article-draft", "First Article Title", "Brief summary of the article.",
                "# Article Content", "engineering", List.of("java", "spring"), "https://example.com/cover.png", 10, Map.of("key", "val")
        );

        // 1. Create Draft
        String responseJson = mockMvc.perform(post("/api/v1/admin/articles")
                        .with(user("owner@example.com").roles("OWNER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.slug").value("first-article-draft"))
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andExpect(jsonPath("$.title").value("First Article Title"))
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andReturn().getResponse().getContentAsString();

        // 2. Verify duplicate slug returns 409 Conflict
        mockMvc.perform(post("/api/v1/admin/articles")
                        .with(user("owner@example.com").roles("OWNER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CONFLICT"));

        // 3. Verify in repository
        assertThat(contentEntryRepository.existsByContentTypeAndSlug("ARTICLE", "first-article-draft")).isTrue();
    }

    @Test
    @DisplayName("Complete owner lifecycle: Create -> Get -> Update -> Publish -> Unpublish -> Archive")
    void completeOwnerCmsLifecycle() throws Exception {
        ContentInput input = new ContentInput(
                "lifecycle-project", "Project Name", "Project Summary",
                "Markdown body", "web", List.of("react"), null, 5, Map.of()
        );

        // Create
        String createdJson = mockMvc.perform(post("/api/v1/admin/projects")
                        .with(user("owner@example.com").roles("OWNER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        UUID id = UUID.fromString(objectMapper.readTree(createdJson).get("id").asText());

        // Get
        mockMvc.perform(get("/api/v1/admin/projects/" + id)
                        .with(user("owner@example.com").roles("OWNER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id.toString()))
                .andExpect(jsonPath("$.status").value("DRAFT"));

        // Update
        ContentInput updatedInput = new ContentInput(
                "lifecycle-project-updated", "Updated Project Name", "Updated Summary",
                "Updated body", "web", List.of("react", "deno"), null, 1, Map.of()
        );

        mockMvc.perform(put("/api/v1/admin/projects/" + id)
                        .with(user("owner@example.com").roles("OWNER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatedInput)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("lifecycle-project-updated"))
                .andExpect(jsonPath("$.title").value("Updated Project Name"));

        // Publish
        mockMvc.perform(post("/api/v1/admin/projects/" + id + "/publish")
                        .with(user("owner@example.com").roles("OWNER"))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PUBLISHED"))
                .andExpect(jsonPath("$.publishedAt").isNotEmpty());

        // Unpublish
        mockMvc.perform(post("/api/v1/admin/projects/" + id + "/unpublish")
                        .with(user("owner@example.com").roles("OWNER"))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DRAFT"));

        // Archive (Soft delete)
        mockMvc.perform(delete("/api/v1/admin/projects/" + id)
                        .with(user("owner@example.com").roles("OWNER"))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        ContentEntry archivedEntry = contentEntryRepository.findById(id).orElseThrow();
        assertThat(archivedEntry.getStatus()).isEqualTo(ContentEntry.Status.ARCHIVED);
    }
}
