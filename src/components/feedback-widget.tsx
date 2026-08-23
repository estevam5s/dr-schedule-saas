"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { MessageSquarePlus, X, Send, CheckCircle2, Loader2 } from "lucide-react";

const TYPES = [
  { v: "sugestao", label: "Sugestão" },
  { v: "elogio", label: "Elogio" },
  { v: "critica", label: "Crítica" },
  { v: "bug", label: "Problema" },
];

export function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("sugestao");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(false);
  const [enter, setEnter] = useState(false);
  useEffect(() => {
    setMounted(true);
    let dismissed = false;
    try { dismissed = !!localStorage.getItem("feedback-dismissed"); } catch {}
    if (dismissed) return;
    const t = setTimeout(() => { setShow(true); setTimeout(() => setEnter(true), 60); }, 4000);
    return () => clearTimeout(t);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 3) return;
    setState("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          message,
          name,
          email,
          page: typeof window !== "undefined" ? window.location.pathname : "",
        }),
      });
      setState(res.ok ? "done" : "error");
      if (res.ok) {
        setMessage("");
        setName("");
        setEmail("");
        setTimeout(() => { setOpen(false); setState("idle"); }, 1800);
      }
    } catch {
      setState("error");
    }
  }

  if (!mounted || !show) return null;

  return createPortal(
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Enviar feedback"
        className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-transform hover:scale-105 active:scale-95"
      >
        <MessageSquarePlus className="h-4 w-4" /> Feedback
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={() => state !== "sending" && setOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Envie seu feedback</h2>
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Sugestões, críticas ou elogios — queremos ouvir você.</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Fechar" className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                <X className="h-5 w-5" />
              </button>
            </div>

            {state === "done" ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                <p className="font-semibold text-gray-900 dark:text-white">Obrigado pelo seu feedback!</p>
                <p className="text-sm text-gray-500">Sua mensagem foi enviada para a equipe.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {TYPES.map((t) => (
                    <button
                      type="button"
                      key={t.v}
                      onClick={() => setType(t.v)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${type === t.v ? "bg-blue-600 text-white" : "border border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={4}
                  placeholder="Escreva sua mensagem..."
                  className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome (opcional)" className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="E-mail (opcional)" className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                </div>
                {state === "error" && <p className="text-sm text-red-500">Não foi possível enviar. Tente novamente.</p>}
                <button
                  type="submit"
                  disabled={state === "sending" || message.trim().length < 3}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                >
                  {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Enviar feedback
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
