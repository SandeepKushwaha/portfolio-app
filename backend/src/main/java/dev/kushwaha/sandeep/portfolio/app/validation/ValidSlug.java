package dev.kushwaha.sandeep.portfolio.app.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import jakarta.validation.constraints.Pattern;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = {})
@Target({ElementType.METHOD, ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Pattern(regexp = "^[a-z0-9]+(?:-[a-z0-9]+)*$", message = "Slug must contain only lowercase alphanumeric characters and single hyphens")
public @interface ValidSlug {
    String message() default "Invalid slug format";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
