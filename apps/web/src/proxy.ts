import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

// Redirects / to /en or /es (from the locale cookie or Accept-Language) and keeps
// the locale prefix on every page route.
export default createMiddleware(routing);

export const config = {
  // Everything except the api, _next and _vercel segments (as whole segments, so /apiary
  // still gets a locale) and paths with a file extension.
  matcher: "/((?!(?:api|_next|_vercel)(?:/|$)|.*\\..*).*)",
};
