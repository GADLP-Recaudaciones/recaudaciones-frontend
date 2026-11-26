import Link from "next/link";

import { Box, Button, Stack } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { ConfiguracionArancelCalculo } from "@/features/aranceles/arancel-calculo/components/ConfiguracionArancelCalculo";

interface Props {
  searchParams: Promise<{
    arancel_detalle_id?: string;
  }>;
}

export const instant = false;

export default async function ConfiguracionArancelCalculoPage({
  searchParams,
}: Props) {
  await exigirPermiso(PERMISOS.arancelCalculoVer);

  const { arancel_detalle_id } = await searchParams;

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Configuración de cálculo"
        subtitle="Consulta la configuración y los rangos de cálculo asociados al arancel seleccionado."
      />

      <Box>
        <Link href="/arancel/detalle">
          <Button variant="outlined" startIcon={<ArrowBackIcon />}>
            Volver a detalles de arancel
          </Button>
        </Link>
      </Box>

      {arancel_detalle_id ? (
        <ConfiguracionArancelCalculo arancelDetalleId={arancel_detalle_id} />
      ) : (
        <Box>No se proporcionó el identificador del detalle de arancel.</Box>
      )}
    </Stack>
  );
}
