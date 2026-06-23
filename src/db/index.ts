import "dotenv/config";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

// postgres.js com prepare:false é o setup recomendado p/ Supabase + serverless
// (transaction pooler 6543). Evita os erros intermitentes de prepared statement
// e de "password authentication failed" do node-postgres sob cold start.
const globalForDb = globalThis as unknown as {
  client?: ReturnType<typeof postgres>;
};

const client =
  globalForDb.client ??
  postgres(process.env.DATABASE_URL!, {
    prepare: false, // obrigatório p/ pooler Supabase
    ssl: "require",
    fetch_types: false, // handshake mínimo (evita round-trip extra no cold start)
    max: 5,
    idle_timeout: 20,
    connect_timeout: 15,
    max_lifetime: 60 * 30,
  });

globalForDb.client = client;

// pré-aquece a conexão durante o cold-start init (antes da 1ª request real),
// reduzindo o 500 intermitente na primeira chamada de uma instância fria.
void client`select 1`.catch(() => {});

export const db = drizzle(client, { schema });
