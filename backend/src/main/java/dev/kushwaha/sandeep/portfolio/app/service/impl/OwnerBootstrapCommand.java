package dev.kushwaha.sandeep.portfolio.app.service.impl;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.Arrays;
import java.util.regex.Pattern;
import dev.kushwaha.sandeep.portfolio.app.entity.OwnerAccount;
import dev.kushwaha.sandeep.portfolio.app.repository.OwnerAccountRepository;

/**
 * Command-line bootstrap tool that allows the operator to initialize the single owner account.
 * Rejects execution if an owner account already exists.
 */
@Component
public class OwnerBootstrapCommand implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(OwnerBootstrapCommand.class);
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9+_.-]+@(.+)$");

    private final OwnerAccountRepository ownerAccountRepository;
    private final PasswordEncoder passwordEncoder;

    public OwnerBootstrapCommand(OwnerAccountRepository ownerAccountRepository, PasswordEncoder passwordEncoder) {
        this.ownerAccountRepository = ownerAccountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // 1. Check for automated environment variable bootstrap (for containerized and local stacks)
        String envEmail = System.getenv("OWNER_BOOTSTRAP_EMAIL");
        String envPassword = System.getenv("OWNER_BOOTSTRAP_PASSWORD");
        if (envEmail != null && envPassword != null && !envEmail.isBlank() && !envPassword.isBlank()) {
            if (ownerAccountRepository.count() == 0) {
                bootstrapOwner(envEmail.trim().toLowerCase(), envPassword);
                log.info("Owner account [{}] automatically bootstrapped from environment configuration.", envEmail.trim().toLowerCase());
            }
            return;
        }

        if (args == null || args.length == 0 || !Arrays.asList(args).contains("--bootstrap-owner")) {
            return;
        }

        log.info("Starting Owner Bootstrap procedure...");

        if (ownerAccountRepository.count() > 0) {
            log.error("Bootstrap refused: An owner account already exists. To prevent hijacking, bootstrap cannot replace credentials.");
            return;
        }

        String email = null;
        char[] password = null;

        if (System.console() == null) {
            log.error("Bootstrap requires an interactive console so the password can be entered without echo.");
            return;
        }
        System.out.print("Enter owner email: ");
        email = System.console().readLine().trim();
        System.out.print("Enter owner password (hidden): ");
        password = System.console().readPassword();

        if (email == null || !EMAIL_PATTERN.matcher(email).matches()) {
            log.error("Invalid email address format. Bootstrap aborted.");
            return;
        }

        if (password == null || password.length < 8) {
            log.error("Password must be at least 8 characters long. Bootstrap aborted.");
            return;
        }

        bootstrapOwner(email, new String(password));
        log.info("Owner account [{}] bootstrapped successfully.", email);
    }

    public boolean bootstrapOwner(String email, String rawPassword) {
        if (ownerAccountRepository.count() > 0) {
            log.warn("Bootstrap refused: Owner account already exists.");
            return false;
        }

        String encodedPassword = passwordEncoder.encode(rawPassword);
        OwnerAccount owner = new OwnerAccount(email, encodedPassword);
        ownerAccountRepository.save(owner);
        return true;
    }
}
