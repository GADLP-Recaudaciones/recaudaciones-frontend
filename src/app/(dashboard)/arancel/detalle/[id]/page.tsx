import { Box, Stack } from "@mui/material";

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";

import { DetalleArancel } from "@/features/aranceles/detalles/components/ArancelDetalle";
import { buscarArancelDetallePorIdAction } from "@/features/aranceles/detalles/acciones";
import { BotonVolver } from "@/features/aranceles/comun/components/BotonVolver";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function ArancelDetallePage({ params }: Props) {
  await exigirPermiso(PERMISOS.arancelDetalleVer);

  const { id } = await params;

  const resultado = await buscarArancelDetallePorIdAction(id);

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Detalle del arancel"
        subtitle={
          resultado.ok
            ? "Consulta la informacion y los requisitos del arancel seleccionado."
            : "No fue posible encontrar el detalle solicitado."
        }
      />

      <Box>
        <BotonVolver />
      </Box>

      {resultado.ok ? (
        <DetalleArancel datos={resultado.datos} />
      ) : (
        <Box>No se encontro el arancel solicitado.</Box>
      )}
    </Stack>
  );
}
