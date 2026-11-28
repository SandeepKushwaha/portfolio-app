package dev.kushwaha.sandeep.portfolio.app.repository;

import dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContentEntryRepository extends JpaRepository<ContentEntry, UUID> {

    Optional<ContentEntry> findByContentTypeAndSlug(String contentType, String slug);

    Page<ContentEntry> findByContentTypeAndStatus(String contentType, String status, Pageable pageable);

    Page<ContentEntry> findByContentType(String contentType, Pageable pageable);

    boolean existsByContentTypeAndSlug(String contentType, String slug);
}
