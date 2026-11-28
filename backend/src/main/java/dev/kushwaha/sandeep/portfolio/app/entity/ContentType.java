package dev.kushwaha.sandeep.portfolio.app.entity;

import java.util.Arrays;

/** Maps stable API path segments to content_type values stored in PostgreSQL. */
public enum ContentType {
    ARTICLES("articles", "ARTICLE"),
    PROJECTS("projects", "PROJECT"),
    EXPERIENCE("experience", "EXPERIENCE"),
    PAGES("pages", "PAGE"),
    PROFILE("profile", "PROFILE");

    private final String pathValue;
    private final String databaseValue;

    ContentType(String pathValue, String databaseValue) {
        this.pathValue = pathValue;
        this.databaseValue = databaseValue;
    }

    public String pathValue() {
        return pathValue;
    }

    public String databaseValue() {
        return databaseValue;
    }

    public static ContentType fromPath(String value) {
        return Arrays.stream(values())
                .filter(type -> type.pathValue.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unsupported content type"));
    }
}
