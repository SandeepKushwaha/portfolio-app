package dev.kushwaha.sandeep.portfolio.app.controller;

import dev.kushwaha.sandeep.portfolio.app.dto.VisitorInquiryDto;
import dev.kushwaha.sandeep.portfolio.app.dto.VisitorInquiryInput;
import dev.kushwaha.sandeep.portfolio.app.service.VisitorInquiryService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public/inquiries")
public class PublicInquiryController {

    private final VisitorInquiryService visitorInquiryService;

    public PublicInquiryController(VisitorInquiryService visitorInquiryService) {
        this.visitorInquiryService = visitorInquiryService;
    }

    @PostMapping
    public ResponseEntity<VisitorInquiryDto> submitInquiry(
            @Valid @RequestBody VisitorInquiryInput input,
            HttpServletRequest request) {
        String clientIp = resolveClientIp(request);
        VisitorInquiryService.SubmitResult result = visitorInquiryService.submitInquiry(input, clientIp);
        HttpStatus status = result.honeypotTriggered() ? HttpStatus.ACCEPTED : HttpStatus.CREATED;
        return ResponseEntity.status(status).body(result.inquiry());
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
