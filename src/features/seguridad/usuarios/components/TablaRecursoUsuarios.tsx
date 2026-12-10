"use client";

import { useMemo, useState } from "react";
import { Alert } from "@mui/material";
import type { GridColDef, GridRowParams } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { DataTable } from "@/common/components/DataTable";
import { AccionConTooltip } from "@/features/shared/crud/AccionConTooltip";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import { DialogoFormularioUsuarios } from "./DialogoFormularioUsuarios";
import type { EsquemaFormulario } from "@/features/shared/schemas/zod";
import type {
  CampoFormulario,
  OpcionSelect,
  PermisosRecurso,
  ValorFormulario,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

/**
 * Módulo: Común / CRUD
 * Archivo: TablaRecurso.tsx
 *
 * Tabla de recurso reutilizable: listado paginado, búsqueda, alta, edición
 * y cambio de estado. Los permisos se evalúan para ocultar botones, pero
 * cada Server Action vuelve a validarlos antes de escribir.
 */
export function TablaRecursoUsuarios<T extends { id: string; estado: string }>({
  cargar,
  columnas,
  campos,
  valoresIniciales,
  esquema,
  esquemaEdicion,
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
  ocultarCamposFormulario,
  onEditar,
}: {
  cargar: (parametros: ParametrosListado) => Promise<ResultadoListado<T>>;
  columnas: GridColDef<T>[];
  campos: CampoFormulario[];
  valoresIniciales: (fila: T | null) => ValoresFormulario;
  /** Esquema Zod que valida el formulario antes de enviarlo. */
  esquema?: EsquemaFormulario;
  /** Esquema opcional específico para validar una edición. */
  esquemaEdicion?: EsquemaFormulario;
  crear: (valores: ValoresFormulario) => Promise<ResultadoAccion>;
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
  ocultarEditar?: boolean;
  ocultarEstado?: boolean;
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
  accionesExtra?: (
    fila: T,
    recargar: () => void,
  ) => React.ReactNode[];
  abrirCreacionEnBloque?: () => void;
  onRowClick?: (parametros: GridRowParams<T>) => void;
  /** Campos del formulario que deben ocultarse para el registro actual. */
  ocultarCamposFormulario?: (fila: T | null) => string[];
  /**
   * Se ejecuta justo antes de abrir el formulario de edición.
   * Se usa para precargar datos (p. ej. si el usuario es admin).
   * Si devuelve una promesa, el formulario espera a que se resuelva
   * antes de abrirse, evitando que los campos ocultos parpadeen.
   */
    onEditar?: (fila: T) => boolean | Promise<boolean>;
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
  const [esAdminFormulario, setEsAdminFormulario] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const [porCambiarEstado, setPorCambiarEstado] = useState<T | null>(null);
  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  const columnasConAcciones = useMemo<GridColDef<T>[]>(() => {
    const hayAccionesFijas =
      (!ocultarEditar && puede(permisos.editar)) ||
      (!ocultarEstado && puede(permisos.estado));
    const hayAcciones =
      hayAccionesFijas || Boolean(accionesExtra);

    if (!hayAcciones) {
      return columnas;
    }

    return [
      ...columnas,
      {
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        /*
         * Ancho ampliado para que quepan todas las acciones:
         * Editar, Activar/Desactivar, Ver unidades, Roles y
         * Reasignar ventanilla.
         */
        width: 180,
        sortable: false,
        filterable: false,
        getActions: (parametros) => {
          const acciones: React.ReactNode[] = [];

                    if (
            !ocultarEditar &&
            puede(permisos.editar) &&
            parametros.row.estado === "ACTIVO"
          ) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={
                  <AccionConTooltip
                    titulo={`Editar ${etiquetaEntidad}`}
                    icono={<EditOutlinedIcon />}
                  />
                }
                label="Editar"
                onClick={async () => {
                  setErrorFormulario(null);
                  setErroresCampo({});
                  
                  // Verificamos si es admin ANTES de abrir el formulario
                  const esAdmin = await onEditar?.(parametros.row);
                  setEsAdminFormulario(Boolean(esAdmin));
                  
                  setFormulario({ abierto: true, fila: parametros.row });
                }}
              />,
            );
          }

          if (!ocultarEstado && puede(permisos.estado)) {
            const etiquetaEstado =
              parametros.row.estado === "ACTIVO" ? "Desactivar" : "Activar";
            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  <AccionConTooltip
                    titulo={`${etiquetaEstado} ${etiquetaEntidad}`}
                    icono={
                      parametros.row.estado === "ACTIVO" ? (
                        <BlockOutlinedIcon />
                      ) : (
                        <CheckCircleOutlineOutlinedIcon />
                      )
                    }
                  />
                }
                label={etiquetaEstado}
                onClick={() => setPorCambiarEstado(parametros.row)}
              />,
            );
          }

          if (accionesExtra) {
            acciones.push(
              ...accionesExtra(parametros.row, listado.recargar),
            );
          }

          return acciones;
        },
      },
    ];
  }, [
    columnas,
    permisos.editar,
    permisos.estado,
    puede,
    ocultarEditar,
    ocultarEstado,
    accionesExtra,
    listado.recargar,
    onEditar,
  ]);

  const guardar = async (valores: ValoresFormulario) => {
    setGuardando(true);
    setErrorFormulario(null);
    const resultado = formulario.fila
      ? await actualizar(formulario.fila.id, valores)
      : await crear(valores);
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
      {listado.error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {listado.error}
        </Alert>
      ) : null}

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
        onSortChange={(modelo) =>
          listado.cambiarOrden(
            modelo[0]?.field,
            modelo[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          !ocultarCrear && puede(permisos.crear)
            ? () => {
                if (abrirCreacionEnBloque) {
                  abrirCreacionEnBloque();
                  return;
                }

                setErrorFormulario(null);
                setErroresCampo({});
                setEsAdminFormulario(false); // Al crear, siempre mostramos sucursal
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

      <DialogoFormularioUsuarios
        fila={formulario.fila}
        abierto={formulario.abierto}
        titulo={titulo}
        campos={campos}
        valoresIniciales={valoresIniciales(formulario.fila)}
        guardando={guardando}
        error={errorFormulario}
        esquema={formulario.fila ? (esquemaEdicion ?? esquema) : esquema}
        erroresServidor={erroresCampo}
        opcionesDinamicas={
          formularioProps?.opcionesDinamicas ?? opcionesDinamicas
        }
        cargandoOpciones={
          formularioProps?.cargandoOpciones ?? cargandoOpciones
        }
        onBuscarOpciones={
          formularioProps?.onBuscarOpciones ?? onBuscarOpciones
        }
        onBuscarCampo={formularioProps?.onBuscarCampo}
        ocultarCampos={ocultarCamposFormulario?.(formulario.fila)}
        esAdmin={esAdminFormulario}
        textoGuardar={formulario.fila ? "Guardar cambios" : "Registrar"}
        esEdicion={formulario.fila !== null}
        onCerrar={() => {
          if (!guardando) setFormulario({ abierto: false, fila: null });
        }}
        onGuardar={guardar}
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