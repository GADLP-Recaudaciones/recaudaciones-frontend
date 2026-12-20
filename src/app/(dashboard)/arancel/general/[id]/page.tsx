import { Box, Stack } from "@mui/material";

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";

import { DetalleArancelGeneral } from "@/features/aranceles/arancel-general/components/DetalleArancelGeneral";
import { obtenerArancelGeneralPorIdAction } from "@/features/aranceles/arancel-general/acciones";
import { BotonVolver } from "@/features/aranceles/comun/components/BotonVolver";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function ArancelGeneralDetallePage({ params }: Props) {
  await exigirPermiso(PERMISOS.arancelGeneralVer);

  const { id } = await params;

  const resultado = await obtenerArancelGeneralPorIdAction(id);

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Información del arancel general"
        subtitle={
          resultado.ok
            ? "Consulta la información general y los aranceles detalle asociados."
            : "No fue posible encontrar el arancel solicitado."
        }
      />

      <Box>
        <BotonVolver />
      </Box>

      {resultado.ok ? (
        <DetalleArancelGeneral datos={resultado.datos} />
      ) : (
        <Box>No se encontró el arancel solicitado.</Box>
      )}
    </Stack>
  );
}
