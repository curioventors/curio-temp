"use client";

import React, { useEffect, useRef } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase-client";

type GoogleApi = {
  accounts: {
    id: {
      initialize: (options: Record<string, unknown>) => void;
      renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

// The Client ID is public (it is visible in every Google sign-in request). The secret is not used here.
const CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "1062337081186-dbiqlm6k7smi4e4rkaip9jokctijvm28.apps.googleusercontent.com";

export function GoogleSignInButton({
  text,
  onError,
}: {
  text: "continue_with" | "signup_with";
  onError: (message: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const setup = async () => {
      const google = (window as unknown as { google?: GoogleApi }).google;
      const supabase = getSupabaseBrowserClient();
      if (cancelled || !google || !box.current) return;
      if (!supabase) return onError("Google Sign-In is not configured yet.");

      // Google gets the hashed nonce and Supabase the original, which stops token replay.
      const nonce = crypto.randomUUID();
      const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce));
      const hashed = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
      if (cancelled || !box.current) return;

      google.accounts.id.initialize({
        client_id: CLIENT_ID,
        nonce: hashed,
        callback: async ({ credential }: { credential: string }) => {
          const { error } = await supabase.auth.signInWithIdToken({
            provider: "google",
            token: credential,
            nonce,
          });
          if (error) onError(error.message);
          else window.location.assign("/account");
        },
      });
      google.accounts.id.renderButton(box.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text,
        width: Math.min(box.current.offsetWidth || 320, 400),
      });
    };

    const src = "https://accounts.google.com/gsi/client";
    let script = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = src;
      script.async = true;
      document.head.appendChild(script);
    }
    if ((window as unknown as { google?: GoogleApi }).google) setup();
    else script.addEventListener("load", setup);

    return () => {
      cancelled = true;
      script?.removeEventListener("load", setup);
    };
  }, [text, onError]);

  return <div ref={box} className="mb-6 flex min-h-[44px] w-full justify-center" />;
}
