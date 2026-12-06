package dev.kushwaha.sandeep.portfolio.app.controller;

import dev.kushwaha.sandeep.portfolio.app.dto.PublicContentDto.*;
import dev.kushwaha.sandeep.portfolio.app.dto.SiteSettingsDto;
import dev.kushwaha.sandeep.portfolio.app.service.ContentService;
import dev.kushwaha.sandeep.portfolio.app.service.SiteSettingsService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public")
public class PublicContentController {

    private final ContentService contentService;
    private final SiteSettingsService siteSettingsService;

    public PublicContentController(
            ContentService contentService,
            SiteSettingsService siteSettingsService) {
        this.contentService = contentService;
        this.siteSettingsService = siteSettingsService;
    }

    @GetMapping("/settings")
    public SiteSettingsDto getSettings() {
        return siteSettingsService.getPublicSettings();
    }

    @GetMapping("/profile")
    public ProfileDto getProfile() {
        return contentService.getPublicProfile();
    }

    @GetMapping("/contact")
    public ContactDto getContact() {
        return contentService.getPublicContact();
    }

    @GetMapping("/journey")
    public PageResult<JourneyDto> listJourney(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return contentService.listPublicJourney(page, Math.min(size, 100));
    }

    @GetMapping("/projects")
    public PageResult<ProjectDto> listProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return contentService.listPublicProjects(page, Math.min(size, 100));
    }

    @GetMapping("/articles")
    public PageResult<ContentSummaryDto> listArticles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String category) {
        return contentService.listPublicArticles(page, Math.min(size, 100), category);
    }

    @GetMapping("/articles/{slug}")
    public ArticleDto getArticle(@PathVariable String slug) {
        return contentService.getPublicArticle(slug);
    }

    @GetMapping("/pages/{slug}")
    public ArticleDto getPage(@PathVariable String slug) {
        return contentService.getPublicPage(slug);
    }
}
