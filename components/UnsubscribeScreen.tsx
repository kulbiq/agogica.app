"use client";

import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";
import styles from "./UnsubscribeScreen.module.css";

type Status = "idle" | "working" | "success" | "error";

export default function UnsubscribeScreen({
  dict,
  email,
  token,
  valid,
}: {
  dict: Dictionary;
  email: string;
  token: string;
  valid: boolean;
}) {
  const u = dict.unsubscribe;
  const [status, setStatus] = useState<Status>("idle");

  async function onConfirm() {
    setStatus("working");
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token }),
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link href="/" className={styles.wordmark}>
          {SITE_NAME}
        </Link>

        {!valid ? (
          <>
            <h1 className={styles.h1}>{u.invalidHeading}</h1>
            <p className={styles.body}>{u.invalidBody}</p>
          </>
        ) : status === "success" ? (
          <>
            <h1 className={styles.h1}>{u.successHeading}</h1>
            <p className={styles.body}>{u.successBody}</p>
          </>
        ) : (
          <>
            <h1 className={styles.h1}>{u.heading}</h1>
            <p className={styles.body}>{u.body}</p>
            <p className={styles.email}>{email}</p>
            {status === "error" && <p className={styles.error}>{u.errorBody}</p>}
            <button
              type="button"
              className={styles.btn}
              onClick={onConfirm}
              disabled={status === "working"}
            >
              {status === "working" ? u.working : u.confirm}
            </button>
          </>
        )}

        <Link href="/" className={styles.back}>
          ← {u.back}
        </Link>
      </div>
    </div>
  );
}
