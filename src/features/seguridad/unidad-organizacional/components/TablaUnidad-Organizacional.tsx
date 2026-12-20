"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { GridColDef } from "@mui/x-data-grid";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";

import { UnidadOrganizacionalSchema } from "../schemas/unidad-organizacional.schema";
import type { UnidadOrganizacional } from "../tipos";
import { generarCodigo, normalizarCodigo } from "../utils/generar-codigo";

import { PERMISOS } from "../../comun/constantes";
import { EtiquetaEstado } from "../../comun/components/EtiquetaEstado";
import { SelectorEstado } from "../../comun/components/SelectorEstado";
import { textoOMa } from "../../comun/utilidades";

import {
  actualizarUnidadOrganizacionalAction,
  cambiarEstadoUnidadOrganizacionalAction,
  crearUnidadOrganizacionalAction,
  listarUnidadesOrganizacionalesAction,
} from "../acciones";

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "nombre",
    etiqueta: "Nombre",
    requerido: true,
    maxLength: 200,
    mayusculas: true,
  },
  {
    nombre: "tipo",
    etiqueta: "Tipo",
    tipo: "select",
    requerido: true,
    opciones: [
      { valor: "GOBERNACION", etiqueta: "GOBERNACIÓN" },
      { valor: "SECRETARIA", etiqueta: "SECRETARÍA" },
      { valor: "DIRECCION", etiqueta: "DIRECCIÓN" },
      { valor: "UNIDAD", etiqueta: "UNIDAD" },
    ],
    ayuda: "Selecciona el nivel de la unidad organizacional.",
  },
  {
    nombre: "codigo",
    etiqueta: "Código",
    requerido: true,
    maxLength: 30,
    mayusculas: true,
    derivar: (valores) => {
      const nombre = typeof valores.nombre === "string" ? valores.nombre : "";
      const tipo = typeof valores.tipo === "string" ? valores.tipo : "";
      if (!nombre.trim() || !tipo.trim()) return "";
      try {
        return generarCodigo(nombre, tipo);
      } catch {
        return "";
      }
    },
  },
    {
    nombre: "gestion",
    etiqueta: "Gestión",
    tipo: "text",
    requerido: true,
    soloLectura: true,
    maxLength: 4,
    ayuda: "Gestión actual (automática, no editable).",
    derivar: () => String(new Date().getFullYear()),
  },
  {
    nombre: "unidad_superior_id",
    etiqueta: "Unidad organizacional superior",
    tipo: "select",
    ancho: 12,
    opcionesDinamicas: true,
    buscarOpciones: true,
    placeholderBusqueda: "Buscar unidad por nombre o código...",
    ayuda: "Selecciona la unidad de la que dependerá esta unidad.",
  },
];

function valoresDe(
  unidad: UnidadOrganizacional | null,
): Record<string, string> {
  return {
    nombre: unidad?.nombre ?? "",
    tipo: unidad?.tipo ?? "",
    codigo: unidad?.codigo ?? "",
    gestion: String(unidad?.gestion ?? new Date().getFullYear()),
    unidad_superior_id: unidad?.unidad_superior_id ?? "",
  };
}

export function TablaUnidadesOrganizacionales() {
  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);

      const cargarUnidades = useCallback(async (search = "") => {
    setCargandoUnidades(true);
    try {
      const resultado = await listarUnidadesOrganizacionalesAction({
        page: 1,
        limit: 50,
        search,
        status: "ACTIVO",
      });

      if (!resultado.ok) return;

      setOpcionesUnidades(
        resultado.pagina.items.map((unidad) => ({
          valor: unidad.id,
          etiqueta: `${unidad.codigo} - ${unidad.nombre}`,
          nro_arancel: unidad.codigo,
          descripcion: unidad.nombre,
        } as OpcionSelect & {
          nro_arancel?: string;
          descripcion?: string;
          grupo?: string;
        })),
      );
    } finally {
      setCargandoUnidades(false);
    }
  }, []);

    // Precarga las unidades activas al montar el componente para que el
  // select "Unidad organizacional superior" tenga opciones visibles desde
  // que se abre el formulario, sin esperar a que el usuario escriba.
  useEffect(() => {
    void cargarUnidades("");
  }, [cargarUnidades]);

  const columnas = useMemo<GridColDef<UnidadOrganizacional>[]>(
    () => [
      { field: "codigo", headerName: "Código", minWidth: 150, flex: 0.7 },
      { field: "nombre", headerName: "Nombre", minWidth: 230, flex: 1.2 },
      { field: "tipo", headerName: "Tipo", minWidth: 140, flex: 0.7 },
      { field: "gestion", headerName: "Gestión", minWidth: 100, flex: 0.5 },
      {
        field: "unidad_superior",
        headerName: "Unidad superior",
        minWidth: 200,
        flex: 1,
        sortable: false,
        valueGetter: (_valor, fila) =>
          fila.unidad_superior?.nombre ?? "Unidad principal",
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
    crearUnidadOrganizacionalAction({
      codigo: normalizarCodigo(texto(valores.codigo)),
      nombre: texto(valores.nombre),
      tipo: texto(valores.tipo),
      gestion: texto(valores.gestion),
      unidad_superior_id: texto(valores.unidad_superior_id) || null,
    });

  const actualizar = (id: string, valores: ValoresFormulario) =>
    actualizarUnidadOrganizacionalAction(id, {
      codigo: normalizarCodigo(texto(valores.codigo)),
      nombre: texto(valores.nombre),
      tipo: texto(valores.tipo),
      gestion: texto(valores.gestion),
      unidad_superior_id: texto(valores.unidad_superior_id) || null,
    });

  return (
    <TablaRecurso<UnidadOrganizacional>
      cargar={listarUnidadesOrganizacionalesAction}
      columnas={columnas}
      campos={CAMPOS}
      valoresIniciales={valoresDe}
      esquema={UnidadOrganizacionalSchema}
      crear={crear}
      actualizar={actualizar}
      cambiarEstado={cambiarEstadoUnidadOrganizacionalAction}
      permisos={{
        crear: PERMISOS.unidadOrganizacionalCrear,
        editar: PERMISOS.unidadOrganizacionalEditar,
        estado: PERMISOS.unidadOrganizacionalEstado,
      }}
            etiquetaCrear="Nueva unidad organizacional"
      etiquetaEntidad="unidad organizacional"
      searchPlaceholder="Buscar por código o nombre..."
      mostrarRefrescar
      erroresServidorComoToast
      filtrosDinamicos={(parametros, actualizarFiltro) => (
        <SelectorEstado
          valor={String(parametros.status ?? "TODOS")}
          onChange={(valor) => actualizarFiltro("status", valor)}
        />
      )}
      formularioProps={{
        opcionesDinamicas: { unidad_superior_id: opcionesUnidades },
        cargandoOpciones: { unidad_superior_id: cargandoUnidades },
        onBuscarOpciones: {
          unidad_superior_id: (busqueda) => void cargarUnidades(busqueda),
        },
      }}
    />
  );
}