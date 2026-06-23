"use client";

import dayjs from "dayjs";
import { FileText, Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { deleteMedicalRecord, upsertMedicalRecord } from "@/actions/upsert-medical-record";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Record = {
  id: string;
  content: string;
  diagnosis: string | null;
  prescription: string | null;
  doctorId: string | null;
  createdAt: Date;
};

export function MedicalRecordManager({
  patientId,
  records,
  doctors,
  emrLevel,
}: {
  patientId: string;
  records: Record[];
  doctors: { id: string; name: string }[];
  emrLevel: false | "basic" | "full";
}) {
  const [content, setContent] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [prescription, setPrescription] = useState("");
  const [doctorId, setDoctorId] = useState<string | undefined>(undefined);
  const full = emrLevel === "full";

  const upsert = useAction(upsertMedicalRecord, {
    onSuccess: () => {
      toast.success("Registro salvo no prontuário.");
      setContent("");
      setDiagnosis("");
      setPrescription("");
    },
    onError: () => toast.error("Erro ao salvar o registro."),
  });
  const del = useAction(deleteMedicalRecord, {
    onSuccess: () => toast.success("Registro removido."),
  });

  if (emrLevel === false) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <Lock className="text-muted-foreground h-8 w-8" />
          <p className="font-medium">Prontuário eletrônico não disponível no seu plano</p>
          <p className="text-muted-foreground text-sm">
            Faça upgrade para o Starter ou Pro para registrar a evolução clínica dos pacientes.
          </p>
          <Button asChild>
            <a href="/subscription">Ver planos</a>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const submit = () => {
    if (!content.trim()) {
      toast.error("Escreva a evolução clínica.");
      return;
    }
    upsert.execute({
      patientId,
      doctorId: doctorId ?? null,
      content,
      diagnosis: full ? diagnosis : undefined,
      prescription: full ? prescription : undefined,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      {/* Novo registro */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Plus className="h-4 w-4" /> Novo registro
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {doctors.length > 0 && (
            <Select value={doctorId} onValueChange={setDoctorId}>
              <SelectTrigger>
                <SelectValue placeholder="Médico responsável (opcional)" />
              </SelectTrigger>
              <SelectContent>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Evolução / anamnese da consulta..."
            className="border-input min-h-32 w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {full ? (
            <>
              <Input
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Diagnóstico / CID"
              />
              <textarea
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                placeholder="Prescrição..."
                className="border-input min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </>
          ) : (
            <p className="text-muted-foreground text-xs">
              💡 CID e prescrição estão disponíveis no plano <strong>Pro</strong>.
            </p>
          )}
          <Button className="w-full" onClick={submit} disabled={upsert.isExecuting}>
            {upsert.isExecuting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar registro"}
          </Button>
        </CardContent>
      </Card>

      {/* Histórico */}
      <div className="space-y-4">
        {records.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
              <FileText className="text-muted-foreground h-8 w-8" />
              <p className="text-muted-foreground">Nenhum registro no prontuário ainda.</p>
            </CardContent>
          </Card>
        ) : (
          records.map((r) => (
            <Card key={r.id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {dayjs(r.createdAt).format("DD/MM/YYYY HH:mm")}
                  {r.doctorId && (
                    <Badge variant="secondary" className="ml-2">
                      {doctors.find((d) => d.id === r.doctorId)?.name ?? "Médico"}
                    </Badge>
                  )}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => del.execute({ id: r.id, patientId })}
                >
                  <Trash2 className="text-muted-foreground h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="whitespace-pre-wrap">{r.content}</p>
                {r.diagnosis && (
                  <p>
                    <span className="text-muted-foreground">CID/Diagnóstico:</span> {r.diagnosis}
                  </p>
                )}
                {r.prescription && (
                  <div className="bg-muted rounded-md p-3">
                    <p className="text-muted-foreground mb-1 text-xs font-medium">Prescrição</p>
                    <p className="whitespace-pre-wrap">{r.prescription}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
