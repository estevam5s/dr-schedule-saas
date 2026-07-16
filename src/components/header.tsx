"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

import { ModeToggle } from "@/components/mode-toggle";
import { authClient } from "@/lib/auth-client";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const session = authClient.useSession();
  const authed = !!session.data?.user;
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMenuOpen]);
  return (
    <header className="dark:bg-card/80 fixed top-0 z-50 w-full border-b border-gray-200/20 bg-white/90 shadow-sm backdrop-blur-md">
      <nav className="container mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/">
          <img src="/brand-logo.png" alt="dr.schedule" style={{ height: "var(--logo-site, 2.5rem)", width: "var(--logo-site, 2.5rem)" }} className="rounded-lg object-contain" />
        </Link>

        <div className="hidden items-center space-x-8 md:flex">
          <a
            href="#recursos"
            className="dark:hover:text-primary font-semibold text-gray-700 transition-colors hover:text-blue-600 dark:text-white"
          >
            Recursos
          </a>
          <a
            href="#beneficios"
            className="dark:hover:text-primary font-semibold text-gray-700 transition-colors hover:text-blue-600 dark:text-white"
          >
            Benefícios
          </a>
          <a
            href="#depoimentos"
            className="dark:hover:text-primary font-semibold text-gray-700 transition-colors hover:text-blue-600 dark:text-white"
          >
            Depoimentos
          </a>
          <a
            href="#contato"
            className="dark:hover:text-primary font-semibold text-gray-700 transition-colors hover:text-blue-600 dark:text-white"
          >
            Contato
          </a>
          {authed ? (
            <Link href="/dashboard">
              <button className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-semibold text-white transition-all duration-300 hover:cursor-pointer hover:shadow-lg">
                Dashboard
              </button>
            </Link>
          ) : (
            <>
              <Link href="/authentication">
                <span className="dark:hover:text-primary cursor-pointer font-semibold text-gray-700 transition-colors hover:text-blue-600 dark:text-white">
                  Entrar
                </span>
              </Link>
              <Link href="/authentication?mode=signup">
                <button className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-semibold text-white transition-all duration-300 hover:cursor-pointer hover:shadow-lg">
                  Começar Agora
                </button>
              </Link>
            </>
          )}
          <ModeToggle />
        </div>

        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="rounded-lg p-2 hover:bg-gray-100 md:hidden"
        >
          {isMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </nav>

      {/* Mobile Menu FULL-SCREEN (ocupa a tela toda) */}
      {isMenuOpen && (
        <div className="dark:bg-card fixed inset-0 z-50 flex min-h-dvh w-full flex-col bg-white px-6 py-4 md:hidden">
          <div className="flex items-center justify-between">
            <Link href="/" onClick={() => setIsMenuOpen(false)}>
              <img src="/brand-logo.png" alt="dr.schedule" style={{ height: "var(--logo-site, 2.25rem)", width: "var(--logo-site, 2.25rem)" }} className="rounded-lg object-contain" />
            </Link>
            <button onClick={() => setIsMenuOpen(false)} aria-label="Fechar menu" className="grid size-12 place-items-center rounded-full text-gray-700 hover:bg-gray-100 dark:text-white">
              <X className="h-8 w-8" strokeWidth={2.5} />
            </button>
          </div>
          <div className="flex flex-1 flex-col justify-between pb-8 pt-14">
            <nav className="flex flex-col gap-8">
              {[["#recursos", "Recursos"], ["#beneficios", "Benefícios"], ["#depoimentos", "Depoimentos"], ["#contato", "Contato"]].map(([href, label]) => (
                <a key={href} href={href} onClick={() => setIsMenuOpen(false)} className="text-4xl font-semibold leading-none text-gray-900 transition-opacity hover:opacity-70 dark:text-white">
                  {label}
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-3">
              {authed ? (
                <Link href="/dashboard" onClick={() => setIsMenuOpen(false)} className="flex h-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-xl font-semibold text-white">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/authentication" onClick={() => setIsMenuOpen(false)} className="flex h-14 items-center justify-center rounded-2xl border border-gray-200 text-lg font-medium text-gray-700 dark:border-white/15 dark:text-white">
                    Entrar
                  </Link>
                  <Link href="/authentication?mode=signup" onClick={() => setIsMenuOpen(false)} className="flex h-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-xl font-semibold text-white">
                    Começar Agora
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
