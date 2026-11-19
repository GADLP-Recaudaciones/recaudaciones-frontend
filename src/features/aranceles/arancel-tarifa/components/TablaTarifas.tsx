"use client";

/**
 * Módulo: Aranceles
 * Archivo: TablaTarifas.tsx
 *
 * Listado y formulario de tarifas por detalle de arancel.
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
import { formatearFecha } from "@/features/seguridad/comun/utilidades";

import { etiquetaOpcion } from "@/features/shared/utils/opciones";

import { useArancelOpciones } from "../../comun/components/ArancelOpciones";
import { ArancelTarifa } from "../tipos";
import { arancelTarifaSchema } from "../schemas/arancel-tarifa.schema";
import {
  actualizarArancelTarifaAction,
  cambiarEstadoArancelTarifaAction,
  crearArancelTarifaAction,
  listarArancelesTarifasAction,
} from "../acciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

export function TablaTarifas() {
  const { arancelesDetalle } = useArancelOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "arancel_det_id",
        etiqueta: "Detalle de arancel",
        tipo: "select",
        opciones: arancelesDetalle,
        requerido: true,
        ancho: 12,
      },
      {
        nombre: "vigente_desde",
        etiqueta: "Vigente desde",
        tipo: "date",
        requerido: true,
      },
      {
        nombre: "vigente_hasta",
        etiqueta: "Vigente hasta",
        tipo: "date",
      },
      {
        nombre: "monto",
        etiqueta: "Monto",
        tipo: "number",
        requerido: true,
        min: 0,
        step: 0.01,
      },
      {
        nombre: "referencia_aprobacion",
        etiqueta: "Referencia de aprobación",
        requerido: true,
        maxLength: 200,
        ancho: 12,
      },
    ],
    [arancelesDetalle],
  );

  const columnas: GridColDef<ArancelTarifa>[] = [
    {
      field: "arancel_det_id",
      headerName: "Detalle",
      minWidth: 240,
      flex: 1.2,
      valueGetter: (_valor, fila) =>
        etiquetaDe(arancelesDetalle, fila.arancel_detalle_id),
    },
    {
      field: "monto",
      headerName: "Monto",
      minWidth: 130,
      flex: 0.5,
      valueGetter: (_valor, fila) => etiquetaDe(arancelesDetalle, fila.monto),
    },
    {
      field: "vigente_desde",
      headerName: "Desde",
      minWidth: 130,
      flex: 0.5,
      valueGetter: (_valor, fila) => formatearFecha(fila.vigente_desde),
    },
    {
      field: "vigente_hasta",
      headerName: "Hasta",
      minWidth: 130,
      flex: 0.5,
      valueGetter: (_valor, fila) => formatearFecha(fila.vigente_hasta),
    },
    {
      field: "referencia_aprobacion",
      headerName: "Referencia",
      minWidth: 220,
      flex: 1,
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
    <TablaRecurso<ArancelTarifa>
      cargar={listarArancelesTarifasAction}
      esquema={arancelTarifaSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        arancel_det_id: fila?.arancel_detalle_id ?? "",
        vigente_desde: fila?.vigente_desde?.slice(0, 10) ?? "",
        vigente_hasta: fila?.vigente_hasta?.slice(0, 10) ?? "",
        monto: fila ? String(fila.monto) : "",
      })}
      crear={crearArancelTarifaAction}
      actualizar={actualizarArancelTarifaAction}
      cambiarEstado={cambiarEstadoArancelTarifaAction}
      permisos={{
        crear: PERMISOS.arancelTarifaGestionar,
        editar: PERMISOS.arancelTarifaGestionar,
        estado: PERMISOS.arancelTarifaGestionar,
      }}
      etiquetaCrear="Nueva tarifa"
      etiquetaEntidad="tarifa"
      searchPlaceholder="Buscar por referencia…"
    />
  );
}
