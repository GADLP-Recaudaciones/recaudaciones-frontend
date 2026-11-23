import Link from "next/link";

import { Box } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { DetalleArancel } from "@/features/aranceles/detalles/components/ArancelDetalle";
import { buscarArancelDetallePorIdAction } from "@/features/aranceles/detalles/acciones";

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

  if (!resultado.ok) {
    return (
      <>
        <PageHeader
          title="Detalle de arancel"
          subtitle="No fue posible encontrar el detalle solicitado."
        />

        <Box sx={{ mt: 2 }}>
          <Link
            href="/arancel/detalle"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              border: "1px solid #1976d2",
              borderRadius: "8px",
              color: "#1976d2",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: "0.875rem",
            }}
          >
            <ArrowBackIcon fontSize="small" />
            Volver a detalles de arancel
          </Link>
        </Box>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Detalle del arancel"
        subtitle="Consulta la información y los requisitos del arancel seleccionado."
      />

      <Box sx={{ mb: 3 }}>
        <Link
          href="/arancel/detalle"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 16px",
            border: "1px solid #1976d2",
            borderRadius: "8px",
            color: "#1976d2",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: "0.875rem",
          }}
        >
          <ArrowBackIcon fontSize="small" />
          Volver a detalles de arancel
        </Link>
      </Box>

      <DetalleArancel datos={resultado.datos} />
    </>
  );
}
