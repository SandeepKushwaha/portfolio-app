import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteError,
} from "react-router";
import type { ReactNode } from "react";
import { THEME_INIT_SCRIPT } from "./lib/theme.ts";
import { ThemeToggle } from "./components/ThemeToggle.tsx";
import { ThemeCustomizer } from "./components/ThemeCustomizer.tsx";
import stylesheet from "./styles.css?url";

export function links() {
  return [
    { rel: "stylesheet", href: stylesheet },
    {
      rel: "stylesheet",
      href: "https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css",
    },
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    {
      rel: "preconnect",
      href: "https://fonts.gstatic.com",
      crossOrigin: "anonymous",
    },
    {
      rel: "stylesheet",
      href:
        "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap",
    },
  ];
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-default-theme="dark"
      data-default-accent="indigo"
      suppressHydrationWarning
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <Meta />
        <Links />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div className="app-container">
          <header className="site-header" role="banner">
            <div className="header-inner">
              <a
                href="/"
                className="brand-logo"
                aria-label="Sandeep Kushwaha Portfolio Home"
              >
                <span className="logo-text">SK</span>
              </a>
              <nav aria-label="Primary Navigation" className="main-nav">
                <ul className="nav-list">
                  <li>
                    <a href="/" className="nav-link">Home</a>
                  </li>
                  <li>
                    <a href="/about" className="nav-link">About</a>
                  </li>
                  <li>
                    <a href="/journey" className="nav-link">Journey</a>
                  </li>
                  <li>
                    <a href="/projects" className="nav-link">Projects</a>
                  </li>
                  <li>
                    <a href="/articles" className="nav-link">Articles</a>
                  </li>
                  <li>
                    <a href="/contact" className="nav-link">Contact</a>
                  </li>
                </ul>
              </nav>
              <div className="header-actions flex items-center gap-1.5">
                <ThemeToggle />
                <ThemeCustomizer />
                <a
                  href="/admin"
                  className="admin-link"
                  aria-label="Owner CMS Login"
                >
                  Admin CMS
                </a>
              </div>
            </div>
          </header>

          <main id="main-content" tabIndex={-1} className="site-main">
            {children}
          </main>

          <footer className="site-footer" role="contentinfo">
            <div className="footer-inner">
              <p>
                &copy; {new Date().getFullYear()}{" "}
                Sandeep Kushwaha. All rights reserved.
              </p>
              <p className="footer-note">
                Built with React 19, Deno 2, and Spring Boot.
              </p>
            </div>
          </footer>
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();

  let title = "Error";
  let message = "An unexpected error occurred.";

  if (isRouteErrorResponse(error)) {
    title = `${error.status} ${error.statusText}`;
    message = error.data?.message || "Page not found or inaccessible.";
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="error-container" role="alert">
      <h1>{title}</h1>
      <p>{message}</p>
      <a href="/" className="btn-return">Return to Home</a>
    </div>
  );
}
