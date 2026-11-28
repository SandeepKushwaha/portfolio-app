package dev.kushwaha.sandeep.portfolio.app.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;
import dev.kushwaha.sandeep.portfolio.app.entity.OwnerAccount;

@Repository
public interface OwnerAccountRepository extends JpaRepository<OwnerAccount, UUID> {

    Optional<OwnerAccount> findByEmail(String email);

    boolean existsByEmail(String email);
}
