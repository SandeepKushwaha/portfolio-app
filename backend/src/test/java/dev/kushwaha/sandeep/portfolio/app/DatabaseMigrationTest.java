package dev.kushwaha.sandeep.portfolio.app;

import dev.kushwaha.sandeep.portfolio.app.controller.HealthController;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIf;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.testcontainers.DockerClientFactory;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers(disabledWithoutDocker = true)
@EnabledIf("isDockerAvailable")
class DatabaseMigrationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:18-alpine");

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private HealthController healthController;

    static boolean isDockerAvailable() {
        try {
            return DockerClientFactory.instance().isDockerAvailable();
        } catch (Throwable t) {
            return false;
        }
    }

    @Test
    @DisplayName("Verify context loads and Flyway applied migrations")
    void contextLoadsAndFlywayApplied() {
        Integer tableCount = jdbcTemplate.queryForObject(
                "SELECT count(*) FROM information_schema.tables WHERE table_name IN ('content_entry', 'owner_account')",
                Integer.class
        );
        assertThat(tableCount).isEqualTo(2);

        Integer flywayHistoryCount = jdbcTemplate.queryForObject(
                "SELECT count(*) FROM flyway_schema_history WHERE success = true",
                Integer.class
        );
        assertThat(flywayHistoryCount).isGreaterThanOrEqualTo(1);
    }

    @Test
    @DisplayName("Verify unique constraint on (content_type, slug)")
    void contentEntryUniqueConstraintEnforced() {
        jdbcTemplate.update(
                "INSERT INTO content_entry (content_type, slug, status, title, payload) VALUES (?, ?, ?, ?, ?::jsonb)",
                "ARTICLE", "test-unique-slug", "DRAFT", "Initial Title", "{\"summary\": \"test\"}"
        );

        assertThatThrownBy(() -> jdbcTemplate.update(
                "INSERT INTO content_entry (content_type, slug, status, title, payload) VALUES (?, ?, ?, ?, ?::jsonb)",
                "ARTICLE", "test-unique-slug", "PUBLISHED", "Duplicate Title", "{\"summary\": \"test duplicate\"}"
        )).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    @DisplayName("Verify check constraint on content status (DRAFT, PUBLISHED, ARCHIVED)")
    void contentEntryStatusCheckConstraintEnforced() {
        assertThatThrownBy(() -> jdbcTemplate.update(
                "INSERT INTO content_entry (content_type, slug, status, title, payload) VALUES (?, ?, ?, ?, ?::jsonb)",
                "PROJECT", "test-status-slug", "INVALID_STATUS", "Invalid Status", "{}"
        )).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    @DisplayName("Verify health controller liveness and readiness semantics")
    void healthEndpointsReportCorrectStatus() {
        ResponseEntity<Map> liveness = restTemplate.getForEntity("/api/v1/health", Map.class);
        assertThat(liveness.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(liveness.getBody()).containsEntry("status", "UP");

        ResponseEntity<Map> readiness = restTemplate.getForEntity("/api/v1/health/ready", Map.class);
        assertThat(readiness.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(readiness.getBody())
                .containsEntry("status", "UP")
                .containsEntry("database", "UP");
    }
}
