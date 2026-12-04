import { Alert } from "@mui/material";
import {
  AccountBalanceOutlined,
  DashboardOutlined,
  ReceiptLongOutlined,
  ShieldOutlined,
  ViewModuleOutlined,
} from "@mui/icons-material";
import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";
import { nombreCompleto } from "@/features/seguridad/auth/contexto";
import { esModuloDeMenu } from "@/features/seguridad/comun/constantes";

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
    );

  const tarjetas = [
    ...modulosVisibles.map((modulo) => ({
      href: modulo.ruta,
      title: modulo.nombre,
      description: modulo.descripcion ?? modulo.ruta,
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

  return (
    <>
      <PageHeader
        title={`Hola, ${nombreCompleto(contexto.usuario)}`}
        subtitle="Estos son los módulos habilitados para tu perfil."
      />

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