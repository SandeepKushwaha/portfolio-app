package dev.kushwaha.sandeep.portfolio.app.controller;

import dev.kushwaha.sandeep.portfolio.app.dto.SiteSettingsDto;
import dev.kushwaha.sandeep.portfolio.app.dto.SiteSettingsInput;
import dev.kushwaha.sandeep.portfolio.app.service.SiteSettingsService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminSettingsController {

    private final SiteSettingsService siteSettingsService;

    public AdminSettingsController(SiteSettingsService siteSettingsService) {
        this.siteSettingsService = siteSettingsService;
    }

    @GetMapping({ "/settings", "/contact" })
    public SiteSettingsDto getSettings() {
        return siteSettingsService.getAdminSettings();
    }

    @PutMapping({ "/settings", "/contact" })
    public SiteSettingsDto updateSettings(
            @Valid @RequestBody SiteSettingsInput input,
            Authentication authentication
    ) {
        String actor = authentication != null ? authentication.getName() : "owner";
        return siteSettingsService.updateSettings(input, actor);
    }
}
