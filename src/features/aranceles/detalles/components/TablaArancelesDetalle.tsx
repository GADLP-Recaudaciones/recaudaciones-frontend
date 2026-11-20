"use client";

import { useCallback, useMemo, useState } from "react";
import { Alert, Stack } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";

import { DataTable } from "@/common/components/DataTable";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";

import { DialogoFormulario } from "@/features/shared/crud/DialogoFormulario";
import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";

import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";

import type { ArancelDetalle } from "../tipos";
import type { ArancelGeneral } from "../../arancel-general/tipos";
import type { UnidadEjecutora } from "../../unidad-ejecutora/tipos";

import { arancelDetalleSchema } from "../schemas/arancel-detalle.schema";

import {
  actualizarArancelDetalleAction,
  cambiarEstadoArancelDetalleAction,
  crearArancelDetalleAction,
  listarArancelesDetalleAction,
} from "../acciones";

import { listarArancelesGeneralesAction } from "../../arancel-general/acciones";
import { listarUnidadesEjecutorasAction } from "../../unidad-ejecutora/acciones";

export enum GrupoArancelDetalle {
  VALORES = "VALORES",
  REQUISITOS = "REQUISITOS",
}

const GRUPOS_ARANCEL: OpcionSelect[] = [
  {
    valor: GrupoArancelDetalle.VALORES,
    etiqueta: "Valores",
  },
  {
    valor: GrupoArancelDetalle.REQUISITOS,
    etiqueta: "Requisitos",
  },
];

const CAMPOS: CampoFormulario[] = [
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
  },
  {
    nombre: "grupo",
    etiqueta: "Grupo",
    tipo: "select",
    opciones: GRUPOS_ARANCEL,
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
  },
];

function valoresDe(
  detalle: ArancelDetalle | null,
): Record<string, string | boolean> {
  return {
    arancel_general_id: detalle?.arancel_general_id ?? "",
    unidad_ejecutora_id: detalle?.unidad_ejecutora_id ?? "",
    nro_arancel: detalle?.nro_arancel ?? "",
    descripcion: detalle?.descripcion ?? "",
    monto_variable: detalle?.monto_variable ?? false,
    grupo: detalle?.grupo ?? GrupoArancelDetalle.VALORES,
  };
}

export function TablaArancelesDetalle() {
  const { puede } = useSession();
  const toast = useToast();

  const listado = useListadoSeguridad(listarArancelesDetalleAction, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    detalle: ArancelDetalle | null;
  }>({
    abierto: false,
    detalle: null,
  });

  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const [opcionesAranceles, setOpcionesAranceles] = useState<OpcionSelect[]>(
    [],
  );

  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);

  const [cargandoAranceles, setCargandoAranceles] = useState(false);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);

  const [porCambiarEstado, setPorCambiarEstado] =
    useState<ArancelDetalle | null>(null);

  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  /**
   * Carga aranceles generales activos.
   * Permite buscar por código o nombre.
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
            etiqueta: `${arancel.nombre}`,
          })),
        );
      } finally {
        setCargandoAranceles(false);
      }
    },
    [toast],
  );

  /**
   * Carga unidades ejecutoras activas.
   * Permite buscar por código o nombre.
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
      } finally {
        setCargandoUnidades(false);
      }
    },
    [toast],
  );

  /**
   * Abre el formulario y carga las opciones iniciales.
   */
  const abrirFormulario = useCallback(
    (detalle: ArancelDetalle | null) => {
      setErrorFormulario(null);
      setErroresCampo({});

      setFormulario({
        abierto: true,
        detalle,
      });

      void cargarAranceles();
      void cargarUnidades();
    },
    [cargarAranceles, cargarUnidades],
  );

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
            ? "Requisitos"
            : "Valores",
      },
      {
        field: "monto_variable",
        headerName: "Monto variable",
        minWidth: 100,
        flex: 0.4,
        sortable: false,
        valueGetter: (_valor, fila) => (fila.monto_variable ? "Sí" : "No"),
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
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 110,
        sortable: false,
        filterable: false,
        getActions: (parametros) => {
          const acciones = [];

          if (puede(PERMISOS.arancelDetalleGestionar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirFormulario(parametros.row)}
              />,
            );

            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  parametros.row.estado === "ACTIVO" ? (
                    <BlockOutlinedIcon />
                  ) : (
                    <CheckCircleOutlineOutlinedIcon />
                  )
                }
                label={
                  parametros.row.estado === "ACTIVO" ? "Desactivar" : "Activar"
                }
                onClick={() => setPorCambiarEstado(parametros.row)}
              />,
            );
          }

          return acciones;
        },
      },
    ],
    [puede, abrirFormulario],
  );

  const guardar = async (valores: ValoresFormulario) => {
    setGuardando(true);
    setErrorFormulario(null);
    setErroresCampo({});

    try {
      const datos = {
        arancel_general_id: texto(valores.arancel_general_id),
        unidad_ejecutora_id: texto(valores.unidad_ejecutora_id),
        nro_arancel: texto(valores.nro_arancel),
        descripcion: texto(valores.descripcion),
        monto_variable: valores.monto_variable === true,
        grupo: texto(valores.grupo),
      };

      const resultado = formulario.detalle
        ? await actualizarArancelDetalleAction(formulario.detalle.id, datos)
        : await crearArancelDetalleAction(datos);

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        setFormulario({
          abierto: false,
          detalle: null,
        });
        setErroresCampo({});
        listado.recargar();
      } else {
        setErrorFormulario(resultado.mensaje);
        setErroresCampo(resultado.errores ?? {});
      }
    } finally {
      setGuardando(false);
    }
  };

  const confirmarCambioEstado = async () => {
    if (!porCambiarEstado) return;

    setCambiandoEstado(true);

    try {
      const resultado = await cambiarEstadoArancelDetalleAction(
        porCambiarEstado.id,
      );

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        listado.recargar();
      } else {
        toast.error(resultado.mensaje);
      }

      setPorCambiarEstado(null);
    } finally {
      setCambiandoEstado(false);
    }
  };

  return (
    <>
      {listado.error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {listado.error}
        </Alert>
      ) : null}

      <DataTable<ArancelDetalle>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={String(listado.parametros.search ?? "")}
        onSearchChange={(valor) => listado.actualizarFiltro("search", valor)}
        searchPlaceholder="Buscar por número o descripción..."
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(modelo) =>
          listado.cambiarOrden(
            modelo[0]?.field,
            modelo[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          puede(PERMISOS.arancelDetalleGestionar)
            ? () => abrirFormulario(null)
            : undefined
        }
        createLabel="Nuevo detalle"
        extraToolbar={
          <Stack
            direction="row"
            useFlexGap
            sx={{
              gap: 1,
              flexWrap: "wrap",
              alignItems: "center",
              minWidth: 0,
              width: "100%",
            }}
          >
            <SelectorEstado
              valor={String(listado.parametros.status ?? "TODOS")}
              onChange={(valor) => listado.actualizarFiltro("status", valor)}
            />
          </Stack>
        }
      />

      <DialogoFormulario
        abierto={formulario.abierto}
        titulo={
          formulario.detalle
            ? "Editar detalle de arancel"
            : "Nuevo detalle de arancel"
        }
        campos={CAMPOS}
        valoresIniciales={valoresDe(formulario.detalle)}
        guardando={guardando}
        error={errorFormulario}
        esquema={arancelDetalleSchema}
        erroresServidor={erroresCampo}
        opcionesDinamicas={{
          arancel_general_id: opcionesAranceles,
          unidad_ejecutora_id: opcionesUnidades,
        }}
        cargandoOpciones={{
          arancel_general_id: cargandoAranceles,
          unidad_ejecutora_id: cargandoUnidades,
        }}
        onBuscarOpciones={{
          arancel_general_id: cargarAranceles,
          unidad_ejecutora_id: cargarUnidades,
        }}
        textoGuardar={formulario.detalle ? "Guardar cambios" : "Registrar"}
        onCerrar={() => {
          if (!guardando) {
            setErroresCampo({});
            setFormulario({
              abierto: false,
              detalle: null,
            });
          }
        }}
        onGuardar={guardar}
      />

      <ConfirmDialog
        open={porCambiarEstado !== null}
        title={
          porCambiarEstado?.estado === "ACTIVO"
            ? "Desactivar detalle de arancel"
            : "Activar detalle de arancel"
        }
        message={
          porCambiarEstado
            ? `¿Confirmas ${
                porCambiarEstado.estado === "ACTIVO" ? "desactivar" : "activar"
              } el detalle ${porCambiarEstado.nro_arancel}?`
            : ""
        }
        confirmLabel={
          porCambiarEstado?.estado === "ACTIVO" ? "Desactivar" : "Activar"
        }
        confirmColor={
          porCambiarEstado?.estado === "ACTIVO" ? "error" : "success"
        }
        loading={cambiandoEstado}
        onCancel={() => setPorCambiarEstado(null)}
        onConfirm={confirmarCambioEstado}
      />
    </>
  );
}
