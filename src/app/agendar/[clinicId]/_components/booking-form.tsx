"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Doctor = { id: string; name: string; specialty: string; priceInCents: number };
type Slot = { value: string; available: boolean; label: string };

const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function BookingForm({ clinicId, doctors }: { clinicId: string; doctors: Doctor[] }) {
  const [doctorId, setDoctorId] = useState<string | undefined>();
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [time, setTime] = useState<string | undefined>();
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", sex: "male" });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setTime(undefined);
    setSlots([]);
    if (!doctorId || !date) return;
    setLoadingSlots(true);
    fetch("/api/public/available-times", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clinicId, doctorId, date }),
    })
      .then((r) => r.json())
      .then((d) => setSlots(d.times || []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [doctorId, date, clinicId]);

  const submit = async () => {
    if (!doctorId || !date || !time || !form.name || !form.email || !form.phone) {
      toast.error("Preencha todos os campos.");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/public/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clinicId, doctorId, date, time, ...form }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (res.ok) setDone(true);
    else toast.error(data.error || "Erro ao agendar.");
  };

  if (done) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <CheckCircle2 className="h-12 w-12 text-green-600" />
          <h2 className="text-xl font-bold">Consulta agendada!</h2>
          <p className="text-muted-foreground">
            Você receberá um lembrete antes da consulta. Em caso de dúvidas, entre em contato com a
            clínica.
          </p>
        </CardContent>
      </Card>
    );
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <Card>
      <CardContent className="space-y-5 pt-6">
        <Field label="Médico / especialidade">
          <Select value={doctorId} onValueChange={setDoctorId}>
            <SelectTrigger>
              <SelectValue placeholder="Escolha o profissional" />
            </SelectTrigger>
            <SelectContent>
              {doctors.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name} — {d.specialty} ({brl(d.priceInCents)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Data">
          <Input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>

        {doctorId && date && (
          <Field label="Horário">
            {loadingSlots ? (
              <div className="text-muted-foreground flex items-center gap-2 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" /> Carregando horários...
              </div>
            ) : slots.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Sem horários nesta data. Tente outro dia.
              </p>
            ) : (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {slots.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setTime(s.value)}
                    className={`rounded-md border px-2 py-1.5 text-sm transition ${
                      time === s.value
                        ? "bg-primary border-primary text-white"
                        : s.available
                          ? "hover:bg-accent"
                          : "text-muted-foreground cursor-not-allowed opacity-40"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </Field>
        )}

        <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
          <Field label="Seu nome">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="WhatsApp / telefone">
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="(11) 99999-9999"
            />
          </Field>
          <Field label="E-mail">
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <Field label="Sexo">
            <Select value={form.sex} onValueChange={(v) => setForm({ ...form, sex: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Masculino</SelectItem>
                <SelectItem value="female">Feminino</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Button className="w-full" onClick={submit} disabled={submitting || !time}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmar agendamento"}
        </Button>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
