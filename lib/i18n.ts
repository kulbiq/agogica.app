/**
 * Minimal i18n for the Standby screen.
 *
 * Supported locales: English (default) and Polish. The active locale is detected
 * server-side from the request's `Accept-Language` header (see app/layout.tsx and
 * app/page.tsx) so the correct copy is rendered on first paint – no flash.
 */
import { CONTACT_EMAIL, OPERATOR_NAME } from "./site";

export type Locale = "en" | "pl";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "pl"];
export const DEFAULT_LOCALE: Locale = "en";

export interface Dictionary {
  tagTop: string;
  tagBottom: string;
  chip: string;
  h1Line1: string;
  h1Line2: string;
  lead: string;
  emailPlaceholder: string;
  cta: string;
  submitting: string;
  success: string;
  error: string;
  meta: {
    interfaceTitle: string;
    interfaceDesc: string;
    architectureTitle: string;
    architectureDesc: string;
  };
  footer: {
    copyright: string;
    privacy: string;
    contact: string;
    terms: string;
    credit: string;
  };
  privacy: {
    metaTitle: string;
    heading: string;
    back: string;
    sections: { title: string; intro?: string; items?: string[] }[];
  };
  consent: {
    message: string;
    accept: string;
    decline: string;
    privacyLink: string;
  };
  unsubscribe: {
    metaTitle: string;
    heading: string;
    body: string;
    confirm: string;
    working: string;
    successHeading: string;
    successBody: string;
    errorBody: string;
    invalidHeading: string;
    invalidBody: string;
    back: string;
  };
}

const en: Dictionary = {
  tagTop: "Status: Pre-Launch",
  tagBottom: "Agogica // Music Tech // Early Access",
  chip: "Private Beta",
  h1Line1: "Prepare Your",
  h1Line2: "Ensemble.",
  lead: "Go beyond the basic click track. Agogica is a real-time synchronization network that connects your musicians using their own devices. Whether you rely on a precise networked audio click or flexible sensory cues, keep your entire group flawlessly coordinated and instantly synced to the score.",
  emailPlaceholder: "Enter your email",
  cta: "Join the Waitlist",
  submitting: "Joining…",
  success: "✓ Added to the standby roster – we'll signal you at launch.",
  error: "Something went wrong – please try again.",
  meta: {
    interfaceTitle: "Interface",
    interfaceDesc:
      "Flexible sensorimotor synchronization. Choose between networked audio, upcoming continuous visual cues (Ghost-UI), or tactile Bluetooth triggers.",
    architectureTitle: "Architecture",
    architectureDesc:
      "A seamless BYOD network enabling instant global score navigation and flawlessly synchronized measure tracking across the entire stage.",
  },
  footer: {
    copyright: "© 2026 Agogica",
    privacy: "Privacy",
    contact: "Contact",
    terms: "Terms",
    credit: "Powered by diveinai",
  },
  privacy: {
    metaTitle: "Privacy & Cookie Policy – Agogica",
    heading: "Privacy & Cookie Policy",
    back: "Back to home",
    sections: [
      {
        title: "General Information and Data Collection",
        items: [
          "The Website does not automatically collect any information, except for the information contained in cookies.",
          "Independently of cookies, the Website collects email addresses voluntarily provided by Users. These are used solely for communication purposes – to inform about the development of the Agogica.app project, early test versions, and news.",
          `The data controller and the entity placing cookies on the Website User's terminal device and gaining access to them is the Website operator: ${OPERATOR_NAME} (contact address: ${CONTACT_EMAIL}).`,
        ],
      },
      {
        title: "What are cookies?",
        intro:
          "Cookies are IT data, in particular text files, which are stored on the Website User's terminal device and are intended for using the Website's pages. Cookies usually contain the name of the website they originate from, their storage time on the terminal device, and a unique number.",
      },
      {
        title: "Purpose of Using Cookies",
        intro: "On our Website, cookies are used for the following purposes:",
        items: [
          "adjusting the content and ensuring the correct display of the Website's pages;",
          "creating anonymous statistics (using the Google Analytics tool) that help understand how Users interact with the website, which enables the improvement of its structure and content.",
        ],
      },
      {
        title: "Types of Cookies Used",
        intro: "The Website uses two essential types of cookies:",
        items: [
          "“Necessary” cookies, which enable the use of basic functions available within the Website;",
          "“Performance” (analytical) cookies, which enable the collection of information on how the Website's pages are used (we cooperate in this regard with our partner: Google LLC).",
        ],
      },
      {
        title: "Cookie Management",
        items: [
          "In many cases, software used for browsing websites (web browser) allows the storage of cookies on the User's terminal device by default.",
          "Website Users can change their cookie settings at any time using the consent management panel (the website banner) or directly within their web browser settings.",
          "The Website operator informs that restricting the use of cookies may affect some of the functionalities available on the Website's pages.",
        ],
      },
    ],
  },
  consent: {
    message:
      "We'd like to use cookies and Google Analytics to understand how the site is used and improve your experience. You can change your choice at any time.",
    accept: "Accept",
    decline: "Decline",
    privacyLink: "Privacy Statement",
  },
  unsubscribe: {
    metaTitle: "Unsubscribe – Agogica",
    heading: "Leave the waitlist?",
    body: "Remove this email from the Agogica waitlist? You'll stop receiving updates about the project.",
    confirm: "Unsubscribe",
    working: "Removing…",
    successHeading: "You've been removed.",
    successBody: "This email has been taken off the waitlist. Sorry to see you go.",
    errorBody: "Something went wrong – please try again, or contact us.",
    invalidHeading: "Invalid link",
    invalidBody: "This unsubscribe link is invalid or has expired.",
    back: "Back to home",
  },
};

const pl: Dictionary = {
  tagTop: "Status: Przed premierą",
  tagBottom: "Agogica // Music Tech // Wczesny dostęp",
  chip: "Prywatna beta",
  h1Line1: "Przygotuj swój",
  h1Line2: "zespół.",
  lead: "Wyjdź poza zwykły click track. Agogica to sieć synchronizacji w czasie rzeczywistym, która łączy muzyków za pomocą ich własnych urządzeń. Niezależnie od tego, czy polegasz na precyzyjnym sieciowym kliku, czy na elastycznych bodźcach sensorycznych – utrzymaj cały zespół w nienagannej koordynacji i natychmiast zsynchronizowany z partyturą.",
  emailPlaceholder: "Podaj swój adres e-mail",
  cta: "Dołącz do listy oczekujących",
  submitting: "Dołączanie…",
  success: "✓ Dodano do listy oczekujących – damy znać przy starcie.",
  error: "Coś poszło nie tak – spróbuj ponownie.",
  meta: {
    interfaceTitle: "Interfejs",
    interfaceDesc:
      "Elastyczna synchronizacja sensomotoryczna. Wybierz spośród sieciowego dźwięku, nadchodzących ciągłych bodźców wizualnych (Ghost-UI) lub dotykowych wyzwalaczy Bluetooth.",
    architectureTitle: "Architektura",
    architectureDesc:
      "Bezproblemowa sieć BYOD umożliwiająca natychmiastową, globalną nawigację po partyturze i nienagannie zsynchronizowane śledzenie taktów na całej scenie.",
  },
  footer: {
    copyright: "© 2026 Agogica",
    privacy: "Prywatność",
    contact: "Kontakt",
    terms: "Regulamin",
    credit: "Napędzane przez diveinai",
  },
  privacy: {
    metaTitle: "Polityka Prywatności i Cookies – Agogica",
    heading: "Polityka Prywatności i Plików Cookies",
    back: "Powrót na stronę główną",
    sections: [
      {
        title: "Informacje ogólne i gromadzenie danych",
        items: [
          "Serwis nie zbiera w sposób automatyczny żadnych informacji, z wyjątkiem informacji zawartych w plikach cookies.",
          "Niezależnie od plików cookies, Serwis gromadzi dobrowolnie podane przez Użytkowników adresy e-mail. Służą one wyłącznie do celów komunikacyjnych – informowania o rozwoju projektu Agogica.app, wczesnych wersjach testowych i aktualnościach.",
          `Administratorem danych i podmiotem zamieszczającym na urządzeniu końcowym Użytkownika Serwisu pliki cookies jest operator Serwisu: ${OPERATOR_NAME} (adres kontaktowy: ${CONTACT_EMAIL}).`,
        ],
      },
      {
        title: "Czym są pliki cookies?",
        intro:
          "Pliki cookies (tzw. „ciasteczka”) stanowią dane informatyczne, w szczególności pliki tekstowe, które przechowywane są w urządzeniu końcowym Użytkownika Serwisu i przeznaczone są do korzystania ze stron internetowych Serwisu. Cookies zazwyczaj zawierają nazwę strony internetowej, z której pochodzą, czas przechowywania ich na urządzeniu końcowym oraz unikalny numer.",
      },
      {
        title: "Cel wykorzystywania plików cookies",
        intro: "W naszym Serwisie pliki cookies wykorzystywane są w celu:",
        items: [
          "dostosowania zawartości i poprawnego wyświetlania stron internetowych Serwisu;",
          "tworzenia anonimowych statystyk (za pomocą narzędzia Google Analytics), które pomagają zrozumieć, w jaki sposób Użytkownicy korzystają ze stron internetowych, co umożliwia ulepszanie ich struktury i zawartości.",
        ],
      },
      {
        title: "Rodzaje stosowanych plików cookies",
        intro: "W ramach Serwisu stosowane są dwa zasadnicze rodzaje plików cookies:",
        items: [
          "„Niezbędne” pliki cookies, umożliwiające korzystanie z podstawowych funkcji dostępnych w ramach Serwisu;",
          "„Wydajnościowe” (analityczne) pliki cookies, umożliwiające zbieranie informacji o sposobie korzystania ze stron internetowych Serwisu (współpracujemy w tym zakresie z partnerem: Google LLC).",
        ],
      },
      {
        title: "Zarządzanie plikami cookies",
        items: [
          "W wielu przypadkach oprogramowanie służące do przeglądania stron internetowych (przeglądarka internetowa) domyślnie dopuszcza przechowywanie plików cookies w urządzeniu końcowym Użytkownika.",
          "Użytkownicy Serwisu mogą dokonać w każdym czasie zmiany ustawień dotyczących plików cookies za pomocą panelu zarządzania zgodami (baner na stronie) lub bezpośrednio w ustawieniach swojej przeglądarki internetowej.",
          "Operator Serwisu informuje, że ograniczenia stosowania plików cookies mogą wpłynąć na niektóre funkcjonalności dostępne na stronach internetowych Serwisu.",
        ],
      },
    ],
  },
  consent: {
    message:
      "Chcielibyśmy używać plików cookie oraz Google Analytics, aby zrozumieć, jak korzystasz ze strony, i ulepszać Twoje doświadczenie. Swój wybór możesz zmienić w dowolnym momencie.",
    accept: "Akceptuję",
    decline: "Odrzuć",
    privacyLink: "Polityka Prywatności",
  },
  unsubscribe: {
    metaTitle: "Wypisanie się – Agogica",
    heading: "Opuścić listę oczekujących?",
    body: "Usunąć ten adres e-mail z listy oczekujących Agogica? Przestaniesz otrzymywać aktualności o projekcie.",
    confirm: "Wypisz się",
    working: "Usuwanie…",
    successHeading: "Zostałeś wypisany.",
    successBody: "Ten adres e-mail został usunięty z listy. Przykro nam, że odchodzisz.",
    errorBody: "Coś poszło nie tak – spróbuj ponownie lub skontaktuj się z nami.",
    invalidHeading: "Nieprawidłowy link",
    invalidBody: "Ten link do wypisania jest nieprawidłowy lub wygasł.",
    back: "Powrót na stronę główną",
  },
};

const dictionaries: Record<Locale, Dictionary> = { en, pl };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

/**
 * Pick a supported locale from an `Accept-Language` header value.
 * Returns the first quality-ordered tag that maps to a supported locale,
 * falling back to English when nothing matches.
 */
export function detectLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;
  const tags = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { tag } of tags) {
    const base = tag.split("-")[0];
    if (base === "pl") return "pl";
    if (base === "en") return "en";
  }
  return DEFAULT_LOCALE;
}
