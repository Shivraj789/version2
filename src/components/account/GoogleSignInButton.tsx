"use client";

import React, { useEffect, useRef, useState } from "react";
import { Order, PublicCustomerAccount } from "@/types/ecommerce";

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "602152551161-ai6h656hjlihdlrontcr8tglk44p1aqf.apps.googleusercontent.com";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: Record<string, string | number | boolean>
          ) => void;
        };
        oauth2?: {
          initTokenClient: (cfg: {
            client_id: string;
            scope: string;
            callback: (res: { access_token?: string; error?: string }) => void;
          }) => { requestAccessToken: () => void };
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onSuccess: (customer: PublicCustomerAccount, orders: Order[], isNew?: boolean) => void;
  onError: (msg: string) => void;
}

export function GoogleSignInButton({ onSuccess, onError }: GoogleSignInButtonProps) {
  const btnRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const submitToBackend = async (payload: { credential?: string; access_token?: string }) => {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.customer) {
        onError(data.error || "Google authentication failed");
      } else {
        onSuccess(data.customer, data.orders || [], data.isNew);
      }
    } catch {
      onError("Network error verifying Google sign-in");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initGoogle = () => {
      if (!active || !window.google?.accounts?.id || !btnRef.current) return;
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          use_fedcm_for_prompt: false,
          callback: async (response) => {
            if (!response?.credential) {
              onError("Google Sign-In did not return a credential token.");
              return;
            }
            await submitToBackend({ credential: response.credential });
          },
        });

        btnRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(btnRef.current, {
          theme: "outline",
          size: "large",
          type: "standard",
          shape: "pill",
          text: "continue_with",
          width: 320,
        });
        setScriptReady(true);
      } catch {
        setScriptReady(false);
      }
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://accounts.google.com/gsi/client"]'
      );
      if (existing) {
        existing.addEventListener("load", initGoogle);
      } else {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = initGoogle;
        document.head.appendChild(script);
      }
    }

    return () => {
      active = false;
    };
  }, [onError, onSuccess]);

  const handlePopupFallback = () => {
    if (!window.google?.accounts?.oauth2) {
      onError("Google OAuth2 script not loaded yet. Please refresh or check ad-blockers.");
      return;
    }
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "openid email profile",
      callback: async (resp) => {
        if (resp.error || !resp.access_token) {
          onError(resp.error || "Google popup sign-in was cancelled.");
          return;
        }
        await submitToBackend({ access_token: resp.access_token });
      },
    });
    client.requestAccessToken();
  };

  return (
    <div className="space-y-2.5">
      <div className="flex justify-center">
        <div ref={btnRef} className="min-h-[44px] flex items-center justify-center" />
      </div>
      <button
        type="button"
        onClick={handlePopupFallback}
        disabled={busy}
        className="w-full py-2.5 px-4 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
      >
        {scriptReady ? "Or Sign In via Google Popup" : "Continue with Google"}
      </button>
      {busy && (
        <p className="text-xs text-center font-semibold text-brand-600">
          Verifying Google account &amp; loading your saved window...
        </p>
      )}
    </div>
  );
}
