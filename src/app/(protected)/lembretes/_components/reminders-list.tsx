"use client";

import dayjs from "dayjs";
import { BellRing } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Item = {
  id: string;
  status: string;
  channel: string;
  scheduledFor: Date;
  sentAt: Date | null;
  patientName: string;
  doctorName: string;
  appointmentDate: Date | null;
};

const STATUS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" }> =
  {
    pending: { label: "Agendado", variant: "secondary" },
    sent: { label: "Enviado", variant: "default" },
    failed: { label: "Falhou", variant: "destructive" },
    skipped: { label: "Ignorado", variant: "secondary" },
  };

export function RemindersList({ items }: { items: Item[] }) {
  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
          <BellRing className="text-muted-foreground h-8 w-8" />
          <p className="text-muted-foreground">
            Nenhum lembrete ainda. Eles são criados automaticamente quando você agenda uma consulta.
          </p>
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Paciente</TableHead>
              <TableHead>Médico</TableHead>
              <TableHead>Consulta</TableHead>
              <TableHead>Lembrete em</TableHead>
              <TableHead>Canal</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((i) => {
              const s = STATUS[i.status] ?? STATUS.pending;
              return (
                <TableRow key={i.id}>
                  <TableCell className="font-medium">{i.patientName}</TableCell>
                  <TableCell>{i.doctorName}</TableCell>
                  <TableCell>
                    {i.appointmentDate ? dayjs(i.appointmentDate).format("DD/MM/YYYY HH:mm") : "—"}
                  </TableCell>
                  <TableCell>{dayjs(i.scheduledFor).format("DD/MM/YYYY HH:mm")}</TableCell>
                  <TableCell className="capitalize">{i.channel}</TableCell>
                  <TableCell>
                    <Badge variant={s.variant}>{s.label}</Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
