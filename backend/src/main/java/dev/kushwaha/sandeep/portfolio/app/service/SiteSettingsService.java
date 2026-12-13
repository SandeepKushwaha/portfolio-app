package dev.kushwaha.sandeep.portfolio.app.service;

import dev.kushwaha.sandeep.portfolio.app.dto.SiteSettingsDto;
import dev.kushwaha.sandeep.portfolio.app.dto.SiteSettingsInput;

public interface SiteSettingsService {
    SiteSettingsDto getPublicSettings();
    SiteSettingsDto getAdminSettings();
    SiteSettingsDto updateSettings(SiteSettingsInput input, String actorUsername);
}
