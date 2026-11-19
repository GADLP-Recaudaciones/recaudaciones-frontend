"use client";

/**
 * Módulo: Aranceles
 * Archivo: TablaArancelesDetalle.tsx
 *
 * Listado y formulario de detalles de arancel.
 */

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

import type { ArancelDetalle } from "../tipos";
import { arancelDetalleSchema } from "../schemas/arancel-detalle.schema";

import {
  actualizarArancelDetalleAction,
  cambiarEstadoArancelDetalleAction,
  crearArancelDetalleAction,
  listarArancelesDetalleAction,
} from "../acciones";

import { useArancelOpciones } from "../../comun/components/ArancelOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

export function TablaArancelesDetalle() {
  const { arancelesGenerales, unidadEjecutora } = useArancelOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "arancel_general_id",
        etiqueta: "Arancel general",
        tipo: "select",
        opciones: arancelesGenerales,
        requerido: true,
      },
      {
        nombre: "unidad_ejecutora_id",
        etiqueta: "Unidad ejecutora",
        tipo: "select",
        opciones: unidadEjecutora,
        requerido: true,
      },
      {
        nombre: "nro_arancel",
        etiqueta: "N° arancel",
        requerido: true,
        maxLength: 50,
      },
      {
        nombre: "descripcion",
        etiqueta: "Descripción",
        tipo: "multiline",
        requerido: true,
        maxLength: 250,
      },
      {
        nombre: "monto_variable",
        etiqueta: "Monto variable",
        tipo: "boolean",
      },
    ],
    [arancelesGenerales, unidadEjecutora],
  );

  const columnas: GridColDef<ArancelDetalle>[] = [
    {
      field: "nro_arancel",
      headerName: "N° arancel",
      minWidth: 130,
      flex: 0.5,
    },
    {
      field: "descripcion",
      headerName: "Descripción",
      minWidth: 260,
      flex: 1.4,
    },
    {
      field: "arancel_general_id",
      headerName: "Arancel general",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) =>
        etiquetaDe(arancelesGenerales, fila.arancel_general_id),
    },
    {
      field: "unidad_ejecutora_id",
      headerName: "Unidad ejecutora",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) =>
        etiquetaDe(unidadEjecutora, fila.unidad_ejecutora_id),
    },
    {
      field: "monto_variable",
      headerName: "Variable",
      minWidth: 100,
      flex: 0.4,
      valueGetter: (_valor, fila) => (fila.monto_variable ? "Sí" : "No"),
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
    <TablaRecurso<ArancelDetalle>
      cargar={listarArancelesDetalleAction}
      esquema={arancelDetalleSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        arancel_general_id: fila?.arancel_general_id ?? "",
        unidad_ejecutora_id: fila?.unidad_ejecutora_id ?? "",
        nro_arancel: fila?.nro_arancel ?? "",
        descripcion: fila?.descripcion ?? "",
        monto_variable: fila?.monto_variable ?? false,
      })}
      crear={crearArancelDetalleAction}
      actualizar={actualizarArancelDetalleAction}
      cambiarEstado={cambiarEstadoArancelDetalleAction}
      permisos={{
        crear: PERMISOS.arancelDetalleGestionar,
        editar: PERMISOS.arancelDetalleGestionar,
        estado: PERMISOS.arancelDetalleGestionar,
      }}
      etiquetaCrear="Nuevo detalle"
      etiquetaEntidad="detalle de arancel"
      searchPlaceholder="Buscar por número o descripción…"
    />
  );
}
