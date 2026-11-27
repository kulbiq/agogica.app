"use client";

import NextError from "next/error";
import { useEffect } from "react";
import { captureError } from "@/lib/analytics";

/** Last resort when the root layout itself fails: report it, show Next's default page. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    captureError(error, error.digest ? { digest: error.digest } : undefined);
  }, [error]);
  return (
    // global-error replaces the root layout, so it brings its own html/body.
    <html lang="en">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
