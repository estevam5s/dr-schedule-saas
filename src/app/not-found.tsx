import Link from "next/link";
import { Home, Search, ArrowLeft } from "lucide-react";

export const metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-white to-blue-50 px-6 text-center dark:from-gray-950 dark:to-gray-900">
      <p className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-7xl font-black tracking-tight text-transparent sm:text-8xl">
        404
      </p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
        Página não encontrada
      </h1>
      <p className="mt-3 max-w-md text-gray-500 dark:text-gray-400">
        A página que você procura não existe, foi movida ou o endereço está incorreto.
        Vamos te levar de volta ao caminho certo.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-colors hover:bg-blue-700"
        >
          <Home className="h-4 w-4" /> Voltar ao início
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          <Search className="h-4 w-4" /> Ir para o painel
        </Link>
      </div>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-blue-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Página inicial
      </Link>
    </main>
  );
}
