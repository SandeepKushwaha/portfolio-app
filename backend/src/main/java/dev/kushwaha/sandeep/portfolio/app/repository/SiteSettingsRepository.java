package dev.kushwaha.sandeep.portfolio.app.repository;

import dev.kushwaha.sandeep.portfolio.app.entity.SiteSettingsEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SiteSettingsRepository extends JpaRepository<SiteSettingsEntity, String> {
}
