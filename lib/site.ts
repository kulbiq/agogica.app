/** Site-wide constants used across pages (brand name, contact address). */
export const SITE_NAME = "Agogica.app";
export const CONTACT_EMAIL = "mka@diveinai.pl";

/** Public base URL – used in emails for absolute links. Override per env. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://agogica.app";

/**
 * Data controller / website operator named in the Privacy & Cookie Policy.
 * TODO: confirm the formal legal entity name and registered address if required
 * by your jurisdiction (currently shows the brand + contact email only).
 */
export const OPERATOR_NAME = "diveinai";
