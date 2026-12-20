"use client";

import type { GridColDef } from "@mui/x-data-grid";

import type { CampoFormulario } from "@/features/shared/crud/tipos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";

import type { TipoArancel } from "../tipos";

import {
  actualizarTipoArancelAction,
  cambiarEstadoTipoArancelAction,
  crearTipoArancelAction,
  listarTiposArancelAction,
} from "../acciones";

import { tipoArancelSchema } from "../schemas/arancel-tipo.schema";

import { texto } from "@/features/shared/schemas/campos";
import { TablaRecursoArancel } from "../../comun/components/TablaRecursoArancel";

/**
 * Grupos disponibles para los tipos de arancel.
 */
export enum GrupoTipoArancel {
  TRIBUTARIA = "TRIBUTARIA",
  TRAMITES_ARANCELES = "ARANCELES",
  MINERIA = "MINERIA",
}

/**
 * Opciones del selector de tipos.
 */
const TIPOS_ARANCEL = [
  { valor: "1", etiqueta: "1" },
  { valor: "2", etiqueta: "2" },
  { valor: "3", etiqueta: "3" },
  { valor: "4", etiqueta: "4" },
  { valor: "5", etiqueta: "5" },
];

/**
 * Opciones del selector de grupos.
 */
const GRUPOS_ARANCEL = [
  {
    valor: GrupoTipoArancel.TRIBUTARIA,
    etiqueta: "Tributaria",
  },
  {
    valor: GrupoTipoArancel.TRAMITES_ARANCELES,
    etiqueta: "Trámites Aranceles",
  },
  {
    valor: GrupoTipoArancel.MINERIA,
    etiqueta: "Minería",
  },
];

/**
 * Campos del formulario.
 */
const CAMPOS: CampoFormulario[] = [
  {
    nombre: "nombre",
    etiqueta: "Nombre",
    tipo: "text",
    requerido: true,
    maxLength: 150,
  },
  {
    nombre: "tipo",
    etiqueta: "Tipo",
    tipo: "select",
    opciones: TIPOS_ARANCEL,
    requerido: true,
    maxLength: 50,
  },
  {
    nombre: "grupo",
    etiqueta: "Grupo",
    tipo: "select",
    opciones: GRUPOS_ARANCEL,
    requerido: true,
  },
];

/**
 * Columnas de la tabla.
 */
const COLUMNAS: GridColDef<TipoArancel>[] = [
  {
    field: "codigo",
    headerName: "Código",
    minWidth: 180,
    flex: 0.8,
  },
  {
    field: "nombre",
    headerName: "Nombre",
    minWidth: 220,
    flex: 1.2,
  },
  {
    field: "tipo",
    headerName: "Tipo",
    minWidth: 150,
    flex: 0.7,
  },
  {
    field: "grupo",
    headerName: "Grupo",
    minWidth: 180,
    flex: 0.8,
    sortable: false,
    valueGetter: (_valor, fila) =>
      GRUPOS_ARANCEL.find((grupo) => grupo.valor === fila.grupo)?.etiqueta ??
      fila.grupo,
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

export function TablaTiposArancel() {
  return (
    <TablaRecursoArancel<TipoArancel>
      cargar={listarTiposArancelAction}
      columnas={COLUMNAS}
      campos={CAMPOS}
      esquema={tipoArancelSchema}
      valoresIniciales={(fila) => ({
        nombre: fila?.nombre ?? "",
        tipo: fila?.tipo ?? "",
        grupo: fila?.grupo ?? "",
      })}
      crear={(valores) =>
        crearTipoArancelAction({
          nombre: texto(valores.nombre),
          tipo: texto(valores.tipo),
          grupo: texto(valores.grupo),
        })
      }
      actualizar={(id, valores) =>
        actualizarTipoArancelAction(id, {
          nombre: texto(valores.nombre),
          tipo: texto(valores.tipo),
          grupo: texto(valores.grupo),
        })
      }
      ocultarEditar={(fila) => fila.estado === "INACTIVO"}
      cambiarEstado={cambiarEstadoTipoArancelAction}
      permisos={{
        crear: PERMISOS.arancelTipoCrear,
        editar: PERMISOS.arancelTipoEditar,
        estado: PERMISOS.arancelTipoGestionar,
      }}
      etiquetaCrear="Nuevo tipo de arancel"
      etiquetaEntidad="tipo de arancel"
      searchPlaceholder="Buscar por código, nombre, tipo o grupo..."
      filtrosDinamicos={(parametros, actualizarFiltro) => (
        <SelectorEstado
          valor={String(parametros.status ?? "TODOS")}
          onChange={(valor) => actualizarFiltro("status", valor)}
        />
      )}
      mostrarRefrescar
      erroresServidorComoToast
    />
  );
}
