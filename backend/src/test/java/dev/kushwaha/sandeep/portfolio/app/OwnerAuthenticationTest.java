package dev.kushwaha.sandeep.portfolio.app;

import dev.kushwaha.sandeep.portfolio.app.dto.CsrfResponse;
import dev.kushwaha.sandeep.portfolio.app.dto.SessionResponse;
import dev.kushwaha.sandeep.portfolio.app.entity.OwnerAccount;
import dev.kushwaha.sandeep.portfolio.app.repository.OwnerAccountRepository;
import dev.kushwaha.sandeep.portfolio.app.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.*;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers(disabledWithoutDocker = true)
class OwnerAuthenticationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:18-alpine");

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private AuthService authService;

    @Autowired
    private OwnerAccountRepository ownerAccountRepository;

    @BeforeEach
    void setUp() {
        ownerAccountRepository.deleteAll();
    }

    @Test
    @DisplayName("Verify bootstrap creates initial owner and rejects subsequent bootstrap attempts")
    void bootstrapCreatesOwnerAndRefusesSecondAttempt() {
        boolean firstAttempt = authService.bootstrapOwner("owner@example.com", "SecurePassword123!");
        assertThat(firstAttempt).isTrue();
        assertThat(ownerAccountRepository.count()).isEqualTo(1);

        boolean secondAttempt = authService.bootstrapOwner("attacker@example.com", "AttackerPassword123!");
        assertThat(secondAttempt).isFalse();
        assertThat(ownerAccountRepository.count()).isEqualTo(1);
    }

    @Test
    @DisplayName("Verify anonymous user receives 401 on protected session and admin routes")
    void anonymousUserReceivesUnauthorized() {
        ResponseEntity<String> sessionResp = restTemplate.getForEntity("/api/v1/auth/session", String.class);
        assertThat(sessionResp.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);

        ResponseEntity<String> adminResp = restTemplate.getForEntity("/api/v1/admin/articles", String.class);
        assertThat(adminResp.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @DisplayName("Verify full login, session establishment, session check, and logout lifecycle")
    void completeLoginSessionLogoutFlow() {
        authService.bootstrapOwner("owner@example.com", "CorrectPassword123!");

        // 1. Get CSRF Token
        ResponseEntity<CsrfResponse> csrfResp = restTemplate.getForEntity("/api/v1/auth/csrf", CsrfResponse.class);
        assertThat(csrfResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        CsrfResponse csrf = csrfResp.getBody();
        assertThat(csrf).isNotNull();

        List<String> setCookies = csrfResp.getHeaders().get(HttpHeaders.SET_COOKIE);
        String xsrfCookie = setCookies != null ? setCookies.stream()
                .filter(c -> c.startsWith("XSRF-TOKEN="))
                .findFirst().orElse(null) : null;

        // 2. Attempt login with wrong password
        HttpHeaders failHeaders = new HttpHeaders();
        failHeaders.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        if (csrf.token() != null && !csrf.token().isEmpty()) {
            failHeaders.set(csrf.headerName(), csrf.token());
        }
        if (xsrfCookie != null) {
            failHeaders.add(HttpHeaders.COOKIE, xsrfCookie);
        }

        MultiValueMap<String, String> wrongBody = new LinkedMultiValueMap<>();
        wrongBody.add("email", "owner@example.com");
        wrongBody.add("password", "WrongPassword!");

        ResponseEntity<Void> failResp = restTemplate.postForEntity(
                "/api/v1/auth/login",
                new HttpEntity<>(wrongBody, failHeaders),
                Void.class
        );
        assertThat(failResp.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);

        // 3. Login with correct password
        MultiValueMap<String, String> correctBody = new LinkedMultiValueMap<>();
        correctBody.add("email", "owner@example.com");
        correctBody.add("password", "CorrectPassword123!");

        ResponseEntity<Void> loginResp = restTemplate.postForEntity(
                "/api/v1/auth/login",
                new HttpEntity<>(correctBody, failHeaders),
                Void.class
        );
        assertThat(loginResp.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);

        // Extract session cookie (JSESSIONID)
        List<String> loginCookies = loginResp.getHeaders().get(HttpHeaders.SET_COOKIE);
        assertThat(loginCookies).isNotEmpty();
        String jsessionId = loginCookies.stream()
                .filter(c -> c.startsWith("JSESSIONID="))
                .findFirst()
                .orElseThrow();

        // 4. Query /api/v1/auth/session with session cookie
        HttpHeaders authHeaders = new HttpHeaders();
        authHeaders.add(HttpHeaders.COOKIE, jsessionId);

        ResponseEntity<SessionResponse> sessionResp = restTemplate.exchange(
                "/api/v1/auth/session",
                HttpMethod.GET,
                new HttpEntity<>(authHeaders),
                SessionResponse.class
        );
        assertThat(sessionResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(sessionResp.getBody())
                .isNotNull()
                .extracting(SessionResponse::authenticated, SessionResponse::email)
                .containsExactly(true, "owner@example.com");

        // 5. Logout
        HttpHeaders logoutHeaders = new HttpHeaders();
        logoutHeaders.add(HttpHeaders.COOKIE, jsessionId);
        if (csrf.token() != null && !csrf.token().isEmpty()) {
            logoutHeaders.set(csrf.headerName(), csrf.token());
        }
        if (xsrfCookie != null) {
            logoutHeaders.add(HttpHeaders.COOKIE, xsrfCookie);
        }

        ResponseEntity<Void> logoutResp = restTemplate.postForEntity(
                "/api/v1/auth/logout",
                new HttpEntity<>(logoutHeaders),
                Void.class
        );
        assertThat(logoutResp.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);

        // 6. Verify session is now invalid
        ResponseEntity<String> postLogoutResp = restTemplate.exchange(
                "/api/v1/auth/session",
                HttpMethod.GET,
                new HttpEntity<>(authHeaders),
                String.class
        );
        assertThat(postLogoutResp.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }
}
