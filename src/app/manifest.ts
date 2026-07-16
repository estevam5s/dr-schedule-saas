import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Doctor Schedule — Sistema de Agendamento",
    short_name: "Dr Schedule",
    description: "Gerencie as consultas da sua clínica de forma ágil e segura.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1220",
    theme_color: "#2563eb",
    lang: "pt-BR",
    orientation: "portrait-primary",
    icons: [
      { src: "/brand-logo.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand-logo.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand-logo.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
