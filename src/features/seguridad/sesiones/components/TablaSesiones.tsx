"use client";

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { Tooltip } from "@mui/material";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";

import { PERMISOS } from "../../comun/constantes";
import { useSession } from "../../auth/components/SessionProvider";
import { EtiquetaEstado } from "../../comun/components/EtiquetaEstado";
import { formatearFechaHora, resumirUserAgent } from "../../comun/utilidades";

import type { SesionSeguridad } from "../tipos";
import {
  cerrarSesionPorIdAction,
  listarMisSesionesAction,
} from "../acciones";

/**
 * Módulo: Seguridad / Sesiones
 * Archivo: TablaSesiones.tsx
 *
 * Historial de sesiones del usuario autenticado. La sesión actual no se
 * puede cerrar desde la tabla: para eso está el botón de salir del shell.
 */
export function TablaSesiones() {
  const { puede, contexto } = useSession();

  const columnas = useMemo<GridColDef<SesionSeguridad>[]>(
    () => [
      {
        field: "inicio",
        headerName: "Inicio",
        minWidth: 170,
        flex: 1,
        valueGetter: (_valor, fila) => formatearFechaHora(fila.inicio),
      },
      {
        field: "fin",
        headerName: "Fin",
        minWidth: 170,
        flex: 1,
        valueGetter: (_valor, fila) => formatearFechaHora(fila.fin),
      },
      {
        field: "ipAddress",
        headerName: "IP",
        minWidth: 130,
        flex: 0.7,
        valueGetter: (_valor, fila) => fila.ipAddress ?? "—",
      },
      {
        field: "userAgent",
        headerName: "Navegador",
        minWidth: 220,
        flex: 1.2,
        sortable: false,
        renderCell: (parametros) => (
          <Tooltip title={parametros.row.userAgent ?? ""}>
            <span>{resumirUserAgent(parametros.row.userAgent)}</span>
          </Tooltip>
        ),
      },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 110,
        flex: 0.5,
        renderCell: (parametros) => (
          <EtiquetaEstado estado={parametros.row.estado} />
        ),
      },
      {
        field: "responsable_creacion",
        headerName: "Creado por",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_valor, fila) => fila.responsable_creacion ?? "—",
      },
      {
        field: "fecha_creacion",
        headerName: "Fecha de creación",
        minWidth: 170,
        flex: 0.8,
        valueGetter: (_valor, fila) =>
          fila.fecha_creacion
            ? new Date(fila.fecha_creacion).toLocaleString("es-BO", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
      },
      {
        field: "fecha_actualizacion",
        headerName: "Última actualización",
        minWidth: 180,
        flex: 0.8,
        valueGetter: (_valor, fila) =>
          fila.fecha_actualizacion
            ? new Date(fila.fecha_actualizacion).toLocaleString("es-BO", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
      },
    ],
    [],
  );

  return (
    <TablaRecurso<SesionSeguridad>
      cargar={listarMisSesionesAction}
      columnas={columnas}
      campos={[]}
      valoresIniciales={() => ({})}
      crear={() => Promise.resolve({ ok: false, mensaje: "" })}
      actualizar={() => Promise.resolve({ ok: false, mensaje: "" })}
      cambiarEstado={cerrarSesionPorIdAction}
      permisos={{
        crear: PERMISOS.sesionCerrar,
        editar: PERMISOS.sesionCerrar,
        estado: PERMISOS.sesionCerrar,
      }}
      etiquetaCrear=""
      etiquetaEntidad="sesión"
      searchPlaceholder=""
      hideSearch
      ocultarCrear
      ocultarEditar
      ocultarEstado
      mostrarRefrescar
      erroresServidorComoToast
      accionesExtra={(fila) => {
        const esActual = fila.id === contexto.sesion_id;
        if (
          !puede(PERMISOS.sesionCerrar) ||
          fila.estado !== "ACTIVO" ||
          esActual
        ) {
          return [];
        }
        return [
          <GridActionsCellItem
            key="cerrar"
            icon={<LogoutOutlinedIcon />}
            label="Cerrar sesión"
            onClick={() => {
              if (
                window.confirm(
                  `¿Confirmas cerrar la sesión iniciada el ${formatearFechaHora(
                    fila.inicio,
                  )}?`,
                )
              ) {
                void cerrarSesionPorIdAction(fila.id);
              }
            }}
          />,
        ];
      }}
    />
  );
}