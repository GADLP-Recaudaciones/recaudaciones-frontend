"use client";

import { ufvSchema } from "../schemas/ufv.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaUfv.tsx
 *
 * Listado, formulario y sincronización de valores UFV.
 */

import { Button } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { DateField } from "@/common/components/DateField";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";
import type { Ufv } from "../tipos";
import {
  actualizarUfvAction,
  cambiarEstadoUfvAction,
  crearUfvAction,
  listarUfvAction,
  sincronizarUfvAction,
} from "../acciones";
import { useToast } from "@/common/components/ToastProvider";
import { obtenerFechaActualLocal } from "@/features/catalogos/comun/fechaActual";

export function TablaUfv() {
  const toast = useToast();

  const columnas: GridColDef<Ufv>[] = [
    {
      field: "fecha",
      headerName: "Fecha",
      minWidth: 140,
      flex: 0.7,
      valueGetter: (_valor, fila) => formatearFecha(fila.fecha),
    },
    { field: "valor", headerName: "Valor", minWidth: 140, flex: 0.6 },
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
    {
      nombre: "valor",
      etiqueta: "Valor UFV",
      tipo: "number",
      requerido: true,
      step: 0.000001,
      min: 0,
    },
  ];

  const sincronizar = async (recargar: () => void) => {
    const resultado = await sincronizarUfvAction();
    if (resultado.ok) {
      if (resultado.registrado) {
        toast.success(resultado.mensaje);
      } else {
        toast.info(resultado.mensaje);
      }
      recargar();
    } else {
      toast.error(resultado.mensaje);
    }
  };

  return (
    <TablaRecurso<Ufv>
      cargar={listarUfvAction}
      esquema={ufvSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        fecha: fila?.fecha?.slice(0, 10) ?? obtenerFechaActualLocal(),
        valor: fila?.valor ?? "",
      })}
      crear={crearUfvAction}
      actualizar={actualizarUfvAction}
      cambiarEstado={cambiarEstadoUfvAction}
      permisos={{
        crear: PERMISOS.ufvGestionar,
        editar: PERMISOS.ufvGestionar,
        estado: PERMISOS.ufvGestionar,
      }}
      etiquetaCrear="Nueva UFV"
      etiquetaEntidad="UFV"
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
      toolbarActions={(recargar) => (
        <Button variant="outlined" onClick={() => void sincronizar(recargar)}>
          Sincronizar desde API
        </Button>
      )}
    />
  );
}
