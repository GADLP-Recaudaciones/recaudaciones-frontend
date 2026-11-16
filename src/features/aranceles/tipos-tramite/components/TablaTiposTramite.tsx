"use client";

import { tipoTramiteSchema } from "../schemas/tipo-tramite.schema";
/**
 * Módulo: Aranceles
 * Archivo: TablaTiposTramite.tsx
 *
 * Listado y formulario de tipos de trámite.
 */

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { OpcionSelect } from "@/features/shared/crud/tipos";
import { etiquetaOpcion } from "@/features/shared/utils/opciones";
import type { TipoTramite } from "../tipos";
import {
  actualizarTipoTramiteAction,
  cambiarEstadoTipoTramiteAction,
  crearTipoTramiteAction,
  listarTiposTramiteAction,
} from "../acciones";
import { useArancelOpciones } from "../../comun/components/ArancelOpciones";

function etiquetaDe(opciones: OpcionSelect[], id: string | null): string {
  return etiquetaOpcion(opciones, id);
}

export function TablaTiposTramite() {
  const { dependencias } = useArancelOpciones();

  const campos = useMemo<CampoFormulario[]>(
    () => [
      { nombre: "codigo", etiqueta: "Código", requerido: true, maxLength: 30 },
      { nombre: "nombre", etiqueta: "Nombre", requerido: true, maxLength: 200 },
      { nombre: "tipo_vut", etiqueta: "Tipo VUT", requerido: true, maxLength: 30 },
      {
        nombre: "dependencia_ejecutora_id",
        etiqueta: "Dependencia ejecutora",
        tipo: "select",
        opciones: dependencias,
      },
      { nombre: "descripcion", etiqueta: "Descripción", tipo: "multiline" },
      { nombre: "requiere_hoja_ruta", etiqueta: "Requiere hoja de ruta", tipo: "boolean" },
      { nombre: "requiere_derivacion", etiqueta: "Requiere derivación", tipo: "boolean" },
    ],
    [dependencias],
  );

  const columnas: GridColDef<TipoTramite>[] = [
    { field: "codigo", headerName: "Código", minWidth: 120, flex: 0.5 },
    { field: "nombre", headerName: "Nombre", minWidth: 260, flex: 1.5 },
    { field: "tipo_vut", headerName: "Tipo VUT", minWidth: 130, flex: 0.5 },
    {
      field: "dependencia_ejecutora_id",
      headerName: "Dependencia",
      minWidth: 220,
      flex: 1,
      valueGetter: (_valor, fila) => etiquetaDe(dependencias, fila.dependencia_ejecutora_id),
    },
    {
      field: "requiere_hoja_ruta",
      headerName: "Hoja de ruta",
      minWidth: 120,
      flex: 0.5,
      valueGetter: (_valor, fila) => (fila.requiere_hoja_ruta ? "Sí" : "No"),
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
    <TablaRecurso<TipoTramite>
      cargar={listarTiposTramiteAction}
      esquema={tipoTramiteSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        codigo: fila?.codigo ?? "",
        nombre: fila?.nombre ?? "",
        tipo_vut: fila?.tipo_vut ?? "",
        dependencia_ejecutora_id: fila?.dependencia_ejecutora_id ?? "",
        descripcion: fila?.descripcion ?? "",
        requiere_hoja_ruta: fila?.requiere_hoja_ruta ?? false,
        requiere_derivacion: fila?.requiere_derivacion ?? false,
      })}
      crear={crearTipoTramiteAction}
      actualizar={actualizarTipoTramiteAction}
      cambiarEstado={cambiarEstadoTipoTramiteAction}
      permisos={{
        crear: PERMISOS.tipoTramiteGestionar,
        editar: PERMISOS.tipoTramiteGestionar,
        estado: PERMISOS.tipoTramiteGestionar,
      }}
      etiquetaCrear="Nuevo tipo de trámite"
      etiquetaEntidad="tipo de trámite"
      searchPlaceholder="Buscar por código o nombre…"
    />
  );
}
