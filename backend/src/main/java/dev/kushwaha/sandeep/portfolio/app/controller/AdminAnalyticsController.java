package dev.kushwaha.sandeep.portfolio.app.controller;

import dev.kushwaha.sandeep.portfolio.app.dto.AdminAnalyticsSummaryDto;
import dev.kushwaha.sandeep.portfolio.app.service.VisitorInquiryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/analytics")
public class AdminAnalyticsController {

    private final VisitorInquiryService visitorInquiryService;

    public AdminAnalyticsController(VisitorInquiryService visitorInquiryService) {
        this.visitorInquiryService = visitorInquiryService;
    }

    @GetMapping("/summary")
    public AdminAnalyticsSummaryDto getSummary() {
        return visitorInquiryService.getAnalyticsSummary();
    }
}
