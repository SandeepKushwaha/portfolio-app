import { assertStringIncludes } from "@std/assert";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ImageUploadField } from "../app/components/admin/ImageUploadField.tsx";

Deno.test("ImageUploadField exposes a keyboard-focusable upload button and preview", () => {
  const markup = renderToStaticMarkup(createElement(ImageUploadField, {
    id: "avatar-image",
    label: "Avatar Image",
    value: "https://example.test/avatar.png",
    onChange: () => {},
  }));

  assertStringIncludes(markup, "<button");
  assertStringIncludes(markup, "Upload Image");
  assertStringIncludes(markup, "focus-visible:ring-2");
  assertStringIncludes(markup, 'type="file"');
  assertStringIncludes(markup, 'accept="image/png,image/jpeg"');
  assertStringIncludes(markup, 'alt="Avatar Image preview"');
});

Deno.test("ImageUploadField associates URL validation feedback with the field", () => {
  const markup = renderToStaticMarkup(createElement(ImageUploadField, {
    id: "content-cover",
    label: "Cover Image",
    value: "",
    onChange: () => {},
    error: "Enter an HTTP or HTTPS URL.",
  }));

  assertStringIncludes(markup, 'aria-invalid="true"');
  assertStringIncludes(markup, 'aria-describedby="content-cover-error"');
  assertStringIncludes(markup, 'role="alert"');
  assertStringIncludes(markup, "Enter an HTTP or HTTPS URL.");
});
