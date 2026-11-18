import { PageHeader } from "@/common/components/PageHeader";
import { AtencionTributariaWizard } from "@/features/tributaria/atencion/components/AtencionTributariaWizard";

export const instant = false;

export default function AtencionTributariaPage() {
  return (
    <>
      <PageHeader
        title="Atender en Tributaria"
        subtitle="Recorra la atención paso a paso y consulte qué falta para continuar."
      />
      <AtencionTributariaWizard />
    </>
  );
}
