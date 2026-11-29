package dev.kushwaha.sandeep.portfolio.app.dto;

import dev.kushwaha.sandeep.portfolio.app.validation.ValidSlug;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.net.URI;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public record ContentInput(
        @NotBlank @ValidSlug String slug,
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 1000) String summary,
        @Size(max = 100000) String bodyMarkdown,
        @Size(max = 255) String category,
        @Size(max = 20) List<@Size(max = 50) String> tags,
        String coverImageUrl,
        @Min(-1000000) @Max(1000000) Integer sortOrder,
        Map<String, Object> metadata) {

    @AssertTrue(message = "coverImageUrl must be an absolute HTTP or HTTPS URL or root-relative path starting with '/'")
    public boolean isCoverImageUrlSafe() {
        if (coverImageUrl == null || coverImageUrl.isBlank()) return true;
        try {
            if (coverImageUrl.startsWith("/") && !coverImageUrl.startsWith("//") && !coverImageUrl.contains("\\")) {
                return true;
            }
            URI uri = URI.create(coverImageUrl);
            return uri.isAbsolute() && ("https".equalsIgnoreCase(uri.getScheme())
                    || "http".equalsIgnoreCase(uri.getScheme())) && uri.getHost() != null;
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    public Map<String, Object> payload() {
        Map<String, Object> values = new LinkedHashMap<>();
        if (bodyMarkdown != null) values.put("bodyMarkdown", bodyMarkdown);
        if (category != null) values.put("category", category);
        if (tags != null) values.put("tags", tags);
        if (coverImageUrl != null) values.put("coverImageUrl", coverImageUrl);
        if (metadata != null) values.put("metadata", metadata);
        return values;
    }
}
