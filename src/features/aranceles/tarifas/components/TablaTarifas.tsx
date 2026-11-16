"use client";

import { tarifaSchema } from "../schemas/tarifa.schema";
/**
 * Módulo: Aranceles
 * Archivo: TablaTarifas.tsx
 *
 * Listado y formulario de tarifas por detalle de arancel.
 */

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";
import type { Tarifa } from "../tipos";
import {
  actualizarTarifaAction,
  cambiarEstadoTarifaAction,
  crearTarifaAction,
  listarTarifasAction,
} from "../acciones";
import { useArancelOpciones } from "../../comun/components/ArancelOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

function monto(valor: number | null): string {
  if (valor === null || !Number.isFinite(valor)) return "—";
  return new Intl.NumberFormat("es-BO", { minimumFractionDigits: 2 }).format(valor);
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
      { nombre: "vigente_desde", etiqueta: "Vigente desde", tipo: "date", requerido: true },
      { nombre: "vigente_hasta", etiqueta: "Vigente hasta", tipo: "date" },
      { nombre: "monto", etiqueta: "Monto", tipo: "number", requerido: true, min: 0, step: 0.01 },
      { nombre: "referencia_aprobacion", etiqueta: "Referencia de aprobación", requerido: true, maxLength: 200, ancho: 12 },
    ],
    [arancelesDetalle],
  );

  const columnas: GridColDef<Tarifa>[] = [
    {
      field: "arancel_det_id",
      headerName: "Detalle",
      minWidth: 240,
      flex: 1.2,
      valueGetter: (_valor, fila) => etiquetaDe(arancelesDetalle, fila.arancel_det_id),
    },
    {
      field: "monto",
      headerName: "Monto",
      minWidth: 130,
      flex: 0.5,
      valueGetter: (_valor, fila) => monto(fila.monto),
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
    { field: "referencia_aprobacion", headerName: "Referencia", minWidth: 220, flex: 1 },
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
    <TablaRecurso<Tarifa>
      cargar={listarTarifasAction}
      esquema={tarifaSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        arancel_det_id: fila?.arancel_det_id ?? "",
        vigente_desde: fila?.vigente_desde?.slice(0, 10) ?? "",
        vigente_hasta: fila?.vigente_hasta?.slice(0, 10) ?? "",
        monto: fila ? String(fila.monto) : "",
        referencia_aprobacion: fila?.referencia_aprobacion ?? "",
      })}
      crear={crearTarifaAction}
      actualizar={actualizarTarifaAction}
      cambiarEstado={cambiarEstadoTarifaAction}
      permisos={{
        crear: PERMISOS.tarifaGestionar,
        editar: PERMISOS.tarifaGestionar,
        estado: PERMISOS.tarifaGestionar,
      }}
      etiquetaCrear="Nueva tarifa"
      etiquetaEntidad="tarifa"
      searchPlaceholder="Buscar por referencia…"
    />
  );
}
