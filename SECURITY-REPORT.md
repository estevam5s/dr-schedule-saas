# Relatório de Segurança — Dr. Schedule / doutor-agenda (sistema-atendimentos-medicos)

**Data:** 2026-07-03 · **Escopo:** app Next.js 15 + better-auth + Drizzle/Postgres (Supabase) — uso autorizado, defensivo
**Alvo:** https://dr-schedule-saas.vercel.app · Supabase `mldmahixmcmtuupwueds`

## Sumário executivo

Encontrada e corrigida uma **vulnerabilidade CRÍTICA de dependência** no `better-auth` (a biblioteca
de autenticação do app) — que num SaaS médico com dados de pacientes é o achado mais relevante. Também
corrigidos 8 highs transitivos (via upgrade + overrides) e adicionados headers de segurança. Webhook
Stripe valida assinatura; sem segredos no histórico git. Retest confirmado.

| Antes | Depois |
|---|---|
| 1 CRÍTICA + 8 high + 11 moderate + 1 low; 6 findings de headers | 0 crítica, 1 high (sem fix), headers OK |

## Findings & correções

### 🔴 CRÍTICO — better-auth ≤1.6.1 (A06/A07) — ✅ CORRIGIDO
- **Evidência:** `better-auth@1.2.8` — múltiplas CVEs graves: **Open Redirect** no originCheck,
  **criação de API key SEM autenticação** (api-key plugin, GHSA-99h5-pjcv-gr6v), **bypass de 2FA**
  via cache de sessão (GHSA-xg6x-h9c9-2m83), aceite de `state` OAuth divergente sem PKCE, bypass de
  rate limit por rotação de prefixo IPv6, DoS. Num app de agendamento médico isso é acesso indevido a dados de pacientes.
- **Correção:** upgrade `better-auth@1.2.8 → ^1.6.23` + `drizzle-orm@0.44.1 → ^0.45.2` (alinha o peer
  e corrige CVE do drizzle). Build revalidado OK.

### ✅ Corrigido — 8 highs transitivos (A06)
- `defu`/`flatted`/`minimatch`/`picomatch`/`brace-expansion`/`tar` (ReDoS, prototype pollution, path
  traversal) → `overrides` para versões seguras. `npm audit`: 1 crítica+8 high → **1 high**.

### ✅ Corrigido — Headers de segurança ausentes (MÉDIO · A05)
- `next.config.ts` → `headers()` (CSP allowlist Supabase/Stripe, XFO, nosniff, Referrer/Permissions,
  HSTS) + `poweredByHeader:false`. Retest: 6 → 1 finding.

### ✅ OK — Webhook Stripe (A08) · Segredos
- `POST /api/stripe/webhook` sem assinatura → 400. Nenhum `sk_live`/`DATABASE_URL`/`service_role`
  rastreado ou no histórico git (5 ocorrências LOW = chaves públicas/falsos positivos).

### ⚠️ Residual — lodash ≤4.17.23 (HIGH · sem fix)
- lodash (transitivo) tem prototype pollution / code injection via `_.template`, mas **não há versão
  corrigida** (4.17.23 é a última; lib sem manutenção). Risco real baixo se o app não usa `_.template`
  com input não confiável. Monitorar; considerar remover a dependência que puxa lodash no futuro.

## Residual (aceito · LOW)
- CSP `unsafe-inline` (runtime Next sem nonce).

## Mapa OWASP 2021
A01 · A02 ✅ (HSTS) · A05 ✅ · A06 ✅ (better-auth/drizzle/transitivos) · A07 ✅ (auth CVEs) · A08 ✅
