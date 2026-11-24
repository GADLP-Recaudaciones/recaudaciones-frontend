import Link from "next/link";

import { Box, Button, Stack } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";

import { DetalleArancelGeneral } from "@/features/aranceles/arancel-general/components/DetalleArancelGeneral";
import { obtenerArancelGeneralPorIdAction } from "@/features/aranceles/arancel-general/acciones";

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
        title="Detalle del arancel general"
        subtitle={
          resultado.ok
            ? "Consulta la información del arancel seleccionado."
            : "No fue posible encontrar el arancel solicitado."
        }
      />

      <Box>
        <Link href="/arancel/general">
          <Button variant="outlined" startIcon={<ArrowBackIcon />}>
            Volver a aranceles generales
          </Button>
        </Link>
      </Box>

      {resultado.ok ? (
        <DetalleArancelGeneral datos={resultado.datos} />
      ) : (
        <Box>No se encontró el arancel solicitado.</Box>
      )}
    </Stack>
  );
}
