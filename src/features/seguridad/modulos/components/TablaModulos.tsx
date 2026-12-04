"use client";

import { useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type {
  CampoFormulario,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";



import { moduloSchema } from "../schemas/modulo.schema";
import type { ModuloSeguridad } from "../tipos";

import { PERMISOS } from "../../comun/constantes";
import { EtiquetaEstado } from "../../comun/components/EtiquetaEstado";
import { SelectorEstado } from "../../comun/components/SelectorEstado";
import { textoOMa } from "../../comun/utilidades";

import {
  actualizarModuloAction,
  cambiarEstadoModuloAction,
  crearModuloAction,
  listarModulosAction,
} from "../acciones";
import { texto } from "@/features/shared/schemas/campos";
import {
  normalizarTexto,
} from "../../unidad-organizacional/utils/generar-codigo";

/**
 * Normaliza el código de un módulo a partir de su nombre.
 *
 * A diferencia de otros catálogos, aquí cada espacio se conserva como
 * guion bajo, para que "Unidades organizacionales" quede como
 * "UNIDADES_ORGANIZACIONALES". No se reutiliza `normalizarCodigo` porque
 * esa utilidad elimina los espacios y otros módulos dependen de ello.
 */
function normalizarCodigoModulo(valor: string): string {
  return normalizarTexto(valor).replace(/\s+/g, "_");
}

/**
 * Módulo: Seguridad / Módulos
 * Archivo: TablaModulos.tsx
 *
 * Catálogo de módulos funcionales. La ruta de cada módulo es la que usa
 * el menú lateral cuando el usuario tiene permisos en él.
 */

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "nombre",
    etiqueta: "Nombre",
    requerido: true,
    maxLength: 150,
  },
  {
    nombre: "codigo",
    etiqueta: "Código",
    requerido: true,
    maxLength: 50,
    mayusculas: true,
        derivar: (valores) => {
      const nombre = typeof valores.nombre === "string" ? valores.nombre : "";
      if (!nombre.trim()) return "";
      return normalizarCodigoModulo(nombre);
    },
  },
  {
    nombre: "ruta",
    etiqueta: "Ruta",
    requerido: true,
    maxLength: 250,
    ayuda: "Ruta interna que abre el módulo. Ej.: /seguridad/usuarios.",
  },
  {
    nombre: "descripcion",
    etiqueta: "Descripción",
    tipo: "multiline",
  },
];

function valoresDe(modulo: ModuloSeguridad | null): Record<string, string> {
  return {
    nombre: modulo?.nombre ?? "",
    codigo: modulo?.codigo ?? "",
    ruta: modulo?.ruta ?? "",
    descripcion: modulo?.descripcion ?? "",
  };
}

export function TablaModulos() {
  const columnas = useMemo<GridColDef<ModuloSeguridad>[]>(
    () => [
      { field: "nombre", headerName: "Nombre", minWidth: 190, flex: 1 },
      { field: "codigo", headerName: "Código", minWidth: 160, flex: 0.7 },
      {
        field: "ruta",
        headerName: "Ruta",
        minWidth: 220,
        flex: 1.1,
        valueGetter: (_valor, fila) => textoOMa(fila.ruta),
      },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 240,
        flex: 1.2,
        valueGetter: (_valor, fila) => textoOMa(fila.descripcion),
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
        field: "responsable_creacion",
        headerName: "Creado por",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_valor, fila) => textoOMa(fila.responsable_creacion),
      },
      {
        field: "fecha_creacion",
        headerName: "Fecha de creación",
        minWidth: 170,
        flex: 0.8,
        valueGetter: (_valor, fila) =>
          fila.fecha_creacion
            ? new Date(fila.fecha_creacion).toLocaleString("es-BO", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
      },
      {
        field: "responsable_actualizacion",
        headerName: "Actualizado por",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_valor, fila) => textoOMa(fila.responsable_actualizacion),
      },
      {
        field: "fecha_actualizacion",
        headerName: "Última actualización",
        minWidth: 180,
        flex: 0.8,
        valueGetter: (_valor, fila) =>
          fila.fecha_actualizacion
            ? new Date(fila.fecha_actualizacion).toLocaleString("es-BO", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
      },
    ],
    [],
  );

    const crear = (valores: ValoresFormulario) =>
    crearModuloAction({
      nombre: texto(valores.nombre),
      codigo: normalizarCodigoModulo(texto(valores.codigo)),
      ruta: texto(valores.ruta),
      descripcion: texto(valores.descripcion),
    });

  const actualizar = (id: string, valores: ValoresFormulario) =>
    actualizarModuloAction(id, {
      nombre: texto(valores.nombre),
      codigo: normalizarCodigoModulo(texto(valores.codigo)),
      ruta: texto(valores.ruta),
      descripcion: texto(valores.descripcion),
    });

  return (
    <TablaRecurso<ModuloSeguridad>
      cargar={listarModulosAction}
      columnas={columnas}
      campos={CAMPOS}
      valoresIniciales={valoresDe}
      esquema={moduloSchema}
      crear={crear}
      actualizar={actualizar}
      cambiarEstado={cambiarEstadoModuloAction}
      permisos={{
        crear: PERMISOS.moduloCrear,
        editar: PERMISOS.moduloEditar,
        estado: PERMISOS.moduloEstado,
      }}
            etiquetaCrear="Nuevo módulo"
      etiquetaEntidad="módulo"
      searchPlaceholder="Buscar por nombre, código o ruta…"
      mostrarRefrescar
      erroresServidorComoToast
      filtrosDinamicos={(parametros, actualizarFiltro) => (
        <SelectorEstado
          valor={String(parametros.status ?? "TODOS")}
          onChange={(valor) => actualizarFiltro("status", valor)}
        />
      )}
    />
  );
}