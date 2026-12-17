import { Alert, Box, Stack, Typography } from "@mui/material";
import {
  AccountBalanceOutlined,
  DashboardOutlined,
  ReceiptLongOutlined,
  ShieldOutlined,
  ViewModuleOutlined,
} from "@mui/icons-material";
import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import LinkButton from "@/common/components/LinkButton";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";
import {
  nombreCompleto,
  puedePermiso,
} from "@/features/seguridad/auth/contexto";
import {
  esModuloDeMenu,
  PERMISOS,
} from "@/features/seguridad/comun/constantes";

/**
 * Módulo: Seguridad / Inicio
 * Archivo: (dashboard)/page.tsx
 *
 * Panel principal. Muestra SOLO los módulos operativos autorizados para
 * el usuario (lista blanca MODULOS_MENU) más el acceso a Seguridad si
 * corresponde. Usa los mismos íconos que el sidebar.
 */
export const instant = false;

const CODIGOS_SEGURIDAD = new Set([
  "SEGURIDAD",
  "USUARIOS",
  "ROLES",
  "MODULOS",
  "PERMISOS",
  "SESIONES",
  "UNIDADES_ORGANIZACIONALES",
  "UNIDAD_ORGANIZACIONAL",
]);

/**
 * Descripciones por defecto para los módulos operativos. Se usan como
 * fallback cuando `modulo.descripcion` viene nulo desde la BD, para
 * evitar mostrar la ruta cruda como texto descriptivo.
 *
 * Si en el futuro se cargan descripciones en `seguridad.modulo`, este
 * mapa queda como respaldo y no rompe nada.
 */
const DESCRIPCIONES_POR_DEFECTO: Record<string, string> = {
  ARANCELES: "Gestión de aranceles generales, tarifas y requisitos.",
  ARANCEL: "Gestión de aranceles generales, tarifas y requisitos.",
  CATALOGOS: "Catálogos compartidos, bancos, UFV y calendario.",
  TRAMITES: "Consulta y administración de trámites registrados.",
  TRAMITE: "Consulta y administración de trámites registrados.",
  TRAMITES_ARANCELES:
    "Atenciones de aranceles, liquidaciones y pagos por expediente.",
  TRAMITESVUT:
    "Atenciones de aranceles, liquidaciones y pagos por expediente.",
  TRAMITE_VUT:
    "Atenciones de aranceles, liquidaciones y pagos por expediente.",
  TRIBUTARIA:
    "Gestión tributaria de inmuebles, muebles y transmisiones.",
  RECAUDACIONES: "Control de recaudaciones y aplicación de pagos.",
  TESORERIA: "Tesorería y movimientos financieros.",
};

function iconoInicio(codigo: string): React.ReactNode {
  switch (codigo.trim().toUpperCase()) {
    case "CATALOGOS":
      return <ViewModuleOutlined fontSize="large" />;
    case "ARANCELES":
    case "TRIBUTARIA":
    case "RECAUDACIONES":
    case "TESORERIA":
      return <AccountBalanceOutlined fontSize="large" />;
    case "TRAMITES":
    case "TRAMITE_VUT":
    case "TRAMITES_ARANCELES":
    case "TRAMITESVUT":
      return <ReceiptLongOutlined fontSize="large" />;
    case "SEGURIDAD":
      return <ShieldOutlined fontSize="large" />;
    default:
      return <DashboardOutlined fontSize="large" />;
  }
}

function descripcionDeModulo(modulo: {
  codigo: string;
  descripcion: string | null;
}): string {
  const codigo = modulo.codigo.trim().toUpperCase();
  return (
    modulo.descripcion?.trim() ||
    DESCRIPCIONES_POR_DEFECTO[codigo] ||
    "Accede a las funcionalidades de este módulo."
  );
}

/** Traduce el código a un nombre amigable sin tocar la BD. */
function obtenerNombreModulo(modulo: { codigo: string; nombre: string }): string {
  const codigo = modulo.codigo.trim().toUpperCase();
  if (["TRAMITE_VUT", "TRAMITES_ARANCELES", "TRAMITESVUT"].includes(codigo)) {
    return "Liquidación de Aranceles";
  }
  
  if (codigo === "TRIBUTARIA") {
    return "Liquidación de Tributos";
  }
  return modulo.nombre;
}

export default async function Home() {
  const { contexto } = await exigirSesion();

  const tieneAccesoSeguridad = contexto.modulos.some((modulo) => {
    const codigo = modulo.codigo.trim().toUpperCase();
    return (
      modulo.ruta.startsWith("/seguridad") || CODIGOS_SEGURIDAD.has(codigo)
    );
  });

  const modulosVisibles = contexto.modulos
    .filter((modulo) => esModuloDeMenu(modulo.codigo))
    .filter(
      (modulo, indice, lista) =>
        lista.findIndex(
          (otro) =>
            otro.codigo.trim().toUpperCase() ===
            modulo.codigo.trim().toUpperCase(),
        ) === indice,
    ).filter(
      (modulo, indice, lista) =>
        lista.findIndex(
          (otro) =>
            obtenerNombreModulo(otro).toUpperCase() ===
            obtenerNombreModulo(modulo).toUpperCase(),
        ) === indice,
    );

  const tarjetas = [
    ...modulosVisibles.map((modulo) => ({
      href: modulo.ruta,
      title: obtenerNombreModulo(modulo),
      description: descripcionDeModulo(modulo),
      icon: iconoInicio(modulo.codigo),
    })),
    ...(tieneAccesoSeguridad
      ? [
          {
            href: "/seguridad",
            title: "Seguridad",
            description: "Usuarios, roles, permisos, módulos y sesiones.",
            icon: iconoInicio("SEGURIDAD"),
          },
        ]
      : []),
  ];

  const codigosAtencionArancel = new Set([
    "TRAMITES_ARANCELES",
    "TRAMITESVUT",
    "TRAMITE_VUT",
  ]);
  const tieneAtencionArancel = modulosVisibles.some((modulo) =>
    codigosAtencionArancel.has(modulo.codigo.trim().toUpperCase()),
  );
  const tieneModuloTramites = modulosVisibles.some(
    (modulo) => modulo.codigo.trim().toUpperCase() === "TRAMITES",
  );
  const accesosRapidos: { href: string; label: string }[] = [
    ...(tieneAtencionArancel
      ? [{ href: "/tramite-aranceles/atencion", label: "Iniciar atención" }]
      : []),
    ...(tieneModuloTramites && puedePermiso(contexto, PERMISOS.pagoVer)
      ? [{ href: "/tramites/pagos", label: "Consultar pagos" }]
      : []),
    ...(puedePermiso(contexto, PERMISOS.transmisionVer)
      ? [{ href: "/tributaria/transmision", label: "Transmisiones" }]
      : []),
    ...(tieneAtencionArancel &&
    puedePermiso(contexto, PERMISOS.tramiteArancelTramiteVer)
      ? [{ href: "/tramite-aranceles/reportes", label: "Reportes" }]
      : []),
  ];

  return (
    <>
      <PageHeader
        title={`Hola, ${nombreCompleto(contexto.usuario)}`}
        subtitle="Accesos y módulos habilitados para tu perfil."
        documentTitle="Inicio"
      />

      {accesosRapidos.length > 0 ? (
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="subtitle2"
            color="text.secondary"
            sx={{ mb: 1 }}
          >
            Accesos frecuentes
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ flexWrap: "wrap" }}
          >
            {accesosRapidos.map((acceso) => (
              <LinkButton
                key={acceso.href}
                href={acceso.href}
                variant="outlined"
                sx={{ minHeight: { xs: 44, sm: 40 } }}
              >
                {acceso.label}
              </LinkButton>
            ))}
          </Stack>
        </Box>
      ) : null}

      {tarjetas.length === 0 ? (
        <Alert severity="info">
          Tu usuario no tiene módulos operativos asignados. Solicita a un
          administrador que te asigne un rol con permisos.
        </Alert>
      ) : (
        <DashboardCardGrid items={tarjetas} />
      )}
    </>
  );
}