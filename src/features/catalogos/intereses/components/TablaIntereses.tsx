"use client";

import { interesSchema } from "../schemas/interes.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaIntereses.tsx
 *
 * Listado y formulario de intereses publicados por fecha.
 */

import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { formatearFecha } from "@/features/seguridad/comun/utilidades";
import type { Interes } from "../tipos";
import {
  actualizarInteresAction,
  cambiarEstadoInteresAction,
  crearInteresAction,
  listarInteresesAction,
} from "../acciones";

const CAMPOS_INTERES: CampoFormulario[] = [
  {
    nombre: "fecha_publicacion",
    etiqueta: "Fecha de publicación",
    tipo: "date",
    requerido: true,
  },
  {
    nombre: "valor",
    etiqueta: "Valor (%)",
    tipo: "number",
    requerido: true,
    min: 4,
    max: 8,
    step: 0.0001,
    ayuda: "Entre 4 y 8.",
  },
];

export function TablaIntereses() {
  const columnas: GridColDef<Interes>[] = [
    {
      field: "fecha_publicacion",
      headerName: "Fecha",
      minWidth: 140,
      flex: 0.7,
      valueGetter: (_valor, fila) => formatearFecha(fila.fecha_publicacion),
    },
    {
      field: "valor",
      headerName: "Valor",
      minWidth: 120,
      flex: 0.5,
      type: "number",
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
    <TablaRecurso<Interes>
      cargar={listarInteresesAction}
      esquema={interesSchema}
      columnas={columnas}
      campos={CAMPOS_INTERES}
      valoresIniciales={(fila) => ({
        fecha_publicacion: fila?.fecha_publicacion?.slice(0, 10) ?? "",
        valor: fila?.valor ?? "",
      })}
      crear={crearInteresAction}
      actualizar={actualizarInteresAction}
      cambiarEstado={cambiarEstadoInteresAction}
      permisos={{
        crear: PERMISOS.interesGestionar,
        editar: PERMISOS.interesGestionar,
        estado: PERMISOS.interesGestionar,
      }}
      etiquetaCrear="Nuevo interés"
      etiquetaEntidad="interés"
      searchPlaceholder="Buscar por fecha…"
    />
  );
}
