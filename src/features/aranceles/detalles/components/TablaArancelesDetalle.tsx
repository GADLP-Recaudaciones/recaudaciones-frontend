"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GridColDef } from "@mui/x-data-grid";

import type {
  CampoFormulario,
  OpcionSelect,
} from "@/features/shared/crud/tipos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { useToast } from "@/common/components/ToastProvider";

import { GrupoArancelDetalle, type ArancelDetalle } from "../tipos";
import type { ArancelGeneral } from "../../arancel-general/tipos";
import type { UnidadEjecutora } from "../../unidad-ejecutora/tipos";
import { useRouter } from "next/navigation";
import { arancelDetalleSchema } from "../schemas/arancel-detalle.schema";
import { DialogoConfigurarCalculo } from "../../arancel-calculo/components/DialogoConfigurarCalculo";
import {
  actualizarArancelDetalleAction,
  cambiarEstadoArancelDetalleAction,
  crearArancelDetalleAction,
  listarArancelesDetalleAction,
} from "../acciones";

import { listarArancelesGeneralesAction } from "../../arancel-general/acciones";
import { listarUnidadesEjecutorasAction } from "../../unidad-ejecutora/acciones";
import { IconButton, MenuItem, TextField, Tooltip } from "@mui/material";
import { TablaRecursoArancel } from "../../comun/components/TablaRecursoArancel";
import { AccountTree } from "@mui/icons-material";
import { DialogoGestionarHijosArancel } from "./DialogoGestionarHijosArancel";

export function TablaArancelesDetalle() {
  const toast = useToast();
  const router = useRouter();

  const [opcionesAranceles, setOpcionesAranceles] = useState<OpcionSelect[]>(
    [],
  );
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);

  const [cargandoAranceles, setCargandoAranceles] = useState(false);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);
  const [opcionesPadres, setOpcionesPadres] = useState<OpcionSelect[]>([]);
  const [cargandoPadres, setCargandoPadres] = useState(false);
  const [filaRelaciones, setFilaRelaciones] = useState<ArancelDetalle | null>(
    null,
  );
  const gruposArancel = useMemo<OpcionSelect[]>(
    () => [
      {
        valor: GrupoArancelDetalle.VALORES,
        etiqueta: "Valores",
      },
      {
        valor: GrupoArancelDetalle.REQUISITOS,
        etiqueta: "Requisitos",
      },
    ],
    [],
  );

  const campos = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "arancel_general_id",
        etiqueta: "Arancel general",
        tipo: "select",
        requerido: true,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar arancel general...",
      },
      {
        nombre: "unidad_ejecutora_id",
        etiqueta: "Unidad ejecutora",
        tipo: "select",
        requerido: true,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar unidad ejecutora...",
      },

      {
        nombre: "nro_arancel",
        etiqueta: "N° arancel",
        requerido: true,
        maxLength: 50,
        soloNumeros: true,
      },
      {
        nombre: "grupo",
        etiqueta: "Grupo",
        tipo: "select",
        opciones: gruposArancel,
        requerido: true,
      },
      {
        nombre: "descripcion",
        etiqueta: "Descripción",
        tipo: "multiline",
        requerido: true,
        maxLength: 250,
      },
      {
        nombre: "monto_variable",
        etiqueta: "Monto variable",
        tipo: "boolean",
        ayuda: "Activa esta opción para habilitar el campo de monto.",
      },
      {
        nombre: "monto",
        etiqueta: "Monto",
        tipo: "number",
        requerido: true,
        min: 0,
        step: 0.01,
        ancho: 12,
        mostrarSi: {
          campo: "monto_variable",
          valor: true,
        },
      },
    ],
    [gruposArancel],
  );

  /**
   * Carga aranceles detalle activos para seleccionar como padre.
   */
  const cargarPadres = useCallback(
    async (search = "") => {
      setCargandoPadres(true);

      try {
        const resultado = await listarArancelesDetalleAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesPadres(
          resultado.pagina.items.map((detalle: ArancelDetalle) => ({
            valor: detalle.id,
            etiqueta: `${detalle.nro_arancel} - ${detalle.descripcion}`,
          })),
        );
      } catch {
        toast.error("No fue posible cargar los aranceles padre.");
      } finally {
        setCargandoPadres(false);
      }
    },
    [toast],
  );

  /**
   * Carga aranceles generales activos.
   */
  const cargarAranceles = useCallback(
    async (search = "") => {
      setCargandoAranceles(true);

      try {
        const resultado = await listarArancelesGeneralesAction({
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
          resultado.pagina.items.map((arancel: ArancelGeneral) => ({
            valor: arancel.id,
            etiqueta: arancel.nombre,
          })),
        );
      } catch {
        toast.error("No fue posible cargar los aranceles generales.");
      } finally {
        setCargandoAranceles(false);
      }
    },
    [toast],
  );

  /**
   * Carga unidades ejecutoras activas.
   */
  const cargarUnidades = useCallback(
    async (search = "") => {
      setCargandoUnidades(true);

      try {
        const resultado = await listarUnidadesEjecutorasAction({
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
          resultado.pagina.items.map((unidad: UnidadEjecutora) => ({
            valor: unidad.id,
            etiqueta: `${unidad.codigo} - ${unidad.nombre}`,
          })),
        );
      } catch {
        toast.error("No fue posible cargar las unidades ejecutoras.");
      } finally {
        setCargandoUnidades(false);
      }
    },
    [toast],
  );

  /**
   * Carga las opciones al iniciar el componente.
   */
  useEffect(() => {
    const ejecutarCargaInicial = async () => {
      await Promise.all([cargarAranceles(), cargarUnidades(), cargarPadres()]);
    };

    void ejecutarCargaInicial();
  }, [cargarAranceles, cargarUnidades, cargarPadres]);

  /**
   * Cerrar el diálogo de relaciones.
   */
  const cerrarRelaciones = useCallback(() => {
    setFilaRelaciones(null);
  }, []);

  /**
   * Columnas de la tabla.
   */
  const columnas = useMemo<GridColDef<ArancelDetalle>[]>(
    () => [
      {
        field: "nro_arancel",
        headerName: "N° arancel",
        minWidth: 130,
        flex: 0.5,
      },
      {
        field: "descripcion",
        headerName: "Descripción",
        minWidth: 260,
        flex: 1.4,
      },
      {
        field: "arancel_general",
        headerName: "Arancel general",
        minWidth: 220,
        flex: 1,
        sortable: false,
        valueGetter: (_valor, fila) => fila.arancel_general ?? "—",
      },
      {
        field: "unidad_ejecutora",
        headerName: "Unidad ejecutora",
        minWidth: 220,
        flex: 1,
        sortable: false,
        valueGetter: (_valor, fila) => fila.unidad_ejecutora ?? "—",
      },
      {
        field: "grupo",
        headerName: "Grupo",
        minWidth: 130,
        flex: 0.6,
        sortable: false,
        valueGetter: (_valor, fila) =>
          fila.grupo === GrupoArancelDetalle.REQUISITOS
            ? "REQUISITOS"
            : "VALORES",
      },
      {
        field: "monto_variable",
        headerName: "Monto variable",
        minWidth: 120,
        flex: 0.5,
        sortable: false,
        valueGetter: (_valor, fila) => (fila.monto_variable ? "Sí" : "No"),
      },
      {
        field: "monto",
        headerName: "Monto",
        minWidth: 120,
        flex: 0.5,
        valueGetter: (_valor, fila) => fila.monto ?? "—",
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
    ],
    [],
  );

  return (
    <>
      <TablaRecursoArancel<ArancelDetalle>
        cargar={listarArancelesDetalleAction}
        esquema={arancelDetalleSchema}
        columnas={columnas}
        campos={campos}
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
        ocultarEditar={(fila) => fila.estado === "INACTIVO"}
        valoresIniciales={(fila) => ({
          arancel_general_id: fila?.arancel_general_id ?? "",
          unidad_ejecutora_id: fila?.unidad_ejecutora_id ?? "",
          nro_arancel: fila?.nro_arancel ?? "",
          descripcion: fila?.descripcion ?? "",
          monto_variable: fila?.monto_variable ?? true,
          monto: fila?.monto ?? null,
          grupo: fila?.grupo ?? GrupoArancelDetalle.VALORES,
        })}
        crear={crearArancelDetalleAction}
        actualizar={actualizarArancelDetalleAction}
        cambiarEstado={cambiarEstadoArancelDetalleAction}
        permisos={{
          crear: PERMISOS.arancelDetalleGestionar,
          editar: PERMISOS.arancelDetalleGestionar,
          estado: PERMISOS.arancelDetalleGestionar,
        }}
        etiquetaCrear="Nuevo detalle"
        etiquetaEntidad="detalle de arancel"
        searchPlaceholder="Buscar por número o descripción..."
        mostrarRefrescar
        opcionesDinamicas={{
          arancel_general_id: opcionesAranceles,
          unidad_ejecutora_id: opcionesUnidades,
          padre_id: opcionesPadres,
        }}
        cargandoOpciones={{
          arancel_general_id: cargandoAranceles,
          unidad_ejecutora_id: cargandoUnidades,
          padre_id: cargandoPadres,
        }}
        onBuscarOpciones={{
          arancel_general_id: cargarAranceles,
          unidad_ejecutora_id: cargarUnidades,
          padre_id: cargarPadres,
        }}
        erroresServidorComoToast
        onVer={(fila) => {
          router.push(`${RUTAS.arancelDetalles}/${fila.id}`);
        }}
        accionesExtra={(fila) => {
          if (fila.estado !== "ACTIVO") {
            return [];
          }

          return [
            <DialogoConfigurarCalculo
              key={`configurar-${fila.id}`}
              arancelDetalleId={fila.id}
            />,

            <Tooltip
              key={`relaciones-${fila.id}`}
              title="Gestionar padres e hijos"
            >
              <IconButton
                color="primary"
                size="small"
                onClick={() => setFilaRelaciones(fila)}
              >
                <AccountTree fontSize="small" />
              </IconButton>
            </Tooltip>,
          ];
        }}
      />
      <DialogoGestionarHijosArancel
        key={filaRelaciones?.id ?? "sin-padre"}
        abierto={filaRelaciones !== null}
        padreId={filaRelaciones?.id ?? ""}
        arancelGeneralId={filaRelaciones?.arancel_general_id ?? ""}
        onCerrar={cerrarRelaciones}
      />
    </>
  );
}
