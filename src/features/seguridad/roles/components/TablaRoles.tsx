"use client";

import { useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import LockOpenOutlinedIcon from "@mui/icons-material/LockOpenOutlined";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type {
  CampoFormulario,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";

import { rolSchema } from "../schemas/rol.schema";
import type { RolSeguridad } from "../tipos";

import { PERMISOS } from "../../comun/constantes";
import { useSession } from "../../auth/components/SessionProvider";
import { EtiquetaEstado } from "../../comun/components/EtiquetaEstado";
import { SelectorEstado } from "../../comun/components/SelectorEstado";

import {
  actualizarRolAction,
  cambiarEstadoRolAction,
  crearRolAction,
  listarRolesAction,
} from "../acciones";
import { DialogoPermisosRol } from "./DialogoPermisosRol";

/**
 * Módulo: Seguridad / Roles
 * Archivo: TablaRoles.tsx
 *
 * Catálogo de roles con alta, edición, cambio de estado y acceso al editor
 * de permisos por módulo.
 */

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "codigo",
    etiqueta: "Código",
    requerido: true,
    maxLength: 40,
    mayusculas: true,
    ayuda: "Mayúsculas, números y guion bajo. Ej.: ADMINISTRADOR.",
  },
  {
    nombre: "descripcion",
    etiqueta: "Descripción",
    requerido: true,
    tipo: "multiline",
    maxLength: 150,
  },
];

function valoresDe(rol: RolSeguridad | null): Record<string, string> {
  return {
    codigo: rol?.codigo ?? "",
    descripcion: rol?.descripcion ?? "",
  };
}

/**
 * `TablaRecurso` envía por defecto `sortBy: "createdAt"`, pero el endpoint
 * de roles del backend solo acepta `codigo`, `descripcion` y `estado`.
 * Este adaptador traduce `createdAt` a `codigo` para no modificar el backend.
 */
function cargarRoles(parametros: Parameters<typeof listarRolesAction>[0]) {
  return listarRolesAction({
    ...parametros,
    sortBy: parametros.sortBy === "createdAt" ? "codigo" : parametros.sortBy,
  });
}

export function TablaRoles() {
  const { puede } = useSession();
  const [rolPermisos, setRolPermisos] = useState<{
    rol: RolSeguridad;
    recargar: () => void;
  } | null>(null);

  const columnas = useMemo<GridColDef<RolSeguridad>[]>(
    () => [
      { field: "codigo", headerName: "Código", minWidth: 180, flex: 0.8 },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 260,
        flex: 1.6,
      },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 110,
        flex: 0.5,
        sortable: false,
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
        field: "responsable_actualizacion",
        headerName: "Actualizado por",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_valor, fila) => fila.responsable_actualizacion ?? "—",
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

  const crear = (valores: ValoresFormulario) =>
    crearRolAction({
      codigo: texto(valores.codigo),
      descripcion: texto(valores.descripcion),
    });

  const actualizar = (id: string, valores: ValoresFormulario) =>
    actualizarRolAction(id, {
      codigo: texto(valores.codigo),
      descripcion: texto(valores.descripcion),
    });

  return (
    <>
      <TablaRecurso<RolSeguridad>
        cargar={cargarRoles}
        columnas={columnas}
        campos={CAMPOS}
        valoresIniciales={valoresDe}
        esquema={rolSchema}
        crear={crear}
        actualizar={actualizar}
        cambiarEstado={cambiarEstadoRolAction}
        permisos={{
          crear: PERMISOS.rolCrear,
          editar: PERMISOS.rolEditar,
          estado: PERMISOS.rolEstado,
        }}
                etiquetaCrear="Nuevo rol"
        etiquetaEntidad="rol"
        searchPlaceholder="Buscar por código o descripción…"
        mostrarRefrescar
        erroresServidorComoToast
        filtrosDinamicos={(parametros, actualizarFiltro) => (
          <SelectorEstado
            valor={String(parametros.status ?? "TODOS")}
            onChange={(valor) => actualizarFiltro("status", valor)}
          />
        )}
        accionesExtra={(fila, recargar) => {
          if (!puede(PERMISOS.rolAsignarPermiso)) return [];
          return [
            <GridActionsCellItem
              key="permisos"
              icon={<LockOpenOutlinedIcon />}
              label="Permisos"
              onClick={() => setRolPermisos({ rol: fila, recargar })}
            />,
          ];
        }}
      />

      <DialogoPermisosRol
        rol={rolPermisos?.rol ?? null}
        abierto={rolPermisos !== null}
        onCerrar={() => setRolPermisos(null)}
        onGuardado={rolPermisos?.recargar ?? (() => {})}
      />
    </>
  );
}