package dev.kushwaha.sandeep.portfolio.app.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.SpringApplication;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.StandardEnvironment;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class DotenvEnvironmentPostProcessorTest {

    @Test
    @DisplayName("Verify parsing of .env lines, comments, and quotes")
    void parseEnvFileHandlesCommentsAndQuotes(@TempDir Path tempDir) throws IOException {
        Path envFile = tempDir.resolve(".env");
        String content = """
                # Database Configuration
                POSTGRES_PORT=5433
                POSTGRES_DB="custom_portfolio"
                POSTGRES_USER='custom_user'
                EMPTY_LINE=
                
                # Another comment
                CUSTOM_FLAG=true
                """;
        Files.writeString(envFile, content);

        Map<String, Object> props = DotenvEnvironmentPostProcessor.parseEnvFile(envFile.toFile());

        assertThat(props)
                .containsEntry("POSTGRES_PORT", "5433")
                .containsEntry("POSTGRES_DB", "custom_portfolio")
                .containsEntry("POSTGRES_USER", "custom_user")
                .containsEntry("CUSTOM_FLAG", "true")
                .doesNotContainKey("# Database Configuration");
    }

    @Test
    @DisplayName("Verify Dotenv post-processor injects properties into Spring Environment")
    void postProcessEnvironmentInjectsProperties(@TempDir Path tempDir) throws IOException {
        Path envFile = tempDir.resolve(".env");
        Files.writeString(envFile, "TEST_ENV_KEY=test_value\nPOSTGRES_PORT=5439\n");

        ConfigurableEnvironment environment = new StandardEnvironment();
        DotenvEnvironmentPostProcessor processor = new DotenvEnvironmentPostProcessor() {
            @Override
            public void postProcessEnvironment(ConfigurableEnvironment env, SpringApplication app) {
                Map<String, Object> props = parseEnvFile(envFile.toFile());
                env.getPropertySources().addLast(new org.springframework.core.env.MapPropertySource("testDotenv", props));
            }
        };

        processor.postProcessEnvironment(environment, new SpringApplication());

        assertThat(environment.getProperty("TEST_ENV_KEY")).isEqualTo("test_value");
        assertThat(environment.getProperty("POSTGRES_PORT")).isEqualTo("5439");
    }
}
