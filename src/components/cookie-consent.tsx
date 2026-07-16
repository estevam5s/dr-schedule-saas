"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";

const KEY = "dr-schedule-cookie-consent";

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      /* ignore */
    }
  }, []);

  const decide = (value: "accepted" | "essential") => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[9998] p-3 sm:p-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-gray-200 bg-white/95 p-4 shadow-xl backdrop-blur sm:flex-row sm:items-center dark:border-gray-700 dark:bg-gray-900/95">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/15">
          <Cookie className="h-5 w-5" />
        </span>
        <div className="flex-1 text-sm text-gray-600 dark:text-gray-300">
          <p className="font-medium text-gray-900 dark:text-white">Nós respeitamos a sua privacidade</p>
          <p className="mt-0.5">
            Usamos cookies para melhorar sua experiência e analisar o uso do site, em conformidade com a
            LGPD. Veja nossa{" "}
            <Link href="/privacy" className="font-medium text-blue-600 hover:underline">
              Política de Privacidade
            </Link>{" "}
            e{" "}
            <Link href="/termos" className="font-medium text-blue-600 hover:underline">
              Termos de Uso
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => decide("essential")}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Só essenciais
          </button>
          <button
            onClick={() => decide("accepted")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <ShieldCheck className="h-4 w-4" /> Aceitar
          </button>
        </div>
      </div>
    </div>
  );
}
