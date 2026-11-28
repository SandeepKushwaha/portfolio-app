package dev.kushwaha.sandeep.portfolio.app.dto;

public record CsrfResponse(String headerName, String parameterName, String token) {
}
