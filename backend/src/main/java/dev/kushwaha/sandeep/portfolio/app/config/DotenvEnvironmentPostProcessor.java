package dev.kushwaha.sandeep.portfolio.app.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;

/**
 * EnvironmentPostProcessor that automatically discovers and loads environment variables
 * from infra/.env (or .env) into the Spring Environment.
 *
 * This ensures that changing any single property in infra/.env immediately propagates
 * to the Spring Boot application (IntelliJ IDEA run, Maven run, or tests) without requiring
 * manual configuration in IDE run profiles.
 */
@Order(Ordered.LOWEST_PRECEDENCE - 100)
public class DotenvEnvironmentPostProcessor implements EnvironmentPostProcessor {

    private static final Logger log = LoggerFactory.getLogger(DotenvEnvironmentPostProcessor.class);
    private static final String PROPERTY_SOURCE_NAME = "localDotenvProperties";

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        Path[] searchPaths = new Path[]{
                Paths.get("../infra/.env"),
                Paths.get("infra/.env"),
                Paths.get(".env")
        };

        for (Path candidate : searchPaths) {
            File file = candidate.toFile();
            if (file.exists() && file.isFile()) {
                Map<String, Object> envMap = parseEnvFile(file);
                if (!envMap.isEmpty()) {
                    // Add property source right before application configuration properties so that
                    // real OS/JVM environment variables override .env, but .env overrides application.yml defaults.
                    environment.getPropertySources().addLast(new MapPropertySource(PROPERTY_SOURCE_NAME, envMap));
                    log.info("Loaded {} properties from environment file: {}", envMap.size(), file.getAbsolutePath());
                }
                break;
            }
        }
    }

    public static Map<String, Object> parseEnvFile(File file) {
        Map<String, Object> properties = new HashMap<>();
        try (BufferedReader reader = new BufferedReader(new FileReader(file, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                line = line.trim();
                // Skip empty lines and comment lines
                if (line.isEmpty() || line.startsWith("#")) {
                    continue;
                }

                int eqIndex = line.indexOf('=');
                if (eqIndex > 0) {
                    String key = line.substring(0, eqIndex).trim();
                    String value = line.substring(eqIndex + 1).trim();

                    // Strip surrounding quotes if present
                    if ((value.startsWith("\"") && value.endsWith("\"")) ||
                            (value.startsWith("'") && value.endsWith("'"))) {
                        if (value.length() >= 2) {
                            value = value.substring(1, value.length() - 1);
                        }
                    }

                    properties.put(key, value);
                }
            }
        } catch (IOException e) {
            log.warn("Could not read .env file at {}: {}", file.getAbsolutePath(), e.getMessage());
        }
        return properties;
    }
}
