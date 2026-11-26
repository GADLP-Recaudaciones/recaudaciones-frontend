"use client";

import { calendarioSchema } from "../schemas/calendario.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaCalendario.tsx
 *
 * Listado y formulario de días hábiles y feriados.
 */

import type { GridColDef } from "@mui/x-data-grid";
import { DateField } from "@/common/components/DateField";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";
import { obtenerFechaActualLocal } from "@/features/catalogos/comun/fechaActual";
import type { Calendario } from "../tipos";
import {
  actualizarCalendarioAction,
  cambiarEstadoCalendarioAction,
  crearCalendarioAction,
  listarCalendarioAction,
} from "../acciones";

export function TablaCalendario() {
  const columnas: GridColDef<Calendario>[] = [
    {
      field: "fecha",
      headerName: "Fecha",
      minWidth: 140,
      flex: 0.7,
      valueGetter: (_valor, fila) => formatearFecha(fila.fecha),
    },
    {
      field: "dia_habil",
      headerName: "Día hábil",
      minWidth: 120,
      flex: 0.5,
      valueGetter: (_valor, fila) => (fila.dia_habil ? "Sí" : "No"),
    },
    {
      field: "descripcion",
      headerName: "Descripción",
      minWidth: 300,
      flex: 1.6,
      valueGetter: (_valor, fila) => fila.descripcion ?? "—",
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
      field: "_user_created",
      headerName: "Creado por",
      minWidth: 150,
      flex: 0.7,
      sortable: false,
      valueFormatter: (value) => value || "—",
    },
    {
      field: "_created_at",
      headerName: "Fecha de creación",
      minWidth: 180,
      flex: 0.8,
      sortable: false,
      valueFormatter: (value) =>
        value ? new Date(value).toLocaleString("es-BO") : "—",
    },
    {
      field: "_updated_at",
      headerName: "Última actualización",
      minWidth: 220,
      flex: 1,
      sortable: false,
      valueFormatter: (value) =>
        value ? new Date(value).toLocaleString("es-BO") : "—",
    },
  ];

  const campos: CampoFormulario[] = [
    { nombre: "fecha", etiqueta: "Fecha", tipo: "date", requerido: true },
    { nombre: "habil", etiqueta: "Es día hábil", tipo: "boolean" },
    {
      nombre: "descripcion",
      etiqueta: "Descripción",
      tipo: "multiline",
      maxLength: 120,
    },
  ];

  return (
    <TablaRecurso<Calendario>
      cargar={listarCalendarioAction}
      esquema={calendarioSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        fecha: fila?.fecha?.slice(0, 10) ?? obtenerFechaActualLocal(),
        habil: fila?.dia_habil ?? true,
        descripcion: fila?.descripcion ?? "",
      })}
      crear={crearCalendarioAction}
      actualizar={actualizarCalendarioAction}
      cambiarEstado={cambiarEstadoCalendarioAction}
      permisos={{
        crear: PERMISOS.calendarioGestionar,
        editar: PERMISOS.calendarioGestionar,
        estado: PERMISOS.calendarioGestionar,
      }}
      etiquetaCrear="Nueva fecha"
      etiquetaEntidad="fecha del calendario"
      hideSearch
      filtrosDinamicos={(parametros, actualizarFiltro) => (
        <DateField
          name="fecha"
          label="Buscar por fecha"
          value={parametros.fecha ?? ""}
          onChange={(fecha) => actualizarFiltro("fecha", fecha || undefined)}
          size="small"
        />
      )}
      mostrarRefrescar
      erroresServidorComoToast
    />
  );
}
