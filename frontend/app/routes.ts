import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("about", "routes/about.tsx"),
  route("journey", "routes/journey.tsx"),
  route("projects", "routes/projects.tsx"),
  route("articles", "routes/articles.tsx"),
  route("articles/:slug", "routes/article.$slug.tsx"),
  route("pages/:slug", "routes/page.$slug.tsx"),
  route("contact", "routes/contact.tsx"),
  route("login", "routes/login.tsx"),
  route("admin", "routes/admin.tsx"),
  route("sitemap.xml", "routes/sitemap[.]xml.ts"),
  route("robots.txt", "routes/robots[.]txt.ts"),
] satisfies RouteConfig;
