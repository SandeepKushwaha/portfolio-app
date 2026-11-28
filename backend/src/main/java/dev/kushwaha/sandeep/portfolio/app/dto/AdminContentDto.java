package dev.kushwaha.sandeep.portfolio.app.dto;

import dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record AdminContentDto(
        UUID id,
        String slug,
        String title,
        String summary,
        ContentEntry.Status status,
        String bodyMarkdown,
        String category,
        List<String> tags,
        String coverImageUrl,
        Integer sortOrder,
        Map<String, Object> metadata,
        Instant publishedAt,
        Instant createdAt,
        Instant updatedAt) {

    public record PageResult(
            List<AdminContentDto> items,
            PublicContentDto.PageMetadata page
    ) {}
}
