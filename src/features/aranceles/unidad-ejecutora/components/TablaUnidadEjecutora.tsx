"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";

import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type {
  CampoFormulario,
  OpcionSelect,
} from "@/features/shared/crud/tipos";
import { MenuItem, TextField } from "@mui/material";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { useToast } from "@/common/components/ToastProvider";

import type { UnidadEjecutora } from "../tipos";
import type { TipoArancel } from "../../arancel-tipo/tipos";
import type { UnidadOrganizacional } from "@/features/seguridad/unidad-organizacional/tipos";

import { unidadEjecutoraSchema } from "../schemas/unidad-ejecutora.schema";

import {
  actualizarUnidadEjecutoraAction,
  cambiarEstadoUnidadEjecutoraAction,
  crearUnidadEjecutoraAction,
  listarUnidadesEjecutorasAction,
} from "../acciones";

import { listarTiposArancelAction } from "../../arancel-tipo/acciones";
import { listarUnidadesOrganizacionalesAction } from "@/features/seguridad/unidad-organizacional/acciones";

function generarCodigoUnidadEjecutora(nombre: string): string {
  const palabrasIgnoradas = new Set([
    "DE",
    "DEL",
    "LA",
    "EL",
    "LOS",
    "LAS",
    "Y",
    "UN",
    "UNA",
  ]);

  const palabras = nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter((palabra) => palabra && !palabrasIgnoradas.has(palabra));

  return palabras
    .map((palabra) => palabra[0])
    .join("")
    .slice(0, 30);
}

export function TablaUnidadesEjecutoras() {
  const toast = useToast();

  const [opcionesAranceles, setOpcionesAranceles] = useState<OpcionSelect[]>(
    [],
  );
  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);

  const [cargandoAranceles, setCargandoAranceles] = useState(false);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "tipo_arancel_id",
        etiqueta: "Tipo de arancel",
        tipo: "select",
        requerido: true,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar tipo de arancel...",
      },
      {
        nombre: "unidad_organizacional_id",
        etiqueta: "Unidad organizacional",
        tipo: "select",
        requerido: true,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar unidad por nombre o código...",
      },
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
        maxLength: 30,
        ayuda:
          "Se genera automáticamente a partir del nombre y puedes editarlo.",
        generarAlCambiar: {
          campoOrigen: "nombre",
          generar: generarCodigoUnidadEjecutora,
        },
      },
    ],
    [],
  );

  /**
   * Carga tipos de arancel activos.
   */
  const cargarAranceles = useCallback(
    async (search = "") => {
      setCargandoAranceles(true);

      try {
        const resultado = await listarTiposArancelAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesAranceles(
          resultado.pagina.items.map((arancel: TipoArancel) => ({
            valor: arancel.id,
            etiqueta: `${arancel.codigo} - ${arancel.nombre}`,
          })),
        );
      } catch {
        toast.error("No fue posible cargar los tipos de arancel.");
      } finally {
        setCargandoAranceles(false);
      }
    },
    [toast],
  );

  /**
   * Carga unidades organizacionales activas.
   */
  const cargarUnidades = useCallback(
    async (search = "") => {
      setCargandoUnidades(true);

      try {
        const resultado = await listarUnidadesOrganizacionalesAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesUnidades(
          resultado.pagina.items.map((unidad: UnidadOrganizacional) => ({
            valor: unidad.id,
            etiqueta: `${unidad.codigo} - ${unidad.nombre}`,
          })),
        );
      } catch {
        toast.error("No fue posible cargar las unidades organizacionales.");
      } finally {
        setCargandoUnidades(false);
      }
    },
    [toast],
  );

  /**
   * Columnas de la tabla.
   */
  const columnas = useMemo<GridColDef<UnidadEjecutora>[]>(
    () => [
      {
        field: "codigo",
        headerName: "Código",
        minWidth: 120,
        flex: 0.5,
      },
      {
        field: "nombre",
        headerName: "Nombre",
        minWidth: 240,
        flex: 1,
      },
      {
        field: "tipo_arancel",
        headerName: "Tipo de arancel",
        minWidth: 200,
        flex: 1,
        sortable: false,
        valueGetter: (_valor, fila) => fila.tipo_arancel ?? "—",
      },
      {
        field: "unidad_organizacional",
        headerName: "Unidad organizacional",
        minWidth: 240,
        flex: 1,
        sortable: false,
        valueGetter: (_valor, fila) => fila.unidad_organizacional ?? "—",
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
    ],
    [],
  );

  useEffect(() => {
    void Promise.resolve().then(() => {
      cargarAranceles();
      cargarUnidades();
    });
  }, [cargarAranceles, cargarUnidades]);

  return (
    <TablaRecurso<UnidadEjecutora>
      cargar={listarUnidadesEjecutorasAction}
      esquema={unidadEjecutoraSchema}
      columnas={columnas}
      filtrosDinamicos={(_parametros, actualizarFiltro) => (
        <TextField
          select
          size="small"
          label="Estado"
          value={filtroEstado}
          onChange={(evento) => {
            const valor = evento.target.value;
            setFiltroEstado(valor);

            actualizarFiltro("status", valor === "TODOS" ? undefined : valor);
          }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="TODOS">Todos</MenuItem>
          <MenuItem value="ACTIVO">Activos</MenuItem>
          <MenuItem value="INACTIVO">Inactivos</MenuItem>
        </TextField>
      )}
      campos={campos}
      valoresIniciales={(fila) => ({
        tipo_arancel_id: fila?.tipo_arancel_id ?? "",
        unidad_organizacional_id: fila?.unidad_organizacional_id ?? "",
        nombre: fila?.nombre ?? "",
        codigo: fila?.codigo ?? "",
      })}
      crear={crearUnidadEjecutoraAction}
      actualizar={actualizarUnidadEjecutoraAction}
      cambiarEstado={cambiarEstadoUnidadEjecutoraAction}
      permisos={{
        crear: PERMISOS.unidadEjecutoraCrear,
        editar: PERMISOS.unidadEjecutoraEditar,
        estado: PERMISOS.unidadEjecutoraGestionar,
      }}
      etiquetaCrear="Nueva unidad ejecutora"
      etiquetaEntidad="unidad ejecutora"
      searchPlaceholder="Buscar por código o nombre..."
      mostrarRefrescar
      opcionesDinamicas={{
        tipo_arancel_id: opcionesAranceles,
        unidad_organizacional_id: opcionesUnidades,
      }}
      cargandoOpciones={{
        tipo_arancel_id: cargandoAranceles,
        unidad_organizacional_id: cargandoUnidades,
      }}
      onBuscarOpciones={{
        tipo_arancel_id: cargarAranceles,
        unidad_organizacional_id: cargarUnidades,
      }}
      extraToolbar={<></>}
    />
  );
}
