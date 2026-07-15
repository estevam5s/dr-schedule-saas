<div align="center">

<img src="public/brand-logo.png" alt="Dr. Schedule" width="130" />

# Dr. Schedule — Agendamento e Gestão para Clínicas

**Agenda de médicos e pacientes, agendamento online público, lembretes automáticos e assinatura — gestão de clínicas moderna, com login Google e trial demo.**

O **Dr. Schedule** é um SaaS de **agendamento e gestão para clínicas**: organiza **médicos**, **pacientes** e **consultas**, oferece **agendamento online público** (o paciente marca sozinho), envia **lembretes automáticos** (cron) e cobra por **assinatura** — com autenticação por e-mail e **Google**, trial demo e painel administrativo.

🔗 **Produção:** [dr-schedule-saas.vercel.app](https://dr-schedule-saas.vercel.app)

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind_CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Radix_UI](https://img.shields.io/badge/Radix_UI-161618?style=for-the-badge&logo=radixui&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Deploy_Vercel](https://img.shields.io/badge/Deploy_Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## 🎯 O que é o Dr. Schedule

Uma plataforma de **agenda clínica** com página de **agendamento online** para o paciente, lembretes automáticos e gestão de médicos/consultas — reduzindo faltas e trabalho de recepção.

## 👥 Para quem serve

- **Clínicas e consultórios** que querem agenda organizada.
- Profissionais que oferecem **agendamento online** ao paciente.
- Quem quer **lembretes automáticos** para reduzir no-show.

## ✨ Funcionalidades

- **Agendamento online público** — o paciente marca sozinho (`/api/public/available-times`, `/api/public/book`)
- **Médicos e pacientes** — (`/(protected)/patients`, cadastro de profissionais)
- **Consultas** — agenda e status (`/(protected)/appointments`, `/(protected)/agendamento-online`)
- **Lembretes automáticos** — via cron (`/api/cron/reminders`)
- **Login Google** — OAuth + trial demo (`/api/auth/[...all]`, `update-demo-status`)
- **Assinatura** — (`/(protected)/subscription`, Stripe)
- **Admin** — (`/(protected)/admin`)

## 🔔 Agendamento online & lembretes

O paciente consulta horários (`/api/public/available-times`) e marca (`/api/public/book`) sem login. Um **cron** (`/api/cron/reminders`) dispara lembretes automáticos para reduzir faltas.

## 🧰 Stack tecnológica

- **Next.js** (App Router) · **React** · **TypeScript**
- **Tailwind CSS** + **Radix UI**
- **Supabase** (Postgres, Auth incl. Google) — ou better-auth
- **Stripe** (assinaturas) · cron (lembretes) · **Vercel**

## 🧭 Rotas principais

- **Público**: `/`, `/authentication`, `/new-subscription`, `/terms`, `/privacy`, `/2fa`
- **Protegido**: `/dashboard`, `/patients`, `/appointments`, `/agendamento-online`, `/clinic-form`, `/subscription`, `/admin`
- **API**: `/api/public/available-times`, `/api/public/book`, `/api/cron/reminders`, `/api/auth/[...all]`, `/api/auth/update-demo-status`, `/api/stripe/webhook`, `/api/admin`

## 🔐 Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
CRON_SECRET=...
```

## ▶️ Como rodar localmente

```bash
npm install\ncp .env.example .env.local   # preencha as variáveis\nnpm run dev
```

## 📜 Scripts

| Script | Ação |\n|---|---|\n| `npm run dev` | desenvolvimento |\n| `npm run build` | build de produção |\n| `npm run start` | sobe o build |\n| `npm run lint` | lint |

## 🛡️ Segurança

- Autenticação e isolamento de dados por conta (RLS no Supabase).\n- Webhooks de pagamento assinados; chave `service_role` restrita ao servidor.\n- 2FA quando disponível e boas práticas de headers/CSP.

## 🗺️ Roadmap

- Confirmação por WhatsApp
- Teleconsulta integrada
- Fila de espera e encaixe
- Multi-unidade

## 📄 Licença

Projeto proprietário. Todos os direitos reservados ao autor.

---

<div align="center">
Feito com ❤ · <a href="https://dr-schedule-saas.vercel.app">dr-schedule-saas.vercel.app</a>
</div>
