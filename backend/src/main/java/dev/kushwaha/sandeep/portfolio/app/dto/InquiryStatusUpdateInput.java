package dev.kushwaha.sandeep.portfolio.app.dto;

import jakarta.validation.constraints.NotBlank;

public record InquiryStatusUpdateInput(
        @NotBlank String status
) {}
