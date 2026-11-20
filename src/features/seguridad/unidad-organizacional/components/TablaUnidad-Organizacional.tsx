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

import { texto, numero } from "@/features/shared/schemas/campos";

import { UnidadOrganizacionalSchema } from "../schemas/unidad-organizacional.schema";
import type { UnidadOrganizacional } from "../tipos";
import { generarCodigo, normalizarCodigo } from "../utils/generar-codigo";

import { PERMISOS } from "../../comun/constantes";
import { useSession } from "../../auth/components/SessionProvider";
import { useListadoSeguridad } from "../../comun/hooks/useListadoSeguridad";
import { EtiquetaEstado } from "../../comun/components/EtiquetaEstado";
import { SelectorEstado } from "../../comun/components/SelectorEstado";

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
      { valor: "DEPARTAMENTO", etiqueta: "DEPARTAMENTO" },
      { valor: "COORDINACION", etiqueta: "COORDINACIÓN" },
      { valor: "DIVISION", etiqueta: "DIVISIÓN" },
      { valor: "AREA", etiqueta: "ÁREA" },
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
    tipo: "number",
    requerido: true,
    min: 2000,
    max: 2100,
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
  const { puede } = useSession();
  const toast = useToast();

  const listado = useListadoSeguridad(listarUnidadesOrganizacionalesAction, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    unidad: UnidadOrganizacional | null;
  }>({
    abierto: false,
    unidad: null,
  });

  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [opcionesUnidades, setOpcionesUnidades] = useState<OpcionSelect[]>([]);
  const [cargandoUnidades, setCargandoUnidades] = useState(false);

  const [porCambiarEstado, setPorCambiarEstado] =
    useState<UnidadOrganizacional | null>(null);

  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  /**
   * Carga las unidades activas para el select.
   * El parámetro search permite filtrar por nombre o código.
   */
  const cargarUnidades = useCallback(
    async (unidadActualId?: string, search = "") => {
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
          resultado.pagina.items
            .filter((unidad) => unidad.id !== unidadActualId)
            .map((unidad) => ({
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
   * Abre el formulario y carga las opciones del select.
   */
  const abrirFormulario = useCallback(
    (unidad: UnidadOrganizacional | null) => {
      setErrorFormulario(null);
      setErroresCampo({});

      setFormulario({
        abierto: true,
        unidad,
      });

      void cargarUnidades(unidad?.id);
    },
    [cargarUnidades],
  );

  const columnas = useMemo<GridColDef<UnidadOrganizacional>[]>(
    () => [
      {
        field: "codigo",
        headerName: "Código",
        minWidth: 150,
        flex: 0.7,
      },
      {
        field: "nombre",
        headerName: "Nombre",
        minWidth: 230,
        flex: 1.2,
      },
      {
        field: "tipo",
        headerName: "Tipo",
        minWidth: 140,
        flex: 0.7,
      },
      {
        field: "gestion",
        headerName: "Gestión",
        minWidth: 100,
        flex: 0.5,
      },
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
        valueGetter: (_valor, fila) => fila.responsable_creacion ?? "—",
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

          if (puede(PERMISOS.unidadOrganizacionalEditar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirFormulario(parametros.row)}
              />,
            );
          }

          if (puede(PERMISOS.unidadOrganizacionalEstado)) {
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
        codigo: normalizarCodigo(texto(valores.codigo)),
        nombre: texto(valores.nombre),
        tipo: texto(valores.tipo),
        gestion: numero(valores.gestion),
        unidad_superior_id: texto(valores.unidad_superior_id) || null,
      };

      const resultado = formulario.unidad
        ? await actualizarUnidadOrganizacionalAction(
            formulario.unidad.id,
            datos,
          )
        : await crearUnidadOrganizacionalAction(datos);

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
      const resultado = await cambiarEstadoUnidadOrganizacionalAction(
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

      <DataTable<UnidadOrganizacional>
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
          puede(PERMISOS.unidadOrganizacionalCrear)
            ? () => abrirFormulario(null)
            : undefined
        }
        createLabel="Nueva unidad organizacional"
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
            ? "Editar unidad organizacional"
            : "Nueva unidad organizacional"
        }
        campos={CAMPOS}
        valoresIniciales={valoresDe(formulario.unidad)}
        guardando={guardando}
        error={errorFormulario}
        esquema={UnidadOrganizacionalSchema}
        erroresServidor={erroresCampo}
        opcionesDinamicas={{ unidad_superior_id: opcionesUnidades }}
        cargandoOpciones={{ unidad_superior_id: cargandoUnidades }}
        onBuscarOpciones={{
          unidad_superior_id: (busqueda) =>
            cargarUnidades(formulario.unidad?.id, busqueda),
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
            ? "Desactivar unidad organizacional"
            : "Activar unidad organizacional"
        }
        message={
          porCambiarEstado
            ? `¿Confirmas ${
                porCambiarEstado.estado === "ACTIVO" ? "desactivar" : "activar"
              } la unidad ${porCambiarEstado.nombre}?`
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