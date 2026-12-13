package dev.kushwaha.sandeep.portfolio.app.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record VisitorInquiryDto(
        UUID id,
        String name,
        String email,
        String subject,
        String inquiryCategory,
        String projectBudget,
        String timeline,
        String message,
        String status,
        Instant createdAt,
        Instant updatedAt
) {
    public record PageResult(
            List<VisitorInquiryDto> items,
            int page,
            int size,
            long totalElements,
            int totalPages
    ) {}
}
