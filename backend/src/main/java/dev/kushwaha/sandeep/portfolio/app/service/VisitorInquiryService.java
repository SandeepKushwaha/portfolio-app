package dev.kushwaha.sandeep.portfolio.app.service;

import dev.kushwaha.sandeep.portfolio.app.dto.AdminAnalyticsSummaryDto;
import dev.kushwaha.sandeep.portfolio.app.dto.VisitorInquiryDto;
import dev.kushwaha.sandeep.portfolio.app.dto.VisitorInquiryInput;

import java.util.UUID;

public interface VisitorInquiryService {

    SubmitResult submitInquiry(VisitorInquiryInput input, String clientIp);

    VisitorInquiryDto.PageResult listInquiries(int page, int size, String status);

    VisitorInquiryDto updateInquiryStatus(UUID id, String status);

    void deleteInquiry(UUID id);

    AdminAnalyticsSummaryDto getAnalyticsSummary();

    record SubmitResult(VisitorInquiryDto inquiry, boolean honeypotTriggered) {}
}
