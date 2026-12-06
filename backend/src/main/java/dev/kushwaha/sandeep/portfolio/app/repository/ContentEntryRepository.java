package dev.kushwaha.sandeep.portfolio.app.repository;

import dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry;
import dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContentEntryRepository extends JpaRepository<ContentEntry, UUID> {

    Optional<ContentEntry> findByContentTypeAndSlug(String contentType, String slug);

    Page<ContentEntry> findByContentTypeAndStatus(String contentType, Status status, Pageable pageable);

    Page<ContentEntry> findByContentType(String contentType, Pageable pageable);

    boolean existsByContentTypeAndSlug(String contentType, String slug);

    boolean existsByContentTypeAndSlugAndIdNot(String contentType, String slug, UUID id);

    Optional<ContentEntry> findByContentTypeAndSlugAndStatus(String contentType, String slug, Status status);

    @Query(
        value = "SELECT * FROM content_entry WHERE content_type = 'ARTICLE' AND status = 'PUBLISHED' " +
                "AND LOWER(payload->>'category') = LOWER(:category) " +
                "ORDER BY sort_order ASC, published_at DESC NULLS LAST, id ASC",
        countQuery = "SELECT COUNT(*) FROM content_entry WHERE content_type = 'ARTICLE' AND status = 'PUBLISHED' " +
                     "AND LOWER(payload->>'category') = LOWER(:category)",
        nativeQuery = true
    )
    Page<ContentEntry> findPublishedArticlesByCategory(@Param("category") String category, Pageable pageable);

    @Modifying
    @Query("UPDATE ContentEntry c SET c.viewCount = c.viewCount + 1 WHERE c.contentType = :contentType AND c.slug = :slug AND c.status = dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry.Status.PUBLISHED")
    int incrementPublishedViewCount(@Param("contentType") String contentType, @Param("slug") String slug);
}
