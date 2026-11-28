package dev.kushwaha.sandeep.portfolio.app.controller;

import dev.kushwaha.sandeep.portfolio.app.dto.AdminContentDto;
import dev.kushwaha.sandeep.portfolio.app.dto.ContentInput;
import dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry;
import dev.kushwaha.sandeep.portfolio.app.entity.ContentType;
import dev.kushwaha.sandeep.portfolio.app.service.ContentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/{contentType}")
public class AdminContentController {

    private final ContentService contentService;

    public AdminContentController(ContentService contentService) {
        this.contentService = contentService;
    }

    @GetMapping
    public AdminContentDto.PageResult list(
            @PathVariable String contentType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) ContentEntry.Status status) {
        ContentType type = ContentType.fromPath(contentType);
        Pageable pageable = PageRequest.of(page, Math.min(size, 100), Sort.by(Sort.Direction.DESC, "updatedAt"));
        return contentService.toAdminPageResult(contentService.listAdmin(type, status, pageable));
    }

    @PostMapping
    public ResponseEntity<AdminContentDto> createDraft(
            @PathVariable String contentType,
            @Valid @RequestBody ContentInput input,
            Principal principal) {
        ContentType type = ContentType.fromPath(contentType);
        String actor = principal != null ? principal.getName() : "owner";
        ContentEntry created = contentService.createDraft(type, input, actor);
        URI location = URI.create("/api/v1/admin/" + contentType + "/" + created.getId());
        return ResponseEntity.created(location).body(contentService.toAdminDto(created));
    }

    @GetMapping("/{id}")
    public AdminContentDto get(
            @PathVariable String contentType,
            @PathVariable UUID id) {
        ContentType type = ContentType.fromPath(contentType);
        return contentService.toAdminDto(contentService.getAdmin(type, id));
    }

    @PutMapping("/{id}")
    public AdminContentDto update(
            @PathVariable String contentType,
            @PathVariable UUID id,
            @Valid @RequestBody ContentInput input,
            Principal principal) {
        ContentType type = ContentType.fromPath(contentType);
        String actor = principal != null ? principal.getName() : "owner";
        return contentService.toAdminDto(contentService.updateDraft(type, id, input, actor));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> archive(
            @PathVariable String contentType,
            @PathVariable UUID id,
            Principal principal) {
        ContentType type = ContentType.fromPath(contentType);
        String actor = principal != null ? principal.getName() : "owner";
        contentService.archive(type, id, actor);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/publish")
    public AdminContentDto publish(
            @PathVariable String contentType,
            @PathVariable UUID id,
            Principal principal) {
        ContentType type = ContentType.fromPath(contentType);
        String actor = principal != null ? principal.getName() : "owner";
        return contentService.toAdminDto(contentService.publish(type, id, actor));
    }

    @PostMapping("/{id}/unpublish")
    public AdminContentDto unpublish(
            @PathVariable String contentType,
            @PathVariable UUID id,
            Principal principal) {
        ContentType type = ContentType.fromPath(contentType);
        String actor = principal != null ? principal.getName() : "owner";
        return contentService.toAdminDto(contentService.unpublish(type, id, actor));
    }
}
