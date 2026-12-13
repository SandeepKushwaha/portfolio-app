package dev.kushwaha.sandeep.portfolio.app.dto;

import java.util.List;

public record AdminAnalyticsSummaryDto(
        long totalViews,
        long totalPublishedArticles,
        long totalPublishedProjects,
        long unreadInquiries,
        long totalInquiries,
        List<TopContentItem> topContent
) {
    public record TopContentItem(
            String contentType,
            String slug,
            String title,
            long viewCount
    ) {}
}
