package dev.kushwaha.sandeep.portfolio.app.service.impl;

import dev.kushwaha.sandeep.portfolio.app.entity.OwnerAccount;
import dev.kushwaha.sandeep.portfolio.app.repository.OwnerAccountRepository;
import dev.kushwaha.sandeep.portfolio.app.service.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@Transactional
public class AuthServiceImpl implements AuthService {

    private final OwnerAccountRepository ownerAccountRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthServiceImpl(OwnerAccountRepository ownerAccountRepository, PasswordEncoder passwordEncoder) {
        this.ownerAccountRepository = ownerAccountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional(readOnly = true)
    public boolean authenticate(String email, String rawPassword) {
        if (email == null || rawPassword == null) {
            return false;
        }
        Optional<OwnerAccount> ownerOpt = ownerAccountRepository.findByEmail(email.trim().toLowerCase());
        return ownerOpt.isPresent() && passwordEncoder.matches(rawPassword, ownerOpt.get().getPasswordHash());
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<OwnerAccount> findByEmail(String email) {
        if (email == null) {
            return Optional.empty();
        }
        return ownerAccountRepository.findByEmail(email.trim().toLowerCase());
    }

    @Override
    public boolean bootstrapOwner(String email, String rawPassword) {
        if (ownerAccountRepository.count() > 0) {
            return false;
        }
        String encoded = passwordEncoder.encode(rawPassword);
        OwnerAccount owner = new OwnerAccount(email.trim().toLowerCase(), encoded);
        ownerAccountRepository.save(owner);
        return true;
    }
}
