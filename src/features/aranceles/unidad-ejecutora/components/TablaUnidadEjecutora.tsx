"use client";

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type {
  CampoFormulario,
  OpcionSelect,
} from "@/features/shared/crud/tipos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";

import type { UnidadEjecutora } from "../tipos";
import { unidadEjecutoraSchema } from "../schemas/unidad-ejecutora.schema";

import {
  actualizarUnidadEjecutoraAction,
  cambiarEstadoUnidadEjecutoraAction,
  crearUnidadEjecutoraAction,
  listarUnidadesEjecutorasAction,
} from "../acciones";

import { useArancelOpciones } from "../../comun/components/ArancelOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

export function TablaUnidadesEjecutoras() {
  const { arancelTipo, unidadOrganizacional } = useArancelOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "tipo_arancel_id",
        etiqueta: "Tipo de arancel",
        tipo: "select",
        opciones: arancelTipo,
        requerido: true,
      },
      {
        nombre: "unidad_organizacional_id",
        etiqueta: "Unidad organizacional",
        tipo: "select",
        opciones: unidadOrganizacional,
        requerido: true,
      },
      {
        nombre: "nombre",
        etiqueta: "Nombre",
        requerido: true,
        maxLength: 150,
      },
      {
        nombre: "codigo",
        etiqueta: "Código",
        requerido: true,
        maxLength: 30,
      },
    ],
    [arancelTipo, unidadOrganizacional],
  );

  const columnas: GridColDef<UnidadEjecutora>[] = [
    {
      field: "codigo",
      headerName: "Código",
      minWidth: 120,
      flex: 0.5,
    },
    {
      field: "nombre",
      headerName: "Nombre",
      minWidth: 240,
      flex: 1,
    },
    {
      field: "tipo_arancel_id",
      headerName: "Tipo de arancel",
      minWidth: 200,
      flex: 1,
      valueGetter: (_valor, fila) =>
        etiquetaDe(arancelTipo, fila.tipo_arancel_id),
    },
    {
      field: "unidad_organizacional_id",
      headerName: "Unidad organizacional",
      minWidth: 240,
      flex: 1,
      valueGetter: (_valor, fila) =>
        etiquetaDe(unidadOrganizacional, fila.unidad_organizacional_id),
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
  ];

  return (
    <TablaRecurso<UnidadEjecutora>
      cargar={listarUnidadesEjecutorasAction}
      esquema={unidadEjecutoraSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        tipo_arancel_id: fila?.tipo_arancel_id ?? "",
        unidad_organizacional_id: fila?.unidad_organizacional_id ?? "",
        nombre: fila?.nombre ?? "",
        codigo: fila?.codigo ?? "",
      })}
      crear={crearUnidadEjecutoraAction}
      actualizar={actualizarUnidadEjecutoraAction}
      cambiarEstado={cambiarEstadoUnidadEjecutoraAction}
      permisos={{
        crear: PERMISOS.unidadEjecutoraCrear,
        editar: PERMISOS.unidadEjecutoraEditar,
        estado: PERMISOS.unidadEjecutoraGestionar,
      }}
      etiquetaCrear="Nueva unidad ejecutora"
      etiquetaEntidad="unidad ejecutora"
      searchPlaceholder="Buscar por código o nombre…"
    />
  );
}
