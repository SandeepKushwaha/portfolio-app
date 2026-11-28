package dev.kushwaha.sandeep.portfolio.app;

import org.junit.jupiter.api.BeforeEach;
import dev.kushwaha.sandeep.portfolio.app.controller.HealthController;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class HealthControllerTest {

    @Mock
    private DataSource dataSource;

    @Mock
    private Connection connection;

    private HealthController healthController;

    @BeforeEach
    void setUp() {
        healthController = new HealthController(dataSource);
    }

    @Test
    @DisplayName("Liveness endpoint always returns 200 UP independently of DB")
    void livenessReturnsUp() {
        ResponseEntity<Map<String, Object>> response = healthController.liveness();
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody())
                .containsEntry("status", "UP")
                .containsEntry("service", "portfolio-backend");
    }

    @Test
    @DisplayName("Readiness endpoint returns 200 UP when database connection is valid")
    void readinessReturnsUpWhenDatabaseHealthy() throws SQLException {
        when(dataSource.getConnection()).thenReturn(connection);
        when(connection.isValid(anyInt())).thenReturn(true);

        ResponseEntity<Map<String, Object>> response = healthController.readiness();
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody())
                .containsEntry("status", "UP")
                .containsEntry("database", "UP");
    }

    @Test
    @DisplayName("Readiness endpoint returns 503 DOWN when database connection fails")
    void readinessReturnsDownWhenDatabaseUnhealthy() throws SQLException {
        when(dataSource.getConnection()).thenThrow(new SQLException("Connection refused"));

        ResponseEntity<Map<String, Object>> response = healthController.readiness();
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        assertThat(response.getBody())
                .containsEntry("status", "DOWN")
                .containsEntry("database", "DOWN");
    }
}
