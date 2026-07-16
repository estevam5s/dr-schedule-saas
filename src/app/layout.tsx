import "./globals.css";
import ChatWidgetMount from "@/components/ChatWidgetMount";
import { ScrollFX } from "@/components/scroll-fx";

import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { CookieConsent } from "@/components/cookie-consent";
import { getBrandSettings } from "@/lib/brand-settings";
import { ReactQueryProvider } from "@/providers/react-query";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: {
    absolute: "",
    default: "Doctor Schedule - Sistema de Agendamento",
    template: "Doctor Schecule - %s",
  },
  description:
    "Doctor Schedule é o sistema completo para clínicas e consultórios: agendamento online, prontuário eletrônico, lembretes automáticos e relatórios — ágil, seguro e em conformidade com a LGPD.",
  metadataBase: new URL("https://dr-schedule-saas.vercel.app"),
  applicationName: "Doctor Schedule",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/brand-logo.png", shortcut: "/brand-logo.png", apple: "/brand-logo.png" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://dr-schedule-saas.vercel.app",
    siteName: "Doctor Schedule",
    title: "Doctor Schedule — Sistema de Agendamento para Clínicas",
    description:
      "Agendamento online, prontuário eletrônico, lembretes automáticos e relatórios para clínicas e consultórios. Seguro e em conformidade com a LGPD.",
    images: [
      {
        url: "/brand-logo.png",
        width: 1200,
        height: 630,
        alt: "Doctor Schedule — Sistema de Agendamento",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Doctor Schedule — Sistema de Agendamento para Clínicas",
    description:
      "Agendamento online, prontuário eletrônico e lembretes automáticos para a sua clínica.",
    images: ["/brand-logo.png"],
  },
  keywords: [
    "agendamento de consultas",
    "gestão de clínic",
    "controle de agenda de médicos e pacientes",
    "saas",
    "software como serviço",
    "plataforma online",
    "gestão de consultório",
    "gestão de clínica",
    "agenda médica",
    "sistema médico",
    "consultório digital",
    "médicos",
    "pacientes",
    "agendamento online",
    "controle de consultas",
    "faturamento médico",
    "assinatura",
    "plano de assinatura",
    "gestão de pacientes",
    "gestão de médicos",
    "clínica médica",
    "consultório",
    "tecnologia em saúde",
    "healthtech",
    "produtividade médica",
    "organização de agenda",
    "confirmação de consulta",
    "notificações de consulta",
    "suporte ao paciente",
    "dashboard médico",
    "relatórios médicos",
    "segurança de dados",
    "LGPD",
    "prontuário eletrônico",
  ],
  authors: [
    { name: "Estevam Souza", url: "https://www.linkium.me" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const brand = await getBrandSettings();
  const brandVars = `:root{--logo-site:${brand.logo_site_px}px;--logo-login:${brand.logo_login_px}px;--logo-dashboard:${brand.logo_dashboard_px}px;--logo-admin:${brand.logo_admin_px}px;}`;
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${poppins.variable} antialiased`}>
        <style dangerouslySetInnerHTML={{ __html: brandVars }} />
        <ScrollFX />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ReactQueryProvider>
            <NuqsAdapter>{children}</NuqsAdapter>
          </ReactQueryProvider>
          <Toaster richColors position="bottom-center" theme="light" />
        </ThemeProvider>
      <ChatWidgetMount appName="Dr. Schedule" accent="#0ea5e9" />
        <CookieConsent /></body>
    </html>
  );
}
