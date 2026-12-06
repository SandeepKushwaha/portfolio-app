package dev.kushwaha.sandeep.portfolio.app.service.impl;

import dev.kushwaha.sandeep.portfolio.app.dto.AdminAnalyticsSummaryDto;
import dev.kushwaha.sandeep.portfolio.app.dto.VisitorInquiryDto;
import dev.kushwaha.sandeep.portfolio.app.dto.VisitorInquiryInput;
import dev.kushwaha.sandeep.portfolio.app.entity.ContentEntry;
import dev.kushwaha.sandeep.portfolio.app.entity.VisitorInquiryEntity;
import dev.kushwaha.sandeep.portfolio.app.entity.VisitorInquiryEntity.Status;
import dev.kushwaha.sandeep.portfolio.app.exception.ResourceNotFoundException;
import dev.kushwaha.sandeep.portfolio.app.repository.ContentEntryRepository;
import dev.kushwaha.sandeep.portfolio.app.repository.VisitorInquiryRepository;
import dev.kushwaha.sandeep.portfolio.app.service.VisitorInquiryService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayDeque;
import java.util.Comparator;
import java.util.Deque;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class VisitorInquiryServiceImpl implements VisitorInquiryService {

    private static final int MAX_INQUIRIES_PER_WINDOW = 3;
    private static final Duration RATE_LIMIT_WINDOW = Duration.ofMinutes(10);
    private static final int MAX_TRACKED_IPS = 10_000;

    private final VisitorInquiryRepository inquiryRepository;
    private final ContentEntryRepository contentEntryRepository;
    private final Map<String, Deque<Instant>> rateLimitBuckets = new ConcurrentHashMap<>();

    public VisitorInquiryServiceImpl(
            VisitorInquiryRepository inquiryRepository,
            ContentEntryRepository contentEntryRepository) {
        this.inquiryRepository = inquiryRepository;
        this.contentEntryRepository = contentEntryRepository;
    }

    @Override
    @Transactional
    public SubmitResult submitInquiry(VisitorInquiryInput input, String clientIp) {
        if (input.websiteUrl() != null && !input.websiteUrl().isBlank()) {
            Instant now = Instant.now();
            VisitorInquiryDto dummy = new VisitorInquiryDto(
                    UUID.randomUUID(),
                    input.name().trim(),
                    input.email().trim(),
                    input.subject().trim(),
                    input.inquiryCategory().trim(),
                    trimToNull(input.projectBudget()),
                    trimToNull(input.timeline()),
                    input.message().trim(),
                    Status.NEW.name(),
                    now,
                    now
            );
            return new SubmitResult(dummy, true);
        }

        String ipHash = hashClientIp(clientIp);
        enforceRateLimit(ipHash);

        VisitorInquiryEntity entity = new VisitorInquiryEntity();
        entity.setName(input.name().trim());
        entity.setEmail(input.email().trim());
        entity.setSubject(input.subject().trim());
        entity.setInquiryCategory(input.inquiryCategory().trim());
        entity.setProjectBudget(trimToNull(input.projectBudget()));
        entity.setTimeline(trimToNull(input.timeline()));
        entity.setMessage(input.message().trim());
        entity.setStatus(Status.NEW);
        entity.setIpHash(ipHash);

        VisitorInquiryEntity saved = inquiryRepository.save(entity);
        return new SubmitResult(toDto(saved), false);
    }

    @Override
    @Transactional(readOnly = true)
    public VisitorInquiryDto.PageResult listInquiries(int page, int size, String status) {
        int clampedSize = Math.max(1, Math.min(size, 100));
        int clampedPage = Math.max(0, page);
        Pageable pageable = PageRequest.of(clampedPage, clampedSize, Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<VisitorInquiryEntity> result;
        if (status != null && !status.isBlank()) {
            Status parsedStatus = parseStatus(status);
            result = inquiryRepository.findByStatus(parsedStatus, pageable);
        } else {
            result = inquiryRepository.findAll(pageable);
        }

        List<VisitorInquiryDto> items = result.getContent().stream()
                .map(this::toDto)
                .toList();

        return new VisitorInquiryDto.PageResult(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
    }

    @Override
    @Transactional
    public VisitorInquiryDto updateInquiryStatus(UUID id, String status) {
        VisitorInquiryEntity entity = inquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry not found: " + id));
        entity.setStatus(parseStatus(status));
        return toDto(inquiryRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteInquiry(UUID id) {
        if (!inquiryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Inquiry not found: " + id);
        }
        inquiryRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminAnalyticsSummaryDto getAnalyticsSummary() {
        List<ContentEntry> allEntries = contentEntryRepository.findAll();

        long totalViews = allEntries.stream()
                .mapToLong(ContentEntry::getViewCount)
                .sum();

        long totalPublishedArticles = allEntries.stream()
                .filter(e -> "ARTICLE".equals(e.getContentType()) && e.getStatus() == ContentEntry.Status.PUBLISHED)
                .count();

        long totalPublishedProjects = allEntries.stream()
                .filter(e -> "PROJECT".equals(e.getContentType()) && e.getStatus() == ContentEntry.Status.PUBLISHED)
                .count();

        List<AdminAnalyticsSummaryDto.TopContentItem> topContent = allEntries.stream()
                .filter(e -> e.getStatus() == ContentEntry.Status.PUBLISHED)
                .filter(e -> "ARTICLE".equals(e.getContentType()) || "PROJECT".equals(e.getContentType()))
                .sorted(Comparator.comparingLong(ContentEntry::getViewCount).reversed())
                .limit(10)
                .map(e -> new AdminAnalyticsSummaryDto.TopContentItem(
                        e.getContentType(),
                        e.getSlug(),
                        e.getTitle(),
                        e.getViewCount()
                ))
                .toList();

        long unreadInquiries = inquiryRepository.countByStatus(Status.NEW);
        long totalInquiries = inquiryRepository.count();

        return new AdminAnalyticsSummaryDto(
                totalViews,
                totalPublishedArticles,
                totalPublishedProjects,
                unreadInquiries,
                totalInquiries,
                topContent
        );
    }

    private void enforceRateLimit(String ipHash) {
        Instant now = Instant.now();
        Instant cutoff = now.minus(RATE_LIMIT_WINDOW);

        if (rateLimitBuckets.size() > MAX_TRACKED_IPS) {
            rateLimitBuckets.entrySet().removeIf(entry -> {
                Deque<Instant> q = entry.getValue();
                synchronized (q) {
                    while (!q.isEmpty() && q.peekFirst().isBefore(cutoff)) {
                        q.pollFirst();
                    }
                    return q.isEmpty();
                }
            });
        }

        Deque<Instant> timestamps = rateLimitBuckets.computeIfAbsent(ipHash, ignored -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= MAX_INQUIRIES_PER_WINDOW) {
                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Too many inquiries submitted. Please try again later."
                );
            }
            timestamps.addLast(now);
        }
    }

    private String hashClientIp(String clientIp) {
        String normalizedIp = (clientIp == null || clientIp.isBlank()) ? "unknown" : clientIp.trim();
        String dailySalt = LocalDate.now(ZoneOffset.UTC).toString();
        String payload = dailySalt + ":" + normalizedIp;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(payload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", ex);
        }
    }

    private Status parseStatus(String raw) {
        try {
            return Status.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid inquiry status: " + raw);
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private VisitorInquiryDto toDto(VisitorInquiryEntity entity) {
        return new VisitorInquiryDto(
                entity.getId(),
                entity.getName(),
                entity.getEmail(),
                entity.getSubject(),
                entity.getInquiryCategory(),
                entity.getProjectBudget(),
                entity.getTimeline(),
                entity.getMessage(),
                entity.getStatus().name(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
