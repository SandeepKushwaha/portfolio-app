package dev.kushwaha.sandeep.portfolio.app.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /**
     * Liveness probe: returns 200 OK as long as the application process is running.
     * Independent of external dependencies such as PostgreSQL.
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> liveness() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "portfolio-backend"
        ));
    }

    /**
     * Readiness probe: checks database connectivity and returns 200 OK if ready,
     * or 503 SERVICE UNAVAILABLE if PostgreSQL is unreachable.
     */
    @GetMapping("/ready")
    public ResponseEntity<Map<String, Object>> readiness() {
        boolean dbHealthy = checkDatabaseHealth();
        if (dbHealthy) {
            return ResponseEntity.ok(Map.of(
                    "status", "UP",
                    "database", "UP"
            ));
        } else {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "status", "DOWN",
                    "database", "DOWN"
            ));
        }
    }

    private boolean checkDatabaseHealth() {
        try (Connection connection = dataSource.getConnection()) {
            return connection.isValid(2);
        } catch (Exception e) {
            return false;
        }
    }
}
