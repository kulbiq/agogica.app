/**
 * Google Sheets integration for the waitlist.
 *
 * Auth uses **OAuth2 credentials for a real user account** (your Workspace
 * account) – NOT a service account. You authorize once to mint a long-lived
 * refresh token; the server exchanges it for access tokens at runtime. The sheet
 * is owned by your account, so no extra sharing is needed.
 *
 * The spreadsheet uses two tabs:
 *   - "Enrolled"  – active waitlist signups (new rows are appended here)
 *   - "Resigned"  – people who unsubscribed (rows are moved here, not deleted)
 *
 * Required env vars – see .env.example:
 *   GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REFRESH_TOKEN
 *   GOOGLE_SHEETS_SPREADSHEET_ID
 *   (optional) GOOGLE_SHEETS_ENROLLED_TAB, GOOGLE_SHEETS_RESIGNED_TAB
 */
import { google } from "googleapis";

const ENROLLED_TAB = process.env.GOOGLE_SHEETS_ENROLLED_TAB || "Enrolled";
const RESIGNED_TAB = process.env.GOOGLE_SHEETS_RESIGNED_TAB || "Resigned";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

export interface WaitlistEntry {
  email: string;
  locale: string; // displayed UI locale (en | pl)
  browserLanguage: string; // raw browser language tag, e.g. "de-DE" (may be unsupported)
  userAgent: string;
  timestamp: string; // ISO-8601
}

/** Sheets client authenticated as the user via an OAuth2 refresh token. */
function getSheetsClient() {
  const oauth2 = new google.auth.OAuth2(
    requireEnv("GOOGLE_OAUTH_CLIENT_ID"),
    requireEnv("GOOGLE_OAUTH_CLIENT_SECRET"),
  );
  oauth2.setCredentials({
    refresh_token: requireEnv("GOOGLE_OAUTH_REFRESH_TOKEN"),
  });
  return google.sheets({ version: "v4", auth: oauth2 });
}

/**
 * Append one waitlist entry to the Enrolled tab:
 * [timestamp, email, displayedLocale, browserLanguage, userAgent].
 */
export async function appendWaitlistRow(entry: WaitlistEntry): Promise<void> {
  const spreadsheetId = requireEnv("GOOGLE_SHEETS_SPREADSHEET_ID");

  await getSheetsClient().spreadsheets.values.append({
    spreadsheetId,
    range: `${ENROLLED_TAB}!A:E`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [
        [
          entry.timestamp,
          entry.email,
          entry.locale,
          entry.browserLanguage,
          entry.userAgent,
        ],
      ],
    },
  });
}

/**
 * Move all rows matching `email` from the Enrolled tab to the Resigned tab
 * (data is preserved, not deleted). Idempotent: if the email isn't in Enrolled,
 * returns { removed: 0 }. Creates the Resigned tab if it doesn't exist yet.
 */
export async function unsubscribeEmail(
  email: string,
): Promise<{ removed: number }> {
  const spreadsheetId = requireEnv("GOOGLE_SHEETS_SPREADSHEET_ID");
  const sheets = getSheetsClient();

  // Map tab title → numeric sheetId (needed for row deletion).
  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets(properties(sheetId,title))",
  });
  const byTitle = new Map<string, number>();
  for (const s of meta.data.sheets ?? []) {
    const p = s.properties;
    if (p?.title != null && p.sheetId != null) byTitle.set(p.title, p.sheetId);
  }

  const enrolledId = byTitle.get(ENROLLED_TAB);
  if (enrolledId == null) {
    throw new Error(`Enrolled tab "${ENROLLED_TAB}" not found in spreadsheet.`);
  }

  // Find matching rows by email (column B), case-insensitive.
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${ENROLLED_TAB}!A:E`,
  });
  const rows = res.data.values ?? [];
  const target = email.trim().toLowerCase();
  const matches = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => String(row[1] ?? "").trim().toLowerCase() === target);

  if (matches.length === 0) return { removed: 0 };

  // Ensure the Resigned tab exists.
  if (!byTitle.has(RESIGNED_TAB)) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: RESIGNED_TAB } } }],
      },
    });
  }

  // Append matched rows to Resigned with a resignedAt timestamp (column F).
  const resignedAt = new Date().toISOString();
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${RESIGNED_TAB}!A:F`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: matches.map(({ row }) => [
        row[0] ?? "",
        row[1] ?? "",
        row[2] ?? "",
        row[3] ?? "",
        row[4] ?? "",
        resignedAt,
      ]),
    },
  });

  // Delete matched rows from Enrolled, bottom-up so indices stay valid.
  const requests = matches
    .map(({ index }) => index)
    .sort((a, b) => b - a)
    .map((index) => ({
      deleteDimension: {
        range: {
          sheetId: enrolledId,
          dimension: "ROWS",
          startIndex: index,
          endIndex: index + 1,
        },
      },
    }));
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: { requests },
  });

  return { removed: matches.length };
}
