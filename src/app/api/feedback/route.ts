import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE ?? process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, { auth: { persistSession: false } });
}

const TYPES = new Set(["sugestao", "critica", "elogio", "bug", "outro"]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message ?? "").trim();
    if (message.length < 3) {
      return NextResponse.json({ error: "Mensagem muito curta." }, { status: 400 });
    }
    const type = TYPES.has(String(body.type)) ? String(body.type) : "sugestao";
    const row = {
      name: String(body.name ?? "").trim().slice(0, 120) || null,
      email: String(body.email ?? "").trim().slice(0, 160) || null,
      type,
      message: message.slice(0, 4000),
      page: String(body.page ?? "").slice(0, 300) || null,
    };
    const { error } = await admin().from("feedback").insert(row);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
}
