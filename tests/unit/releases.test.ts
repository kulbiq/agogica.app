import { expect, test } from "bun:test";
import { detectPlatform, downloadChoice, releaseFromGithub, releaseFromList } from "@/lib/releases";

const asset = (name: string) => ({ name, browser_download_url: `https://x/${name}` });

test("GitHub release: version, platform by file name, installer preferred, junk ignored", () => {
  const r = releaseFromGithub({
    tag_name: "v1.2.3",
    published_at: "2026-11-01T00:00:00Z",
    html_url: "https://github.com/o/r/releases/tag/v1.2.3",
    // Composer publishes zips with a .sha256 beside each: the checksum is never the download.
    assets: [asset("App-macOS.zip"), asset("App-macOS.dmg"), asset("Composer-1.2.3-windows-x64.zip.sha256"), asset("Composer-1.2.3-windows-x64.zip"), asset("notes.txt")],
  });
  expect(r?.version).toBe("1.2.3");
  expect(r?.notesUrl).toBe("https://github.com/o/r/releases/tag/v1.2.3");
  expect(r?.downloads).toEqual([
    { platform: "macos", url: "https://x/App-macOS.dmg" },
    { platform: "windows", url: "https://x/Composer-1.2.3-windows-x64.zip" },
  ]);
});

test("GitHub release: malformed or without a matching asset is null", () => {
  expect(releaseFromGithub("nope")).toBeNull();
  expect(releaseFromGithub({ tag_name: "v1", assets: [asset("notes.txt")] })).toBeNull();
});

test("the visitor's platform: client hint first, then the User-Agent; phones get none", () => {
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15";
  const win = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148";
  const android = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36";
  expect([detectPlatform(mac), detectPlatform(win), detectPlatform(iphone), detectPlatform(android), detectPlatform(null)]).toEqual(["macos", "windows", null, null, null]);
  expect(detectPlatform(mac, '"Windows"')).toBe("windows");
  expect(detectPlatform("Mozilla/5.0 (X11; Linux x86_64)", '"Linux"')).toBe("linux");
});

test("a repo with only pre-releases: the newest published one with a download, drafts skipped", () => {
  const rel = (tag: string, extra: object) => ({ tag_name: tag, published_at: "2026-11-27T00:00:00Z", assets: [asset(`Composer-windows-x64.zip`), asset("Composer-windows-x64.zip.sha256")], ...extra });
  const r = releaseFromList([rel("v0.0.2-beta", { draft: true }), rel("v0.0.1-beta", { prerelease: true })]);
  expect(r?.version).toBe("0.0.1-beta");
  expect(r?.downloads).toEqual([{ platform: "windows", url: "https://x/Composer-windows-x64.zip" }]);
  expect(releaseFromList({ message: "Not Found" })).toBeNull();
});

test("download buttons: the visitor's own build, else their platform marked soon and the rest offered", () => {
  const release = { version: "1", publishedAt: "", notesUrl: "", downloads: [{ platform: "windows" as const, url: "w" }] };
  expect(downloadChoice(release, "windows")).toEqual({ own: { platform: "windows", url: "w" }, missing: null, others: [] });
  expect(downloadChoice(release, "macos")).toEqual({ own: undefined, missing: "macos", others: [{ platform: "windows", url: "w" }] });
  expect(downloadChoice(release, null)).toEqual({ own: { platform: "windows", url: "w" }, missing: null, others: [] });
});
