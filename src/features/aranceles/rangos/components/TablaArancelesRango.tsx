"use client";

import { arancelRangoSchema } from "../schemas/arancel-rango.schema";
/**
 * Módulo: Aranceles
 * Archivo: TablaArancelesRango.tsx
 *
 * Listado y formulario de rangos de tarifa.
 */

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";
import type { ArancelRango } from "../tipos";
import {
  actualizarArancelRangoAction,
  cambiarEstadoArancelRangoAction,
  crearArancelRangoAction,
  listarArancelesRangoAction,
} from "../acciones";
import { useArancelOpciones } from "../../comun/components/ArancelOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

function monto(valor: number | null): string {
  if (valor === null || !Number.isFinite(valor)) return "—";
  return new Intl.NumberFormat("es-BO", { minimumFractionDigits: 2 }).format(valor);
}

export function TablaArancelesRango() {
  const { tarifas } = useArancelOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "tarifa_id",
        etiqueta: "Tarifa",
        tipo: "select",
        opciones: tarifas,
        requerido: true,
        ancho: 12,
      },
      { nombre: "desde", etiqueta: "Desde", tipo: "number", requerido: true, min: 0, step: 0.01 },
      { nombre: "hasta", etiqueta: "Hasta", tipo: "number", min: 0, step: 0.01 },
      { nombre: "base_fija", etiqueta: "Base fija", tipo: "number", requerido: true, min: 0, step: 0.01 },
      { nombre: "porcentaje", etiqueta: "Porcentaje", tipo: "number", requerido: true, min: 0, max: 99.9999, step: 0.0001 },
      { nombre: "excedente", etiqueta: "Excedente", tipo: "number", requerido: true, min: 0, step: 0.01 },
    ],
    [tarifas],
  );

  const columnas: GridColDef<ArancelRango>[] = [
    {
      field: "tarifa_id",
      headerName: "Tarifa",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(tarifas, fila.tarifa_id),
    },
    { field: "desde", headerName: "Desde", minWidth: 110, flex: 0.5, valueGetter: (_v, f) => monto(f.desde) },
    { field: "hasta", headerName: "Hasta", minWidth: 110, flex: 0.5, valueGetter: (_v, f) => monto(f.hasta) },
    { field: "base_fija", headerName: "Base fija", minWidth: 120, flex: 0.5, valueGetter: (_v, f) => monto(f.base_fija) },
    { field: "porcentaje", headerName: "%", minWidth: 90, flex: 0.4, valueGetter: (_v, f) => String(f.porcentaje) },
    { field: "excedente", headerName: "Excedente", minWidth: 120, flex: 0.5, valueGetter: (_v, f) => monto(f.excedente) },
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
    <TablaRecurso<ArancelRango>
      cargar={listarArancelesRangoAction}
      esquema={arancelRangoSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        tarifa_id: fila?.tarifa_id ?? "",
        desde: fila ? String(fila.desde) : "",
        hasta: fila?.hasta === null || fila?.hasta === undefined ? "" : String(fila.hasta),
        base_fija: fila ? String(fila.base_fija) : "",
        porcentaje: fila ? String(fila.porcentaje) : "",
        excedente: fila ? String(fila.excedente) : "",
      })}
      crear={crearArancelRangoAction}
      actualizar={actualizarArancelRangoAction}
      cambiarEstado={cambiarEstadoArancelRangoAction}
      permisos={{
        crear: PERMISOS.arancelRangoGestionar,
        editar: PERMISOS.arancelRangoGestionar,
        estado: PERMISOS.arancelRangoGestionar,
      }}
      etiquetaCrear="Nuevo rango"
      etiquetaEntidad="rango"
      searchPlaceholder="Buscar rango…"
    />
  );
}
