package dev.kushwaha.sandeep.portfolio.app.controller;

import dev.kushwaha.sandeep.portfolio.app.dto.SessionResponse;
import dev.kushwaha.sandeep.portfolio.app.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;
    private final HttpSessionSecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public record LoginPayload(String email, String username, String password) {
        public String resolveEmail() {
            if (email != null && !email.isBlank()) {
                return email.trim().toLowerCase();
            }
            if (username != null && !username.isBlank()) {
                return username.trim().toLowerCase();
            }
            return null;
        }
    }

    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public ResponseEntity<Void> loginForm(
            @RequestParam(name = "email", required = false) String formEmail,
            @RequestParam(name = "username", required = false) String formUsername,
            @RequestParam(name = "password", required = false) String formPassword,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        String email = formEmail != null && !formEmail.isBlank() ? formEmail : formUsername;
        return executeLogin(email, formPassword, request, response);
    }

    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Void> loginJson(
            @RequestBody LoginPayload payload,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        return executeLogin(payload.resolveEmail(), payload.password(), request, response);
    }

    private ResponseEntity<Void> executeLogin(
            String email,
            String password,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        log.info("Processing login attempt for email: [{}]", email != null ? email.trim().toLowerCase() : "null");

        if (email == null || password == null || !authService.authenticate(email, password)) {
            log.warn("Login failed for email: [{}] - invalid credentials or unprovisioned owner", email);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Authentication succeeded: create SecurityContext with ROLE_OWNER authority
        List<SimpleGrantedAuthority> authorities = List.of(new SimpleGrantedAuthority("ROLE_OWNER"));
        Authentication auth = new UsernamePasswordAuthenticationToken(email.trim().toLowerCase(), null, authorities);

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);

        // Protect against session fixation by rotating session ID
        HttpSession session = request.getSession(false);
        if (session != null) {
            request.changeSessionId();
        } else {
            session = request.getSession(true);
        }

        securityContextRepository.saveContext(context, request, response);
        log.info("Owner [{}] authenticated successfully. Session ID rotated.", email.trim().toLowerCase());

        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/bootstrap", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public ResponseEntity<Void> bootstrapForm(
            @RequestParam(name = "email", required = false) String formEmail,
            @RequestParam(name = "username", required = false) String formUsername,
            @RequestParam(name = "password", required = false) String formPassword
    ) {
        String email = formEmail != null && !formEmail.isBlank() ? formEmail : formUsername;
        return executeBootstrap(email, formPassword);
    }

    @PostMapping(value = "/bootstrap", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Void> bootstrapJson(
            @RequestBody LoginPayload payload
    ) {
        return executeBootstrap(payload.resolveEmail(), payload.password());
    }

    private ResponseEntity<Void> executeBootstrap(String email, String password) {
        if (email == null || password == null || password.length() < 8) {
            return ResponseEntity.badRequest().build();
        }

        boolean success = authService.bootstrapOwner(email, password);
        if (!success) {
            log.warn("Bootstrap rejected: Owner account already provisioned.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        log.info("One-time bootstrap succeeded for owner [{}]", email.trim().toLowerCase());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/session")
    public ResponseEntity<SessionResponse> getSession(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        boolean isOwner = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_OWNER"));

        if (!isOwner) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(new SessionResponse(true, authentication.getName(), List.of("OWNER")));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.noContent().build();
    }
}
