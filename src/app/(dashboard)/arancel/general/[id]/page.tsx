import Link from "next/link";

import { Box } from "@mui/material";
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

  if (!resultado.ok) {
    return (
      <>
        <PageHeader
          title="Arancel general"
          subtitle="No fue posible encontrar el arancel solicitado."
        />

        <Box sx={{ mt: 2 }}>
          <Link
            href="/arancel/general"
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
            Volver a aranceles generales
          </Link>
        </Box>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Detalle del arancel general"
        subtitle="Consulta la información del arancel seleccionado."
      />

      <Box sx={{ mb: 3 }}>
        <Link
          href="/arancel/general"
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
          Volver a aranceles generales
        </Link>
      </Box>

      <DetalleArancelGeneral datos={resultado.datos} />
    </>
  );
}
