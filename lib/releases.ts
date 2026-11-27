import { unstable_cache } from "next/cache";
import { PRODUCTS, type ProductSlug } from "@/lib/products";
import { serverError } from "@/lib/telemetry";

export const PLATFORMS = ["macos", "windows", "linux"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
  macos: "macOS",
  windows: "Windows",
  linux: "Linux",
};

export interface Release {
  version: string;
  publishedAt: string;
  /** The release's page on GitHub (its notes). */
  notesUrl: string;
  downloads: { platform: Platform; url: string }[];
  /** A stand-in for development (no real release yet): the page marks it. */
  mock?: boolean;
}

const INSTALLER = /\.(pkg|dmg|exe|msi)$/i;
/** Published next to the downloads, never a download: checksums and signatures. */
const SIDECAR = /\.(sha\d+|md5|sig|asc|txt)$/i;

/**
 * Maps a GitHub "latest release" JSON to a Release. This is the single place that knows the
 * asset naming rule: a file belongs to a platform when its name contains macos, windows or linux
 * (checksums and signatures beside it are skipped; an installer beats an archive).
 */
export function releaseFromGithub(json: unknown): Release | null {
  const r = json as { tag_name?: unknown; published_at?: unknown; html_url?: unknown; assets?: unknown } | null;
  if (!r || typeof r.tag_name !== "string" || !r.tag_name || typeof r.published_at !== "string" || !Array.isArray(r.assets)) return null;
  const assets = (r.assets as { name?: unknown; browser_download_url?: unknown }[]).filter(
    (a) => typeof a?.name === "string" && typeof a.browser_download_url === "string" && !SIDECAR.test(a.name),
  ) as { name: string; browser_download_url: string }[];
  const downloads = PLATFORMS.flatMap((platform) => {
    const matches = assets.filter((a) => a.name.toLowerCase().includes(platform));
    const pick = matches.find((a) => INSTALLER.test(a.name)) ?? matches[0];
    return pick ? [{ platform, url: pick.browser_download_url }] : [];
  });
  if (!downloads.length) return null;
  return {
    version: r.tag_name.replace(/^v/, ""),
    publishedAt: r.published_at,
    notesUrl: typeof r.html_url === "string" ? r.html_url : "",
    downloads,
  };
}

/**
 * From GitHub's list of releases (newest first): the newest one that is published and has a
 * download for some platform. Drafts never count; a pre-release counts, since GitHub's "latest"
 * (which skips them) is asked first and only an all-pre-release repo gets here.
 */
export function releaseFromList(json: unknown): Release | null {
  if (!Array.isArray(json)) return null;
  for (const r of json as { draft?: unknown }[]) {
    if (r?.draft) continue;
    const release = releaseFromGithub(r);
    if (release) return release;
  }
  return null;
}

async function github(path: string) {
  return fetch(`https://api.github.com/repos/${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
  });
}

/** The latest full release; while there is none, the newest pre-release (a first beta). */
async function fetchLatestRelease(slug: ProductSlug): Promise<Release | null> {
  try {
    const latest = await github(`${PRODUCTS[slug].repo}/releases/latest`);
    if (latest.ok) {
      const release = releaseFromGithub(await latest.json());
      if (release) return release;
    } else if (latest.status !== 404) {
      serverError(new Error(`GitHub releases answered ${latest.status}`), "github release");
      return null;
    }
    const list = await github(`${PRODUCTS[slug].repo}/releases?per_page=10`);
    if (list.status === 404) return null; // private or missing repo
    if (!list.ok) {
      serverError(new Error(`GitHub releases answered ${list.status}`), "github release");
      return null;
    }
    return releaseFromList(await list.json());
  } catch (error) {
    serverError(error, "github release");
    return null;
  }
}

/*
 * Latest GitHub release of a product's repo; null when there is none (a 404 is expected) or on any error.
 * The answer, null included, is kept for 5 minutes: Next's fetch cache skips non-200 responses, so
 * without this every page view of a product with no release would spend GitHub's 60 requests an hour.
 * A new release therefore reaches the site within 5 minutes; nothing has to bump the links.
 * Two GitHub requests at most per product and 5 minutes (latest, then the list while there is
 * no full release), well inside the 60 an hour allowed without a token.
 */
const cachedLatestRelease = unstable_cache(fetchLatestRelease, ["latest-release"], { revalidate: 300 });

/**
 * In development, a product with no release yet gets a mock one (marked on the page), so the
 * download buttons can be seen and tried; RELEASE_MOCK=true does the same on a preview deploy.
 */
const MOCK = process.env.NODE_ENV === "development" || process.env.RELEASE_MOCK === "true";

export async function getLatestRelease(slug: ProductSlug): Promise<Release | null> {
  const release = await cachedLatestRelease(slug);
  if (release || !MOCK || PRODUCTS[slug].status === "soon") return release;
  const releases = `https://github.com/${PRODUCTS[slug].repo}/releases`;
  return {
    version: "0.1.0",
    publishedAt: new Date().toISOString(),
    notesUrl: releases,
    downloads: [
      { platform: "macos", url: releases },
      { platform: "windows", url: releases },
    ],
    mock: true,
  };
}

/** A release's downloads, the visitor's platform first (then the release's order). */
export const downloadsFor = (release: Release | null, platform: Platform | null) =>
  release ? [...release.downloads].sort((a, b) => Number(b.platform === platform) - Number(a.platform === platform)) : [];

/**
 * What the download buttons offer a visitor: `own` is the build for their platform (the main
 * button); `missing` is their platform when the release has no build for it yet (shown as
 * "soon"); `others` are the rest.
 */
export function downloadChoice(release: Release | null, platform: Platform | null) {
  const all = downloadsFor(release, platform);
  const own = all.find((d) => d.platform === platform) ?? (platform ? undefined : all[0]);
  return {
    own,
    missing: release && platform && !own ? platform : null,
    others: all.filter((d) => d !== own),
  };
}

/**
 * The visitor's desktop platform from the request: the Sec-CH-UA-Platform hint (Chromium) or the
 * User-Agent. Phones and tablets have no desktop build to offer: null.
 */
export function detectPlatform(userAgent: string | null, chPlatform?: string | null): Platform | null {
  const hint = chPlatform?.replace(/"/g, "").toLowerCase();
  if (hint === "macos") return "macos";
  if (hint === "windows") return "windows";
  if (hint === "linux") return "linux";
  const ua = userAgent ?? "";
  if (/iphone|ipad|ipod|android/i.test(ua)) return null;
  if (/mac os x|macintosh/i.test(ua)) return "macos";
  if (/windows/i.test(ua)) return "windows";
  if (/linux|x11/i.test(ua)) return "linux";
  return null;
}

export interface Commit {
  sha: string;
  url: string;
}

async function fetchLatestCommit(slug: ProductSlug): Promise<Commit | null> {
  try {
    const res = await github(`${PRODUCTS[slug].repo}/commits?per_page=1`);
    if (res.status === 404) return null; // private or missing repo: no link
    if (!res.ok) {
      serverError(new Error(`GitHub commits answered ${res.status}`), "github commit");
      return null;
    }
    const [c] = (await res.json()) as { sha?: unknown; html_url?: unknown }[];
    return typeof c?.sha === "string" && typeof c.html_url === "string" ? { sha: c.sha, url: c.html_url } : null;
  } catch (error) {
    serverError(error, "github commit");
    return null;
  }
}

/** The newest commit on the default branch of a product's repo (kept 5 minutes, like the release). */
export const getLatestCommit = unstable_cache(fetchLatestCommit, ["latest-commit"], { revalidate: 300 });
