import { expect, test } from "bun:test";
import { detectPlatform, releaseFromGithub } from "@/lib/releases";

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
