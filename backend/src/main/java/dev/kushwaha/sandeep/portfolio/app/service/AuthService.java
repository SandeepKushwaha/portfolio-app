package dev.kushwaha.sandeep.portfolio.app.service;

import dev.kushwaha.sandeep.portfolio.app.entity.OwnerAccount;

import java.util.Optional;

public interface AuthService {

    boolean authenticate(String email, String rawPassword);

    Optional<OwnerAccount> findByEmail(String email);

    boolean bootstrapOwner(String email, String rawPassword);
}
