package dev.kushwaha.sandeep.portfolio.app.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VisitorInquiryInput(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 200) String subject,
        @NotBlank @Size(max = 64) String inquiryCategory,
        @Size(max = 64) String projectBudget,
        @Size(max = 64) String timeline,
        @NotBlank @Size(max = 5000) String message,
        @Size(max = 255) String websiteUrl
) {}
