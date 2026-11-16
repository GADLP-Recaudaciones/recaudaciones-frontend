"use client";

import { arancelDetalleSchema } from "../schemas/arancel-detalle.schema";
/**
 * Módulo: Aranceles
 * Archivo: TablaArancelesDetalle.tsx
 *
 * Listado y formulario de detalles de arancel.
 */

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";
import type { ArancelDetalle } from "../tipos";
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
  const { arancelesGenerales, tiposTramite } = useArancelOpciones();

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
        nombre: "tipo_tramite_id",
        etiqueta: "Tipo de trámite",
        tipo: "select",
        opciones: tiposTramite,
        requerido: true,
      },
      { nombre: "nro_arancel_det", etiqueta: "N° detalle", requerido: true, maxLength: 20 },
      { nombre: "descripcion", etiqueta: "Descripción", tipo: "multiline", requerido: true, maxLength: 250 },
      { nombre: "monto_variable", etiqueta: "Monto variable", tipo: "boolean" },
      { nombre: "unidad_calculo", etiqueta: "Unidad de cálculo", maxLength: 80 },
    ],
    [arancelesGenerales, tiposTramite],
  );

  const columnas: GridColDef<ArancelDetalle>[] = [
    { field: "nro_arancel_det", headerName: "N° detalle", minWidth: 130, flex: 0.5 },
    { field: "descripcion", headerName: "Descripción", minWidth: 260, flex: 1.4 },
    {
      field: "arancel_general_id",
      headerName: "Arancel general",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(arancelesGenerales, fila.arancel_general_id),
    },
    {
      field: "tipo_tramite_id",
      headerName: "Tipo de trámite",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(tiposTramite, fila.tipo_tramite_id),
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
      renderCell: (parametros) => <EtiquetaEstado estado={parametros.row.estado} />,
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
        tipo_tramite_id: fila?.tipo_tramite_id ?? "",
        nro_arancel_det: fila?.nro_arancel_det ?? "",
        descripcion: fila?.descripcion ?? "",
        monto_variable: fila?.monto_variable ?? false,
        unidad_calculo: fila?.unidad_calculo ?? "",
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
