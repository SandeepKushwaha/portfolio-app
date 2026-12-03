import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRouteError,
} from "react-router";
import type { ReactNode } from "react";
import { THEME_INIT_SCRIPT } from "./lib/theme.ts";
import {
  AppMotionProvider,
  PageTransition,
} from "./components/motion/MotionPrimitives.tsx";
import { ThreeBackground } from "./components/ThreeBackground.tsx";
import { SiteHeader } from "./components/SiteHeader.tsx";
import { SiteFooter } from "./components/SiteFooter.tsx";
import { ErrorBanner } from "./components/ErrorBanner.tsx";
import { buttonVariants } from "./components/ui/button.tsx";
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
  const { pathname } = useLocation();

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
        <AppMotionProvider>
          <ThreeBackground />
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <div className="app-container relative z-0 flex min-h-screen flex-col">
            <SiteHeader currentPath={pathname} />

            <main id="main-content" tabIndex={-1} className="site-main flex-1">
              <PageTransition routeKey={pathname}>
                {children}
              </PageTransition>
            </main>

            <SiteFooter />
          </div>
        </AppMotionProvider>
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
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-16">
      <ErrorBanner title={title} message={message} />
      <div>
        <a href="/" className={buttonVariants({ variant: "outline" })}>
          Return to Home
        </a>
      </div>
    </div>
  );
}
