package dev.kushwaha.sandeep.portfolio.app.dto;

import java.time.Instant;
import java.util.List;

public class PublicContentDto {

    public record PageMetadata(
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {}

    public record LinkDto(
            String label,
            String url
    ) {}

    public record ProfileDto(
            String displayName,
            String headline,
            String summary,
            String location,
            String avatarUrl,
            List<LinkDto> socialLinks
    ) {}

    public record ContactDto(
            String email,
            String location,
            String availability,
            List<LinkDto> links
    ) {}

    public record ContentSummaryDto(
            String slug,
            String title,
            String summary,
            String coverImageUrl,
            Instant publishedAt
    ) {}

    public record JourneyDto(
            String slug,
            String title,
            String summary,
            String coverImageUrl,
            Instant publishedAt,
            String organization,
            String role,
            String startDate,
            String endDate
    ) {}

    public record ProjectDto(
            String slug,
            String title,
            String summary,
            String coverImageUrl,
            Instant publishedAt,
            List<String> technologies,
            List<LinkDto> links
    ) {}

    public record ArticleDto(
            String slug,
            String title,
            String summary,
            String coverImageUrl,
            Instant publishedAt,
            String bodyMarkdown,
            String category,
            List<String> tags
    ) {}

    public record PageResult<T>(
            List<T> items,
            PageMetadata page
    ) {}
}
