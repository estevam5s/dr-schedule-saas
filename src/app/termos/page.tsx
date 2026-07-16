import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Termos de Uso",
  description: "Termos de Uso do Doctor Schedule — regras de utilização da plataforma.",
};

const SECTIONS: { h: string; p: string }[] = [
  {
    h: "1. Aceitação dos termos",
    p: "Ao acessar e utilizar o Doctor Schedule, você concorda com estes Termos de Uso e com a nossa Política de Privacidade. Caso não concorde, não utilize a plataforma.",
  },
  {
    h: "2. Descrição do serviço",
    p: "O Doctor Schedule é um sistema de agendamento e gestão para clínicas e consultórios, incluindo agenda de profissionais, prontuário eletrônico, lembretes e relatórios. Podemos atualizar ou descontinuar recursos a qualquer momento.",
  },
  {
    h: "3. Cadastro e conta",
    p: "Você é responsável pelas informações fornecidas no cadastro e por manter a confidencialidade das suas credenciais. Notifique-nos imediatamente sobre qualquer uso não autorizado da sua conta.",
  },
  {
    h: "4. Uso adequado",
    p: "É proibido utilizar a plataforma para fins ilícitos, violar direitos de terceiros, tentar acessar áreas restritas ou comprometer a segurança e a disponibilidade do serviço.",
  },
  {
    h: "5. Dados de saúde e LGPD",
    p: "Tratamos dados pessoais e de saúde em conformidade com a Lei Geral de Proteção de Dados (LGPD). Os dados são utilizados exclusivamente para a prestação do serviço, com medidas técnicas e organizacionais de segurança. Consulte a Política de Privacidade para detalhes.",
  },
  {
    h: "6. Planos e pagamentos",
    p: "Alguns recursos podem exigir assinatura paga. Valores, ciclos de cobrança e condições de cancelamento são informados no momento da contratação e podem ser atualizados mediante aviso prévio.",
  },
  {
    h: "7. Limitação de responsabilidade",
    p: "O Doctor Schedule é fornecido “no estado em que se encontra”. Não nos responsabilizamos por decisões clínicas, perdas indiretas ou indisponibilidades causadas por fatores fora do nosso controle razoável.",
  },
  {
    h: "8. Alterações destes termos",
    p: "Podemos alterar estes Termos periodicamente. Mudanças relevantes serão comunicadas na plataforma. O uso continuado após as alterações implica concordância com a nova versão.",
  },
  {
    h: "9. Contato",
    p: "Dúvidas sobre estes Termos podem ser encaminhadas pelos canais de suporte da plataforma.",
  },
];

export default function TermosPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar ao início
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Termos de Uso</h1>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        Última atualização: {new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
      </p>
      <div className="mt-10 space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.h}>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{s.h}</h2>
            <p className="mt-2 leading-relaxed text-gray-600 dark:text-gray-300">{s.p}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
