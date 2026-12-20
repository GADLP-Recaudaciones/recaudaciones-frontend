import { PageHeader } from "@/common/components/PageHeader";
import { AtencionTributariaWizard } from "@/features/tributaria/atencion/components/AtencionTributariaWizard";

export const instant = false;

export default async function AtencionTributariaPage({
  searchParams,
}: {
  searchParams: Promise<{ transmisionId?: string; nuevo?: string }>;
}) {
  const { transmisionId, nuevo } = await searchParams;
  return (
    <>
      <PageHeader
        title="Atender en Tributaria"
        subtitle="Recorra la atención paso a paso y consulte qué falta para continuar."
      />
      <AtencionTributariaWizard
        key={
          nuevo === "1"
            ? "atencion-nueva"
            : `atencion-${transmisionId ?? "nueva"}`
        }
        transmisionIdInicial={nuevo === "1" ? undefined : transmisionId}
        iniciarNuevo={nuevo === "1"}
      />
    </>
  );
}
