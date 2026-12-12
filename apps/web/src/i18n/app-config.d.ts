import type messages from "../../messages/en.json";
import type { routing } from "@/i18n/routing";

// Types next-intl's locales and message keys from the routing config and the English messages.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
