"use client";

import { useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";

import { permisoSchema } from "../schemas/permiso.schema";
import type { PermisoSeguridad } from "../tipos";

import { PERMISOS } from "../../comun/constantes";
import { EtiquetaEstado } from "../../comun/components/EtiquetaEstado";
import { SelectorEstado } from "../../comun/components/SelectorEstado";

import {
  actualizarPermisoAction,
  cambiarEstadoPermisoAction,
  crearPermisoAction,
  listarModulosParaPermisoAction,
  listarPermisosAction,
} from "../acciones";

/**
 * Módulo: Seguridad / Permisos
 * Archivo: TablaPermisos.tsx
 *
 * Catálogo de permisos funcionales que después se asignan a roles.
 * Cada permiso pertenece a un módulo (`seguridad.permiso.modulo_id`).
 */

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "modulo_id",
    etiqueta: "Módulo",
    tipo: "select",
    requerido: true,
    buscarOpciones: true,
    opcionesDinamicas: true,
    placeholderBusqueda: "Buscar módulo por nombre o código…",
    ayuda: "Módulo al que pertenece el permiso.",
  },
  {
    nombre: "codigo",
    etiqueta: "Código",
    requerido: true,
    maxLength: 100,
    mayusculas: true,
    ayuda: "Ej.: USUARIO_CREAR, ROL_ASIGNAR_PERMISO.",
  },
  {
    nombre: "descripcion",
    etiqueta: "Descripción",
    requerido: true,
    tipo: "multiline",
  },
];

function valoresDe(permiso: PermisoSeguridad | null): Record<string, string> {
  return {
    modulo_id: permiso?.modulo_id ?? "",
    codigo: permiso?.codigo ?? "",
    descripcion: permiso?.descripcion ?? "",
  };
}

export function TablaPermisos() {
  const [opcionesModulos, setOpcionesModulos] = useState<OpcionSelect[]>([]);
  const [cargandoModulos, setCargandoModulos] = useState(false);

  const buscarModulos = async (busqueda: string = "") => {
  setCargandoModulos(true);
  try {
    const opciones = await listarModulosParaPermisoAction(busqueda);
    setOpcionesModulos(opciones);
  } finally {
    setCargandoModulos(false);
  }
};

  const columnas = useMemo<GridColDef<PermisoSeguridad>[]>(
    () => [
      {
        field: "modulo_nombre",
        headerName: "Módulo",
        minWidth: 200,
        flex: 1,
        valueGetter: (_valor, fila) =>
          fila.modulo_nombre
            ? `${fila.modulo_codigo} · ${fila.modulo_nombre}`
            : "—",
      },
      { field: "codigo", headerName: "Código", minWidth: 220, flex: 1 },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 300,
        flex: 2,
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
    crearPermisoAction({
      modulo_id: texto(valores.modulo_id),
      codigo: texto(valores.codigo),
      descripcion: texto(valores.descripcion),
    });

  const actualizar = (id: string, valores: ValoresFormulario) =>
    actualizarPermisoAction(id, {
      modulo_id: texto(valores.modulo_id),
      codigo: texto(valores.codigo),
      descripcion: texto(valores.descripcion),
    });

  return (
    <TablaRecurso<PermisoSeguridad>
      cargar={listarPermisosAction}
      columnas={columnas}
      campos={CAMPOS}
      valoresIniciales={valoresDe}
      esquema={permisoSchema}
      crear={crear}
      actualizar={actualizar}
      cambiarEstado={cambiarEstadoPermisoAction}
      permisos={{
        crear: PERMISOS.permisoCrear,
        editar: PERMISOS.permisoEditar,
        estado: PERMISOS.permisoEstado,
      }}
      etiquetaCrear="Nuevo permiso"
      etiquetaEntidad="permiso"
      searchPlaceholder="Buscar por código, descripción o módulo…"
      mostrarRefrescar
      erroresServidorComoToast
      formularioProps={{
        opcionesDinamicas: { modulo_id: opcionesModulos },
        cargandoOpciones: { modulo_id: cargandoModulos },
        onBuscarOpciones: { modulo_id: buscarModulos },
      }}
      filtrosDinamicos={(parametros, actualizarFiltro) => (
        <SelectorEstado
          valor={String(parametros.status ?? "TODOS")}
          onChange={(valor) => actualizarFiltro("status", valor)}
        />
      )}
    />
  );
}