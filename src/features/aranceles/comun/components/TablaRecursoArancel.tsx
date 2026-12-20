"use client";

import { useMemo, useState } from "react";
import { Tooltip } from "@mui/material";
import type { GridColDef, GridRowParams } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { DataTable } from "@/common/components/DataTable";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import type { EsquemaFormulario } from "@/features/shared/schemas/zod";
import {
  CampoFormulario,
  OpcionSelect,
  PermisosRecurso,
  ValorFormulario,
  ValoresFormulario,
} from "./tipos";
import { DialogoFormularioArancel } from "./DialogoFormularioArancel";

/**
 * Módulo: Común / CRUD
 * Archivo: TablaRecurso.tsx
 *
 * Tabla de recurso reutilizable: listado paginado, búsqueda, alta, edición
 * y cambio de estado. Los permisos se evalúan para ocultar botones, pero
 * cada Server Action vuelve a validarlos antes de escribir.
 */
export function TablaRecursoArancel<T extends { id: string; estado: string }>({
  cargar,
  columnas,
  campos,
  valoresIniciales,
  esquema,
  crear,
  actualizar,
  cambiarEstado,
  permisos,
  etiquetaCrear,
  etiquetaEntidad,
  searchPlaceholder,
  extraToolbar,
  toolbarActions,
  filtrosDinamicos,
  tituloFormulario,
  mostrarRefrescar = false,
  erroresServidorComoToast = false,
  hideSearch = false,
  ocultarCrear = false,
  ocultarEditar = false,
  ocultarEstado = false,
  opcionesDinamicas,
  cargandoOpciones,
  onBuscarOpciones,
  formularioProps,
  accionesExtra,
  abrirCreacionEnBloque,
  onRowClick,
  onVer,
}: {
  cargar: (parametros: ParametrosListado) => Promise<ResultadoListado<T>>;
  columnas: GridColDef<T>[];
  campos: CampoFormulario[];
  valoresIniciales: (fila: T | null) => ValoresFormulario;
  /** Esquema Zod que valida el formulario antes de enviarlo. */
  esquema?: EsquemaFormulario;
  crear?: (valores: ValoresFormulario) => Promise<ResultadoAccion>;
  actualizar: (
    id: string,
    valores: ValoresFormulario,
  ) => Promise<ResultadoAccion>;
  cambiarEstado: (id: string) => Promise<ResultadoAccion>;
  permisos: PermisosRecurso;
  etiquetaCrear: string;
  etiquetaEntidad: string;
  searchPlaceholder?: string;
  extraToolbar?: React.ReactNode | ((recargar: () => void) => React.ReactNode);
  toolbarActions?: (recargar: () => void) => React.ReactNode;
  filtrosDinamicos?: (
    parametros: ParametrosListado,
    actualizarFiltro: (clave: string, valor: string | undefined) => void,
  ) => React.ReactNode;
  tituloFormulario?: (fila: T | null) => string;
  /** Muestra un botón para limpiar filtros y volver a consultar el listado. */
  mostrarRefrescar?: boolean;
  /** Muestra errores generales devueltos por el servidor como toast. */
  erroresServidorComoToast?: boolean;
  /** Oculta el buscador de texto para reemplazarlo por filtros de campo. */
  hideSearch?: boolean;
  ocultarCrear?: boolean;
  ocultarEditar?: boolean | ((fila: T) => boolean);
  ocultarEstado?: boolean;
  onVer?: (fila: T) => void;
  /**
   * Propiedades OPCIONALES para realizar busquedas dinamicas a traves de solicitudes
   */
  opcionesDinamicas?: Record<string, OpcionSelect[]>;
  cargandoOpciones?: Record<string, boolean>;
  onBuscarOpciones?: Record<string, (search?: string) => void | Promise<void>>;
  formularioProps?: {
    opcionesDinamicas?: Record<string, OpcionSelect[]>;
    cargandoOpciones?: Record<string, boolean>;
    onBuscarOpciones?: Record<
      string,
      (search?: string) => void | Promise<void>
    >;
    onBuscarCampo?: (
      nombre: string,
      valor: string,
    ) => Promise<Partial<Record<string, ValorFormulario>> | void>;
  };
  accionesExtra?: (fila: T, recargar: () => void) => React.ReactNode[];
  abrirCreacionEnBloque?: () => void;
  onRowClick?: (parametros: GridRowParams<T>) => void;
}) {
  const { puede } = useSession();
  const toast = useToast();
  const listado = useListadoSeguridad(cargar, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    fila: T | null;
  }>({ abierto: false, fila: null });
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const [porCambiarEstado, setPorCambiarEstado] = useState<T | null>(null);
  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  /**
   * Normalizamos las columnas del padre:
   * - `filterable` por defecto en `false`, porque el único filtrado real es
   *   la búsqueda server-side. El menú de filtro del header aplicaba filtros
   *   de cliente sobre la página actual, "parecía" que filtraba pero no, y
   *   dejaba la tabla vacía hasta refrescar.
   */
  const columnasBase = useMemo<GridColDef<T>[]>(
    () =>
      columnas.map((col) => ({
        ...col,
        filterable: col.filterable ?? false,
        sortable: col.sortable ?? false,
      })),
    [columnas],
  );

  const columnasConAcciones = useMemo<GridColDef<T>[]>(() => {
    const hayAccionesFijas =
      Boolean(onVer) ||
      (puede(permisos.editar) &&
        (typeof ocultarEditar === "function" || !ocultarEditar)) ||
      (!ocultarEstado && puede(permisos.estado));
    const hayAcciones = hayAccionesFijas || Boolean(accionesExtra);

    if (!hayAcciones) {
      return columnasBase;
    }

    return [
      ...columnasBase,
      {
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 240,
        minWidth: 240,
        sortable: false,
        filterable: false,
        getActions: (parametros) => {
          const acciones: React.ReactNode[] = [];

          const ocultarEdicion =
            typeof ocultarEditar === "function"
              ? ocultarEditar(parametros.row)
              : ocultarEditar;
          if (onVer) {
            acciones.push(
              <GridActionsCellItem
                key="ver"
                icon={
                  <Tooltip title="Ver detalle">
                    <VisibilityOutlinedIcon />
                  </Tooltip>
                }
                label="Ver"
                onClick={() => onVer(parametros.row)}
              />,
            );
          }
          if (!ocultarEdicion && puede(permisos.editar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={
                  <Tooltip title="Editar">
                    <EditOutlinedIcon />
                  </Tooltip>
                }
                label="Editar"
                onClick={() => {
                  setErrorFormulario(null);
                  setErroresCampo({});
                  setFormulario({ abierto: true, fila: parametros.row });
                }}
              />,
            );
          }

          if (!ocultarEstado && puede(permisos.estado)) {
            const esActivo = parametros.row.estado === "ACTIVO";
            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  <Tooltip title={esActivo ? "Desactivar" : "Activar"}>
                    {esActivo ? (
                      <BlockOutlinedIcon />
                    ) : (
                      <CheckCircleOutlineOutlinedIcon />
                    )}
                  </Tooltip>
                }
                label={esActivo ? "Desactivar" : "Activar"}
                onClick={() => setPorCambiarEstado(parametros.row)}
              />,
            );
          }

          if (accionesExtra) {
            acciones.push(...accionesExtra(parametros.row, listado.recargar));
          }

          return acciones;
        },
      },
    ];
  }, [
    columnasBase,
    permisos.editar,
    permisos.estado,
    puede,
    ocultarEditar,
    ocultarEstado,
    accionesExtra,
    onVer,
    listado.recargar,
  ]);

  const guardar = async (valores: ValoresFormulario) => {
    setGuardando(true);
    setErrorFormulario(null);

    let resultado: ResultadoAccion;

    if (formulario.fila) {
      resultado = await actualizar(formulario.fila.id, valores);
    } else if (crear) {
      resultado = await crear(valores);
    } else {
      setGuardando(false);
      toast.error("No hay acción de creación configurada.");
      return;
    }

    setGuardando(false);

    if (resultado.ok) {
      toast.success(resultado.mensaje);
      setErroresCampo({});
      setFormulario({ abierto: false, fila: null });
      listado.recargar();
    } else {
      setErroresCampo(resultado.errores ?? {});

      if (erroresServidorComoToast) {
        setErrorFormulario(null);
        toast.error(resultado.mensaje);
      } else {
        setErrorFormulario(resultado.mensaje);
      }
    }
  };

  const confirmarEstado = async () => {
    if (!porCambiarEstado) return;
    setCambiandoEstado(true);
    const resultado = await cambiarEstado(porCambiarEstado.id);
    setCambiandoEstado(false);
    if (resultado.ok) {
      toast.success(resultado.mensaje);
      setPorCambiarEstado(null);
      listado.recargar();
    } else {
      toast.error(resultado.mensaje);
    }
  };

  const titulo =
    tituloFormulario?.(formulario.fila) ??
    (formulario.fila
      ? `Editar ${etiquetaEntidad}`
      : `Nuevo ${etiquetaEntidad}`);
  const contenidoExtraToolbar =
    typeof extraToolbar === "function"
      ? extraToolbar(listado.recargar)
      : extraToolbar;

  return (
    <>
      <DataTable<T>
        rows={listado.filas}
        columns={columnasConAcciones}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        onRefresh={
          mostrarRefrescar ? listado.limpiarFiltrosYRecargar : undefined
        }
        hideSearch={hideSearch}
        searchPlaceholder={searchPlaceholder ?? "Buscar…"}
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(modelo) => {
          // Bug previo: al deseleccionar el orden (tercer clic en el header),
          // `modelo` llega vacío y se llamaba cambiarOrden(undefined, "DESC"),
          // lo que dejaba `sortBy` en undefined y rompía búsquedas posteriores.
          const primero = modelo[0];
          if (!primero?.field) return;
          listado.cambiarOrden(
            primero.field,
            primero.sort === "asc" ? "ASC" : "DESC",
          );
        }}
        onCreate={
          !ocultarCrear && puede(permisos.crear)
            ? () => {
                if (abrirCreacionEnBloque) {
                  abrirCreacionEnBloque();
                  return;
                }

                setErrorFormulario(null);
                setErroresCampo({});
                setFormulario({ abierto: true, fila: null });
              }
            : undefined
        }
        createLabel={etiquetaCrear}
        toolbarActions={toolbarActions?.(listado.recargar)}
        extraToolbar={
          filtrosDinamicos || extraToolbar ? (
            <>
              {filtrosDinamicos?.(listado.parametros, listado.actualizarFiltro)}
              {contenidoExtraToolbar}
            </>
          ) : undefined
        }
        onRowClick={onRowClick}
      />

      <DialogoFormularioArancel
        abierto={formulario.abierto}
        titulo={titulo}
        campos={campos}
        valoresIniciales={valoresIniciales(formulario.fila)}
        guardando={guardando}
        error={errorFormulario}
        esquema={esquema}
        erroresServidor={erroresCampo}
        opcionesDinamicas={
          formularioProps?.opcionesDinamicas ?? opcionesDinamicas
        }
        cargandoOpciones={formularioProps?.cargandoOpciones ?? cargandoOpciones}
        onBuscarOpciones={formularioProps?.onBuscarOpciones ?? onBuscarOpciones}
        onBuscarCampo={formularioProps?.onBuscarCampo}
        textoGuardar={formulario.fila ? "Guardar cambios" : "Registrar"}
        onCerrar={() => {
          if (!guardando) setFormulario({ abierto: false, fila: null });
        }}
        onGuardar={guardar}
        esEdicion={formulario.fila !== null}
      />

      <ConfirmDialog
        open={porCambiarEstado !== null}
        title={
          porCambiarEstado?.estado === "ACTIVO"
            ? `Desactivar ${etiquetaEntidad}`
            : `Activar ${etiquetaEntidad}`
        }
        message={
          porCambiarEstado
            ? `¿Confirmas ${
                porCambiarEstado.estado === "ACTIVO" ? "desactivar" : "activar"
              } este registro?`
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
        onConfirm={confirmarEstado}
      />
    </>
  );
}
