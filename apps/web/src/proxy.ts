import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Redirects / to /en or /es (from the locale cookie or Accept-Language) and keeps
// the locale prefix on every page route.
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
