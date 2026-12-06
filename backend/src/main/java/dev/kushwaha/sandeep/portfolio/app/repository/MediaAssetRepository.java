package dev.kushwaha.sandeep.portfolio.app.repository;

import dev.kushwaha.sandeep.portfolio.app.entity.MediaAssetEntity;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MediaAssetRepository extends JpaRepository<MediaAssetEntity, UUID> {}
