import { PageHeader } from "@/common/components/PageHeader";
import { CalculadoraTributaria } from "@/features/tributaria/calculo-tributario/components/CalculadoraTributaria";

export default function CalculadoraTributariaPage() {
  return (
    <>
      <PageHeader
        title="Calculadora tributaria"
        subtitle="Obtenga una simulación referencial del impuesto según el trámite, la alícuota y las bases imponibles."
      />
      <CalculadoraTributaria />
    </>
  );
}
