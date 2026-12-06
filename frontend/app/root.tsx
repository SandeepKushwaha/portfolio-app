import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRouteError,
  useRouteLoaderData,
} from "react-router";
import { type ReactNode, useEffect } from "react";
import {
  type DehydratedState,
  HydrationBoundary,
  QueryClientProvider,
} from "@tanstack/react-query";
import { getQueryClient } from "./lib/queryClient.ts";
import { hydrateUiStoreFromDom } from "./lib/uiStore.ts";
import { getPublicSettings } from "./api/public.ts";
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

export async function loader() {
  const rawBase =
    (typeof Deno !== "undefined"
      ? Deno.env.get("PUBLIC_API_BASE_URL") || Deno.env.get("VITE_API_BASE_URL")
      : undefined) || "http://localhost:8080";
  let publicApiBaseUrl = "http://localhost:8080";
  try {
    const parsed = new URL(rawBase);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      publicApiBaseUrl = parsed.origin;
    }
  } catch {
    publicApiBaseUrl = "http://localhost:8080";
  }

  const settings = await getPublicSettings().catch(() => null);
  return {
    publicApiBaseUrl,
    defaultTheme: settings?.defaultTheme === "light" ? "light" : "dark",
    defaultAccent: settings?.defaultAccent || "indigo",
    ownerName: settings?.ownerName ?? undefined,
    siteTitle: settings?.siteTitle ?? undefined,
    logoUrl: settings?.logoUrl ?? undefined,
    footerNote: settings?.footerNote ?? undefined,
    availabilityStatus: settings?.availabilityStatus ?? undefined,
    isAvailable: settings?.isAvailable ?? true,
  };
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const rootData = useRouteLoaderData<typeof loader>("root");
  const defaultTheme = rootData?.defaultTheme ?? "dark";
  const defaultAccent = rootData?.defaultAccent ?? "indigo";
  const dehydratedState =
    (rootData as { dehydratedState?: DehydratedState } | undefined)
      ?.dehydratedState;
  const queryClient = getQueryClient();

  useEffect(() => {
    hydrateUiStoreFromDom();
  }, []);
  const envScript = `window.__ENV__ = ${
    JSON.stringify({
      API_BASE_URL: rootData?.publicApiBaseUrl ?? "http://localhost:8080",
    })
      .replace(/</g, "\\u003c")
  };`;

  return (
    <html
      lang="en"
      data-default-theme={defaultTheme}
      data-default-accent={defaultAccent}
      suppressHydrationWarning
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: envScript }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <Meta />
        <Links />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <HydrationBoundary state={dehydratedState}>
            <AppMotionProvider>
              <ThreeBackground />
              <a href="#main-content" className="skip-link">
                Skip to main content
              </a>
              <div className="app-container relative z-0 flex min-h-screen flex-col">
                <SiteHeader
                  currentPath={pathname}
                  ownerName={rootData?.ownerName}
                  siteTitle={rootData?.siteTitle}
                  logoUrl={rootData?.logoUrl}
                  availabilityStatus={rootData?.availabilityStatus}
                  isAvailable={rootData?.isAvailable}
                  defaultTheme={defaultTheme as "dark" | "light"}
                  defaultAccent={defaultAccent as
                    | "indigo"
                    | "emerald"
                    | "amber"
                    | "violet"}
                />

                <main
                  id="main-content"
                  tabIndex={-1}
                  className="site-main flex-1 px-4 sm:px-8 lg:px-12 2xl:px-20"
                >
                  <PageTransition routeKey={pathname}>
                    {children}
                  </PageTransition>
                </main>

                <SiteFooter
                  ownerName={rootData?.ownerName}
                  footerNote={rootData?.footerNote}
                />
              </div>
            </AppMotionProvider>
          </HydrationBoundary>
        </QueryClientProvider>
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
