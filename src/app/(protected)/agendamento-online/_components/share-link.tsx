"use client";

import { Copy, ExternalLink, Lock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ShareLink({ link, enabled }: { link: string; enabled: boolean }) {
  if (!enabled) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <Lock className="text-muted-foreground h-8 w-8" />
          <p className="font-medium">Agendamento online não disponível no seu plano</p>
          <p className="text-muted-foreground text-sm">
            Faça upgrade para o Starter, Pro ou Enterprise para liberar o agendamento online.
          </p>
          <Button asChild>
            <a href="/subscription">Ver planos</a>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Seu link de agendamento</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input readOnly value={link} />
          <Button
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(link);
              toast.success("Link copiado!");
            }}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button asChild>
            <a href={link} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>
        <p className="text-muted-foreground text-sm">
          Coloque esse link no seu Instagram, Google Meu Negócio, WhatsApp ou site. O paciente
          escolhe o médico, a data e o horário disponível — e a consulta cai direto na sua agenda.
        </p>
      </CardContent>
    </Card>
  );
}
