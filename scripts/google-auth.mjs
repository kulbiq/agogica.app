#!/usr/bin/env node
/**
 * One-shot helper to mint a Google OAuth **refresh token** for your own account,
 * used by the backend to write to your Google Sheet.
 *
 *   npm run auth:google
 *
 * It reads GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET from .env.local
 * (or prompts for them), opens a loopback OAuth flow, prints a link to follow,
 * captures the redirect, and writes GOOGLE_OAUTH_REFRESH_TOKEN back to .env.local.
 *
 * Prerequisite: a Google Cloud OAuth client of type **Desktop app** (loopback
 * redirects are allowed for that type). See README for the 2-minute setup.
 */
import http from "node:http";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { google } from "googleapis";

const ENV_PATH = fileURLToPath(new URL("../.env.local", import.meta.url));
const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];
const PORT = 53682;
const REDIRECT_URI = `http://localhost:${PORT}/oauth2callback`;

function parseEnv(path) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

function upsertEnv(path, updates) {
  const lines = existsSync(path) ? readFileSync(path, "utf8").split("\n") : [];
  for (const [key, value] of Object.entries(updates)) {
    const idx = lines.findIndex((l) => new RegExp(`^\\s*${key}\\s*=`).test(l));
    const line = `${key}=${value}`;
    if (idx >= 0) lines[idx] = line;
    else lines.push(line);
  }
  writeFileSync(path, lines.join("\n"));
}

function waitForCode(authUrl) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url, REDIRECT_URI);
      if (u.pathname !== "/oauth2callback") {
        res.writeHead(404);
        res.end();
        return;
      }
      const code = u.searchParams.get("code");
      const error = u.searchParams.get("error");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        "<!doctype html><meta charset=utf-8><body style=\"font-family:sans-serif;padding:48px;color:#0f172a\"><h2>Agogica – authorization complete</h2><p>You can close this tab and return to the terminal.</p></body>",
      );
      server.close();
      if (error) reject(new Error(`Authorization failed: ${error}`));
      else if (!code) reject(new Error("No authorization code returned."));
      else resolve(code);
    });
    server.on("error", reject);
    server.listen(PORT, () => {
      console.log("\n1. Open this URL in your browser and authorize:\n");
      console.log("   " + authUrl + "\n");
      console.log("2. Waiting for the redirect on " + REDIRECT_URI + " …\n");
    });
  });
}

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const env = parseEnv(ENV_PATH);
    const clientId =
      env.GOOGLE_OAUTH_CLIENT_ID ||
      (await rl.question("GOOGLE_OAUTH_CLIENT_ID (Desktop app client ID): ")).trim();
    const clientSecret =
      env.GOOGLE_OAUTH_CLIENT_SECRET ||
      (await rl.question("GOOGLE_OAUTH_CLIENT_SECRET: ")).trim();

    if (!clientId || !clientSecret) {
      throw new Error("Client ID and secret are required.");
    }

    const oauth2 = new google.auth.OAuth2(clientId, clientSecret, REDIRECT_URI);
    const authUrl = oauth2.generateAuthUrl({
      access_type: "offline",
      prompt: "consent", // force a refresh_token even on re-auth
      scope: SCOPES,
    });

    const code = await waitForCode(authUrl);
    const { tokens } = await oauth2.getToken(code);

    if (!tokens.refresh_token) {
      throw new Error(
        "No refresh token returned. Revoke prior access at " +
          "https://myaccount.google.com/permissions and try again.",
      );
    }

    console.log("✓ Refresh token obtained.\n");
    const write = (await rl.question(`Write credentials to .env.local? [Y/n] `))
      .trim()
      .toLowerCase();
    if (write === "" || write === "y" || write === "yes") {
      upsertEnv(ENV_PATH, {
        GOOGLE_OAUTH_CLIENT_ID: clientId,
        GOOGLE_OAUTH_CLIENT_SECRET: clientSecret,
        GOOGLE_OAUTH_REFRESH_TOKEN: tokens.refresh_token,
      });
      console.log(`✓ Saved to ${ENV_PATH}`);
    } else {
      console.log("\nAdd this to .env.local:\n");
      console.log(`GOOGLE_OAUTH_REFRESH_TOKEN=${tokens.refresh_token}\n`);
    }
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error("\n✗ " + (err?.message || err));
  process.exit(1);
});
