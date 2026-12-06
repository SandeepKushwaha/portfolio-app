package dev.kushwaha.sandeep.portfolio.app;

import dev.kushwaha.sandeep.portfolio.app.controller.MediaController;
import dev.kushwaha.sandeep.portfolio.app.entity.MediaAssetEntity;
import dev.kushwaha.sandeep.portfolio.app.exception.GlobalExceptionHandler;
import dev.kushwaha.sandeep.portfolio.app.repository.MediaAssetRepository;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class MediaControllerTest {
    @TempDir
    Path tempDir;

    private MediaAssetRepository repository;
    private MediaController controller;

    @BeforeEach
    void setUp() {
        repository = mock(MediaAssetRepository.class);
        when(repository.save(any(MediaAssetEntity.class))).thenAnswer(invocation -> invocation.getArgument(0));
        controller = new MediaController(repository, tempDir.toString());
    }

    @Test
    void uploadNormalizesPngToOpaqueStoredAsset() throws Exception {
        ByteArrayOutputStream png = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB), "png", png);
        MockMultipartFile upload = new MockMultipartFile("file", "../../avatar.png", "image/png", png.toByteArray());

        var response = controller.upload(upload, new UsernamePasswordAuthenticationToken(
                "owner@example.test", "", AuthorityUtils.createAuthorityList("ROLE_OWNER")));

        assertThat(response.getStatusCode().value()).isEqualTo(201);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().contentType()).isEqualTo("image/png");
        assertThat(Files.list(tempDir).toList()).hasSize(1);
        assertThat(Files.list(tempDir).findFirst().orElseThrow().getFileName().toString())
                .matches("[0-9a-f-]{36}\\.png");
    }

    @Test
    void uploadRejectsNonImageBytesEvenWhenClientClaimsPng() {
        MockMultipartFile upload = new MockMultipartFile("file", "x.png", "image/png", "<script>".getBytes());
        assertThatThrownBy(() -> controller.upload(upload, null))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("valid PNG or JPEG");
    }

    @Test
    void publicRetrievalUsesSafeHeadersAndStoredMimeType() throws Exception {
        ByteArrayOutputStream png = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(1, 1, BufferedImage.TYPE_INT_RGB), "png", png);
        var id = java.util.UUID.randomUUID();
        Files.write(tempDir.resolve(id + ".png"), png.toByteArray());
        when(repository.findById(id)).thenReturn(Optional.of(
                new MediaAssetEntity(id, id + ".png", "image/png", png.size(), "owner")));

        var response = controller.get(id);

        assertThat(response.getHeaders().getFirst("X-Content-Type-Options")).isEqualTo("nosniff");
        assertThat(response.getHeaders().getContentType().toString()).isEqualTo("image/png");
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getByteArray()).containsExactly(png.toByteArray());
    }

    @Test
    void oversizedMultipartRequestMapsToPayloadTooLarge() {
        var response = new GlobalExceptionHandler().handleUploadTooLarge(
                new MaxUploadSizeExceededException(5L * 1024 * 1024), null);

        assertThat(response.getStatusCode().value()).isEqualTo(413);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getDetail()).isEqualTo("Uploaded file exceeds the 5 MB limit.");
        assertThat(response.getBody().getProperties()).containsEntry("code", "PAYLOAD_TOO_LARGE");
    }
}
