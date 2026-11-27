/**
 * i18n for the whole site.
 *
 * Supported locales: English (default) and Polish. The active locale is detected
 * server-side from the request's `Accept-Language` header (see app/layout.tsx and
 * app/page.tsx) so the correct copy is rendered on first paint – no flash.
 */
import { CONTACT_EMAIL, OPERATOR_NAME } from "./site";
import type { ProductSlug } from "./products";

export type Locale = "en" | "pl";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "pl"];
export const DEFAULT_LOCALE: Locale = "en";

/** Cookie holding an explicit language choice (set by the EN/PL switch). */
export const LOCALE_COOKIE = "ag-locale";

export function isLocale(value: unknown): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}

export interface ProductCopy {
  kind: string;
  /** Full name: page titles, headings, cards. */
  name: string;
  /** Where the context is clear: the header navigation. */
  shortName: string;
  tagline: string;
  description: string;
  highlights: string[];
  features: { title: string; body: string }[];
  requirements: string[];
}

export interface Dictionary {
  nav: {
    language: string;
    home: string;
    docs: string;
    github: string;
    darkTheme: string;
    download: string;
  };
  /** The <html> metadata description (the root layout). */
  metaDescription: string;
  notFound: { metaTitle: string; kind: string; title: string; body: string; home: string };
  home: {
    metaTitle: string;
    tagTop: string;
    tagBottom: string;
    h1Line1: string;
    h1Line2: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    productsHeading: string;
    productsLead: string;
    downloadBody: string;
    learnMore: string;
  };
  status: { available: string; beta: string; soon: string };
  products: Record<ProductSlug, ProductCopy>;
  productPage: {
    comingSoon: string;
    screenshotSoon: string;
    featuresHeading: string;
    dawHeading: string;
    dawNote: string;
    requirementsHeading: string;
    downloadHeading: string;
    versionLabel: string;
    releasedOn: string;
    noRelease: string;
    platformSoon: string;
    download: string;
    downloadFor: string;
    otherPlatforms: string;
    enlarge: string;
    close: string;
    latestCommit: string;
    releaseNotes: string;
    pause: string;
    play: string;
  };
  docs: {
    /** {product} = the product's name */
    metaTitle: string;
    chip: string;
    copy: string;
    copied: string;
    previous: string;
    next: string;
  };
  footer: {
    tagline: string;
    products: string;
    resources: string;
    company: string;
    copyright: string;
    privacy: string;
    contact: string;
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
    settings: string;
  };
}

const en: Dictionary = {
  nav: {
    language: "Language",
    home: "Home",
    docs: "Docs",
    github: "GitHub",
    darkTheme: "Dark theme",
    download: "Get Composer",
  },
  metaDescription: "Agogica makes tools for ensemble music: Agogica Composer places every instrument in space inside your DAW, and the Agogica app keeps musicians in time on their own devices.",
  notFound: {
    metaTitle: "Page not found: Agogica",
    kind: "404",
    title: "This page doesn't exist.",
    body: "The link may be old or mistyped. Everything Agogica makes is one step from the home page.",
    home: "Back to home",
  },
  home: {
    metaTitle: "Agogica: Time and space for ensemble music",
    tagTop: "Agogica Composer · Now in beta",
    tagBottom: "Agogica // Time & Space for Music",
    h1Line1: "Sound in space",
    h1Line2: "Time together",
    lead: "Agogica Composer is a DAW plugin that places every instrument in space. The Agogica app keeps an ensemble in time on the musicians' own devices.",
    ctaPrimary: "Explore Composer",
    ctaSecondary: "Agogica app",
    productsHeading: "Two tools, one ensemble.",
    productsLead: "Agogica Composer places instruments in space in your DAW, and Agogica keeps musicians in time.",
    downloadBody: "Download Composer for free to use in your DAW.",
    learnMore: "Learn more",
  },
  status: {
    available: "Available",
    beta: "Beta",
    soon: "Coming soon",
  },
  // DRAFT copy – product details to be reviewed before launch.
  products: {
    composer: {
      kind: "DAW plugin",
      name: "Agogica Composer",
      shortName: "Composer",
      tagline: "Place every instrument in space.",
      description: "Agogica Composer is a VST3 and Audio Unit plugin for topophonic composition, placing each instrument in space. Run it in Dorico, Cubase, or Ableton Live: every track shares one stage, with Stereo or Binaural output.",
      highlights: [
        "One stage shared across all DAW tracks",
        "Stereo output, or Binaural for headphones",
        "VST3 and Audio Unit, free and open source",
      ],
      features: [
        {
          title: "Azimuth and Grid views",
          body: "Read every player's angle on a degree circle around the listener, or switch to a Grid view in metres. Drag players on one shared map from any track.",
        },
        {
          title: "3D room view",
          body: "The \"3D\" view puts you at the listener's seat. Walk with W A S D, look around, stand up or sit down, and see each player seated with their name.",
        },
        {
          title: "Scenes A to H",
          body: "Keep eight full layouts of player positions, room, and listener. Switching scenes stores the current layout and recalls the other.",
        },
        {
          title: "Room and audience",
          body: "Set the room size from 5 to 50 metres, and paint audience seats onto the floor plan.",
        },
        {
          title: "Players and merged tracks",
          body: "Each DAW track is a player with a name and instrument icon. Merge tracks that move together, such as Horn 1 and Horn 2 or a piano's two hands.",
        },
      ],
      requirements: [
        "Windows 10 or 11 (64-bit), VST3 plugin (beta)",
        "macOS (Apple silicon, VST3, AU) coming soon",
        "DAW with VST3 support (Audio Unit on macOS)",
      ],
    },
    agogica: {
      kind: "Ensemble app",
      name: "Agogica",
      shortName: "Agogica",
      tagline: "Keep the whole ensemble in time.",
      description: "Agogica is a real-time synchronization network connecting musicians on their own devices, synced to the score. Choose a precise networked click or flexible sensory cues.",
      highlights: [
        "Each musician uses their own device",
        "Networked click or flexible visual cues",
        "Shared score navigation and bar tracking",
      ],
      features: [
        {
          title: "Bring your own device",
          body: "Phones, tablets and laptops join one real-time network, with no dedicated hardware on stage.",
        },
        {
          title: "Flexible synchronization",
          body: "Choose a precise networked audio click or peripheral visual cues that adapt to your score reader and performance conditions.",
        },
        {
          title: "Agogics, not just counting",
          body: "Shape tempo organically with breath, rubato, and the levare before the downbeat, instead of following a rigid machine pulse.",
        },
        {
          title: "Shared score navigation",
          body: "Jump anywhere in the score and every device follows, with synchronized bar tracking across the stage.",
        },
      ],
      requirements: [
        "Phones, tablets and computers on the same network",
        "Detailed requirements are published with the first release",
      ],
    },
  },
  productPage: {
    comingSoon: "Coming soon",
    screenshotSoon: "Screenshots coming soon",
    featuresHeading: "What it does",
    dawHeading: "Works with your DAW",
    dawNote: "…and any other host that loads VST3 or Audio Unit plugins.",
    requirementsHeading: "System requirements",
    downloadHeading: "Download",
    versionLabel: "Version",
    releasedOn: "Released",
    noRelease: "The first release is on its way.",
    platformSoon: "soon",
    download: "Download",
    downloadFor: "Download for {platform}",
    otherPlatforms: "Other platforms",
    enlarge: "Enlarge screenshot",
    close: "Close",
    latestCommit: "Latest Composer source commit",
    releaseNotes: "Release notes",
    pause: "Pause carousel",
    play: "Resume carousel",
  },
  docs: {
    metaTitle: "{product} docs: Agogica",
    chip: "Documentation",
    copy: "Copy",
    copied: "Copied",
    previous: "Previous",
    next: "Next",
  },
  footer: {
    tagline: "Tools for ensemble timing and spatial audio.",
    products: "Products",
    resources: "Resources",
    company: "Company",
    copyright: "© 2026 Agogica",
    privacy: "Privacy",
    contact: "Contact",
    credit: "Powered by michalkulbacki.com",
  },
  privacy: {
    metaTitle: "Privacy & Cookie Policy – Agogica",
    heading: "Privacy & Cookie Policy",
    back: "Back to home",
    sections: [
      {
        title: "General Information and Data Collection",
        items: [
          "Without your consent, the Website collects only anonymous technical data that cannot identify you: error reports, page views, and clicks on buttons and links (for example, download buttons), sent without cookies or any identifier stored on your device. With your consent (the cookie banner), cookies are also used, as described below.",
          "The Website has no accounts and does not collect email addresses.",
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
          "creating statistics and, with consent, session recordings (using PostHog, hosted in the European Union, with form fields masked) that help understand how Users interact with the website and find errors, which enables the improvement of its structure and content.",
        ],
      },
      {
        title: "Types of Cookies Used",
        intro: "The Website uses two essential types of cookies:",
        items: [
          "“Necessary” cookies, which enable the use of basic functions available within the Website;",
          "“Performance” (analytical) cookies, set only with consent, which enable the collection of information on how the Website's pages are used (we cooperate in this regard with our partner: PostHog Inc., data stored in the EU).",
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
      "We'd like to use cookies and session recordings (PostHog, EU) to understand how the site is used and improve it. Without consent we only collect anonymous, cookie-free data. You can change your choice at any time.",
    accept: "Accept",
    decline: "Decline",
    privacyLink: "Privacy Statement",
    settings: "Cookie settings",
  },
};

const pl: Dictionary = {
  nav: {
    language: "Language",
    home: "Strona główna",
    docs: "Dokumentacja",
    github: "GitHub",
    darkTheme: "Ciemny motyw",
    download: "Pobierz",
  },
  metaDescription: "Agogica tworzy narzędzia do muzyki zespołowej: Agogica Composer rozmieszcza każdy instrument w przestrzeni w Twoim DAW, a aplikacja Agogica utrzymuje muzyków w jednym tempie na ich własnych urządzeniach.",
  notFound: {
    metaTitle: "Nie znaleziono strony: Agogica",
    kind: "404",
    title: "Ta strona nie istnieje.",
    body: "Link może być nieaktualny lub zawierać literówkę. Wszystko, co tworzy Agogica, jest o krok od strony głównej.",
    home: "Wróć na stronę główną",
  },
  home: {
    metaTitle: "Agogica: Czas i przestrzeń w muzyce zespołowej",
    tagTop: "Agogica Composer · Teraz w wersji beta",
    tagBottom: "Agogica // Czas i przestrzeń w muzyce",
    h1Line1: "Scena dźwięku",
    h1Line2: "Wspólny czas",
    lead: "Agogica Composer to wtyczka DAW, która rozmieszcza każdy instrument w przestrzeni. Aplikacja Agogica utrzymuje zespół w jednym tempie na własnych urządzeniach muzyków.",
    ctaPrimary: "Poznaj Composera",
    ctaSecondary: "Aplikacja Agogica",
    productsHeading: "Dwa narzędzia, jeden zespół.",
    productsLead: "Agogica Composer rozmieszcza instrumenty w przestrzeni, a Agogica pomaga muzykom grać w jednym tempie.",
    downloadBody: "Pobierz Composer za darmo do swojego programu DAW.",
    learnMore: "Dowiedz się więcej",
  },
  status: {
    available: "Dostępny",
    beta: "Wersja beta",
    soon: "Wkrótce",
  },
  // DRAFT copy – szczegóły produktów do weryfikacji przed premierą.
  products: {
    composer: {
      kind: "Wtyczka DAW",
      name: "Agogica Composer",
      shortName: "Composer",
      tagline: "Ustaw każdy instrument w przestrzeni.",
      description: "Agogica Composer to wtyczka VST3 i Audio Unit do kompozycji topofonicznej, rozmieszczająca każdy instrument w przestrzeni. Uruchom ją w Dorico, Cubase lub Ableton Live: wszystkie ścieżki dzielą jedną scenę, z wyjściem Stereo lub Binaural.",
      highlights: [
        "Wspólna scena dla wszystkich ścieżek DAW",
        "Wyjście Stereo lub Binaural na słuchawki",
        "VST3 i Audio Unit, bezpłatne i open source",
      ],
      features: [
        {
          title: "Widoki Azimuth i Grid",
          body: "Odczytaj kąt każdego muzyka na okręgu ze stopniami wokół słuchacza lub przełącz na widok Grid w metrach. Przeciągaj muzyków na jednej wspólnej mapie z dowolnej ścieżki.",
        },
        {
          title: "Widok sali 3D",
          body: "Widok \"3D\" przenosi Cię na miejsce słuchacza. Poruszaj się klawiszami W A S D, rozglądaj się, wstań lub usiądź i zobacz siedzących muzyków oraz ich nazwy.",
        },
        {
          title: "Warianty od A do H",
          body: "Zachowaj osiem pełnych układów: pozycji muzyków, sali i słuchacza. Przy zmianie wariantu bieżący układ zostaje zapisany, a wybrany wczytany.",
        },
        {
          title: "Sala i publiczność",
          body: "Ustaw rozmiar sali od 5 do 50 metrów i namaluj miejsca dla publiczności na planie sali.",
        },
        {
          title: "Muzycy i połączone ścieżki",
          body: "Każda ścieżka DAW to muzyk z nazwą i ikoną instrumentu. Połącz ścieżki, które poruszają się razem, takie jak pierwszy i drugi róg czy obie ręce fortepianu.",
        },
      ],
      requirements: [
        "Windows 10 lub 11 (64-bit), wtyczka VST3 (beta)",
        "macOS (Apple silicon, VST3, AU) wkrótce",
        "DAW z obsługą VST3 (Audio Unit na macOS)",
      ],
    },
    agogica: {
      kind: "Aplikacja dla zespołu",
      name: "Agogica",
      shortName: "Agogica",
      tagline: "Utrzymaj cały zespół w jednym tempie.",
      description: "Agogica to działająca w czasie rzeczywistym sieć, która łączy muzyków na ich własnych urządzeniach i synchronizuje ich z partyturą. Wybierz precyzyjny klik sieciowy lub elastyczne wskazówki dla różnych zmysłów.",
      highlights: [
        "Każdy muzyk używa własnego urządzenia",
        "Sieciowy klik lub elastyczne wskazówki wizualne",
        "Wspólna nawigacja po partyturze i śledzenie taktu",
      ],
      features: [
        {
          title: "Własne urządzenia",
          body: "Telefony, tablety i laptopy łączą się w jedną sieć czasu rzeczywistego, bez dedykowanego sprzętu na scenie.",
        },
        {
          title: "Elastyczna synchronizacja",
          body: "Wybierz precyzyjny sieciowy klik audio albo peryferyjne wskazówki wizualne dopasowane do czytnika partytury i warunków występu.",
        },
        {
          title: "Agogika, nie tylko liczenie",
          body: "Kształtuj tempo organicznie: oddechem, rubato i przedtaktem przed pierwszą miarą, zamiast podążać za sztywnym, maszynowym pulsem.",
        },
        {
          title: "Wspólna nawigacja po partyturze",
          body: "Przeskocz w dowolne miejsce partytury, a wszystkie urządzenia podążą za Tobą, ze zsynchronizowanym śledzeniem taktów na całej scenie.",
        },
      ],
      requirements: [
        "Telefony, tablety i komputery w tej samej sieci",
        "Szczegółowe wymagania opublikujemy z pierwszym wydaniem",
      ],
    },
  },
  productPage: {
    comingSoon: "Wkrótce",
    screenshotSoon: "Zrzuty ekranu wkrótce",
    featuresHeading: "Funkcje",
    dawHeading: "Działa z Twoim DAW",
    dawNote: "…i z każdym innym hostem, który wczytuje wtyczki VST3 lub Audio Unit.",
    requirementsHeading: "Wymagania systemowe",
    downloadHeading: "Pobieranie",
    versionLabel: "Wersja",
    releasedOn: "Wydano",
    noRelease: "Pierwsze wydanie jest w drodze.",
    platformSoon: "wkrótce",
    download: "Pobierz",
    downloadFor: "Pobierz dla {platform}",
    otherPlatforms: "Inne platformy",
    enlarge: "Powiększ zrzut ekranu",
    close: "Zamknij",
    latestCommit: "Najnowszy commit kodu Composer",
    releaseNotes: "Informacje o wydaniu",
    pause: "Wstrzymaj karuzelę",
    play: "Wznów karuzelę",
  },
  docs: {
    metaTitle: "Dokumentacja {product}: Agogica",
    chip: "Dokumentacja",
    copy: "Kopiuj",
    copied: "Skopiowano",
    previous: "Poprzednia",
    next: "Następna",
  },
  footer: {
    tagline: "Narzędzia do wspólnego tempa i dźwięku w przestrzeni.",
    products: "Produkty",
    resources: "Zasoby",
    company: "Firma",
    copyright: "© 2026 Agogica",
    privacy: "Polityka Prywatności",
    contact: "Kontakt",
    credit: "Powered by michalkulbacki.com",
  },
  privacy: {
    metaTitle: "Polityka Prywatności i Cookies – Agogica",
    heading: "Polityka Prywatności i Plików Cookies",
    back: "Powrót na stronę główną",
    sections: [
      {
        title: "Informacje ogólne i gromadzenie danych",
        items: [
          "Bez Twojej zgody Serwis zbiera wyłącznie anonimowe dane techniczne, które nie pozwalają Cię zidentyfikować: raporty błędów, odsłony stron oraz kliknięcia w przyciski i linki (na przykład przyciski pobierania), wysyłane bez plików cookies i bez zapisywania identyfikatora na Twoim urządzeniu. Po wyrażeniu zgody (baner cookies) używane są także pliki cookies, jak opisano poniżej.",
          "Serwis nie ma kont użytkowników i nie zbiera adresów e-mail.",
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
          "tworzenia statystyk oraz, za zgodą, nagrań sesji (za pomocą narzędzia PostHog, z danymi przechowywanymi w Unii Europejskiej i maskowaniem pól formularzy), które pomagają zrozumieć, w jaki sposób Użytkownicy korzystają ze stron internetowych, i wykrywać błędy, co umożliwia ulepszanie ich struktury i zawartości.",
        ],
      },
      {
        title: "Rodzaje stosowanych plików cookies",
        intro: "W ramach Serwisu stosowane są dwa zasadnicze rodzaje plików cookies:",
        items: [
          "„Niezbędne” pliki cookies, umożliwiające korzystanie z podstawowych funkcji dostępnych w ramach Serwisu;",
          "„Wydajnościowe” (analityczne) pliki cookies, zapisywane wyłącznie za zgodą, umożliwiające zbieranie informacji o sposobie korzystania ze stron internetowych Serwisu (współpracujemy w tym zakresie z partnerem: PostHog Inc., dane przechowywane w UE).",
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
      "Chcielibyśmy używać plików cookie i nagrań sesji (PostHog, UE), aby zrozumieć, jak korzystasz ze strony, i ją ulepszać. Bez zgody zbieramy wyłącznie anonimowe dane bez plików cookie. Swój wybór możesz zmienić w dowolnym momencie.",
    accept: "Akceptuję",
    decline: "Odrzuć",
    privacyLink: "Polityka Prywatności",
    settings: "Ustawienia cookies",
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
      const quality = q === undefined ? 1 : Number(q);
      // q=0 means "not acceptable"; a malformed q is ignored rather than sorted as NaN.
      return { tag: tag.toLowerCase(), q: Number.isFinite(quality) ? quality : 0 };
    })
    .filter((t) => t.q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of tags) {
    const base = tag.split("-")[0];
    if (base === "pl") return "pl";
    if (base === "en") return "en";
  }
  return DEFAULT_LOCALE;
}
