import { Alert } from "@mui/material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";
import { nombreCompleto } from "@/features/seguridad/auth/contexto";

/**
 * Módulo: Seguridad / Inicio
 * Archivo: (dashboard)/page.tsx
 *
 * Panel principal. Muestra los módulos que el backend autorizó para el
 * usuario; no hay navegación hardcodeada, sale de `seguridad.modulo`.
 */
export const instant = false;

export default async function Home() {
  const { contexto } = await exigirSesion();

  return (
    <>
      <PageHeader
        title={`Hola, ${nombreCompleto(contexto.usuario)}`}
        subtitle="Estos son los módulos habilitados para tu perfil."
      />

      {contexto.modulos.length === 0 ? (
        <Alert severity="info">
          Tu usuario no tiene módulos asignados. Solicita a un administrador que
          te asigne un rol con permisos.
        </Alert>
      ) : (
        <DashboardCardGrid
          items={contexto.modulos.map((modulo) => ({
            href: modulo.ruta,
            title: modulo.nombre,
            description: modulo.descripcion ?? modulo.ruta,
            icon: <DashboardOutlinedIcon fontSize="large" />,
          }))}
        />
      )}
    </>
  );
}
