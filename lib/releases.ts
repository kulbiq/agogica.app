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

async function fetchLatestRelease(slug: ProductSlug): Promise<Release | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${PRODUCTS[slug].repo}/releases/latest`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
      },
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      serverError(new Error(`GitHub releases answered ${res.status}`), "github release");
      return null;
    }
    return releaseFromGithub(await res.json());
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
    const res = await fetch(`https://api.github.com/repos/${PRODUCTS[slug].repo}/commits?per_page=1`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
      },
    });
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
