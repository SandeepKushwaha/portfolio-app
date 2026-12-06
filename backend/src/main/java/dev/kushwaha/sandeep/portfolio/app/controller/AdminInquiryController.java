package dev.kushwaha.sandeep.portfolio.app.controller;

import dev.kushwaha.sandeep.portfolio.app.dto.InquiryStatusUpdateInput;
import dev.kushwaha.sandeep.portfolio.app.dto.VisitorInquiryDto;
import dev.kushwaha.sandeep.portfolio.app.service.VisitorInquiryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/inquiries")
public class AdminInquiryController {

    private final VisitorInquiryService visitorInquiryService;

    public AdminInquiryController(VisitorInquiryService visitorInquiryService) {
        this.visitorInquiryService = visitorInquiryService;
    }

    @GetMapping
    public VisitorInquiryDto.PageResult listInquiries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        return visitorInquiryService.listInquiries(page, size, status);
    }

    @PutMapping("/{id}/status")
    public VisitorInquiryDto updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody InquiryStatusUpdateInput input) {
        return visitorInquiryService.updateInquiryStatus(id, input.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInquiry(@PathVariable UUID id) {
        visitorInquiryService.deleteInquiry(id);
        return ResponseEntity.noContent().build();
    }
}
