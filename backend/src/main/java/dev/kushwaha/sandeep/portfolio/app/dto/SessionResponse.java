package dev.kushwaha.sandeep.portfolio.app.dto;

import java.util.List;

public record SessionResponse(boolean authenticated, String email, List<String> roles) {
}
