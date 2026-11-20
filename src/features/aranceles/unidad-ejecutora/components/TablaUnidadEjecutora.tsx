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

import type { UnidadEjecutora } from "../tipos";
import type { TipoArancel } from "../../arancel-tipo/tipos";

import { unidadEjecutoraSchema } from "../schemas/unidad-ejecutora.schema";

import {
  actualizarUnidadEjecutoraAction,
  cambiarEstadoUnidadEjecutoraAction,
  crearUnidadEjecutoraAction,
  listarUnidadesEjecutorasAction,
} from "../acciones";

import { listarTiposArancelAction } from "../../arancel-tipo/acciones";
import { listarUnidadesOrganizacionalesAction } from "@/features/seguridad/unidad-organizacional/acciones";
import { UnidadOrganizacional } from "@/features/seguridad/unidad-organizacional/tipos";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";

const CAMPOS: CampoFormulario[] = [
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
  },
];

function valoresDe(unidad: UnidadEjecutora | null): Record<string, string> {
  return {
    tipo_arancel_id: unidad?.tipo_arancel_id ?? "",
    unidad_organizacional_id: unidad?.unidad_organizacional_id ?? "",
    nombre: unidad?.nombre ?? "",
    codigo: unidad?.codigo ?? "",
  };
}

export function TablaUnidadesEjecutoras() {
  const { puede } = useSession();
  const toast = useToast();

  const listado = useListadoSeguridad(listarUnidadesEjecutorasAction, {
    limit: 10,
    sortBy: "_created_at",
    sortOrder: "DESC",
  });

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    unidad: UnidadEjecutora | null;
  }>({
    abierto: false,
    unidad: null,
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
    useState<UnidadEjecutora | null>(null);

  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  /**
   * Carga tipos de arancel activos y permite buscar por texto.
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
      } finally {
        setCargandoAranceles(false);
      }
    },
    [toast],
  );

  /**
   * Carga unidades organizacionales activas y permite buscar
   * por nombre o código.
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
    (unidad: UnidadEjecutora | null) => {
      setErrorFormulario(null);
      setErroresCampo({});

      setFormulario({
        abierto: true,
        unidad,
      });

      void cargarAranceles();
      void cargarUnidades();
    },
    [cargarAranceles, cargarUnidades],
  );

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
      {
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 110,
        sortable: false,
        filterable: false,
        getActions: (parametros) => {
          const acciones = [];

          if (puede(PERMISOS.unidadEjecutoraEditar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirFormulario(parametros.row)}
              />,
            );
          }

          if (puede(PERMISOS.unidadEjecutoraGestionar)) {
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
        tipo_arancel_id: texto(valores.tipo_arancel_id),
        unidad_organizacional_id: texto(valores.unidad_organizacional_id),
        nombre: texto(valores.nombre),
        codigo: texto(valores.codigo),
      };

      const resultado = formulario.unidad
        ? await actualizarUnidadEjecutoraAction(formulario.unidad.id, datos)
        : await crearUnidadEjecutoraAction(datos);

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        setFormulario({ abierto: false, unidad: null });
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
      const resultado = await cambiarEstadoUnidadEjecutoraAction(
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

      <DataTable<UnidadEjecutora>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={String(listado.parametros.search ?? "")}
        onSearchChange={(valor) => listado.actualizarFiltro("search", valor)}
        searchPlaceholder="Buscar por código o nombre..."
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(modelo) =>
          listado.cambiarOrden(
            modelo[0]?.field,
            modelo[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          puede(PERMISOS.unidadEjecutoraCrear)
            ? () => abrirFormulario(null)
            : undefined
        }
        createLabel="Nueva unidad ejecutora"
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
          formulario.unidad
            ? "Editar unidad ejecutora"
            : "Nueva unidad ejecutora"
        }
        campos={CAMPOS}
        valoresIniciales={valoresDe(formulario.unidad)}
        guardando={guardando}
        error={errorFormulario}
        esquema={unidadEjecutoraSchema}
        erroresServidor={erroresCampo}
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
        textoGuardar={formulario.unidad ? "Guardar cambios" : "Registrar"}
        onCerrar={() => {
          if (!guardando) {
            setErroresCampo({});
            setFormulario({
              abierto: false,
              unidad: null,
            });
          }
        }}
        onGuardar={guardar}
      />

      <ConfirmDialog
        open={porCambiarEstado !== null}
        title={
          porCambiarEstado?.estado === "ACTIVO"
            ? "Desactivar unidad ejecutora"
            : "Activar unidad ejecutora"
        }
        message={
          porCambiarEstado
            ? `¿Confirmas ${
                porCambiarEstado.estado === "ACTIVO" ? "desactivar" : "activar"
              } la unidad ejecutora ${porCambiarEstado.nombre}?`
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
