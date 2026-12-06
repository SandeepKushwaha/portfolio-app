package dev.kushwaha.sandeep.portfolio.app.controller;

import dev.kushwaha.sandeep.portfolio.app.entity.MediaAssetEntity;
import dev.kushwaha.sandeep.portfolio.app.repository.MediaAssetRepository;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import java.util.Iterator;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/v1")
public class MediaController {
    private static final long MAX_BYTES = 5L * 1024 * 1024;
    private final MediaAssetRepository repository;
    private final Path storageDirectory;

    public MediaController(MediaAssetRepository repository,
            @Value("${app.media.storage-path:/var/lib/portfolio/media}") String storagePath) {
        this.repository = repository;
        this.storageDirectory = Path.of(storagePath).toAbsolutePath().normalize();
    }

    @PostMapping(path = "/admin/media/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadResponse> upload(@RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {
        if (file.isEmpty() || file.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image must be between 1 byte and 5 MB.");
        }
        byte[] source = file.getBytes();
        boolean jpegSignature = source.length >= 3 && (source[0] & 0xff) == 0xff
                && (source[1] & 0xff) == 0xd8 && (source[2] & 0xff) == 0xff;
        boolean pngSignature = source.length >= 8 && (source[0] & 0xff) == 0x89
                && source[1] == 0x50 && source[2] == 0x4e && source[3] == 0x47
                && source[4] == 0x0d && source[5] == 0x0a && source[6] == 0x1a && source[7] == 0x0a;
        if (!jpegSignature && !pngSignature) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload must be a valid PNG or JPEG image.");
        }
        BufferedImage image;
        try (ImageInputStream imageInput = ImageIO.createImageInputStream(new ByteArrayInputStream(source))) {
            if (imageInput == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload must be a valid PNG or JPEG image.");
            }
            Iterator<ImageReader> readers = ImageIO.getImageReaders(imageInput);
            if (!readers.hasNext()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload must be a valid PNG or JPEG image.");
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(imageInput, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width < 1 || height < 1 || width > 12000 || height > 12000
                        || (long) width * height > 40_000_000L) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image dimensions exceed the supported limit.");
                }
                image = reader.read(0);
            } finally {
                reader.dispose();
            }
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload must be a valid PNG or JPEG image.");
        }
        if (image == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload must be a valid PNG or JPEG image.");
        }
        String format = jpegSignature ? "jpeg" : "png";
        String contentType = format.equals("jpeg") ? "image/jpeg" : "image/png";
        ByteArrayOutputStream normalized = new ByteArrayOutputStream();
        if (!ImageIO.write(image, format, normalized) || normalized.size() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image could not be safely normalized.");
        }

        UUID id = UUID.randomUUID();
        String key = id + "." + format;
        Files.createDirectories(storageDirectory);
        Path target = storageDirectory.resolve(key).normalize();
        if (!target.getParent().equals(storageDirectory)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid media path.");
        }
        byte[] bytes = normalized.toByteArray();
        Files.write(target, bytes);
        try {
            repository.save(new MediaAssetEntity(id, key, contentType, bytes.length,
                    authentication == null ? "owner" : authentication.getName()));
        } catch (RuntimeException ex) {
            Files.deleteIfExists(target);
            throw ex;
        }
        String url = "/api/v1/public/media/" + id;
        return ResponseEntity.created(java.net.URI.create(url))
                .body(new UploadResponse(id, url, contentType, bytes.length));
    }

    @GetMapping("/public/media/{id}")
    public ResponseEntity<ByteArrayResource> get(@PathVariable UUID id) throws IOException {
        MediaAssetEntity asset = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Media not found."));
        Path file = storageDirectory.resolve(asset.getStorageKey()).normalize();
        if (!file.getParent().equals(storageDirectory) || !Files.isRegularFile(file)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Media not found.");
        }
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(asset.getContentType()))
                .contentLength(asset.getSizeBytes())
                .cacheControl(CacheControl.maxAge(java.time.Duration.ofDays(365)).cachePublic().immutable())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(new ByteArrayResource(Files.readAllBytes(file)));
    }

    public record UploadResponse(UUID id, String url, String contentType, long sizeBytes) {}
}
