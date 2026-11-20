"use client";

import { useMemo, useState } from "react";
import { Alert } from "@mui/material";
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

import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";

import type { TipoArancel } from "../tipos";

import {
  actualizarTipoArancelAction,
  cambiarEstadoTipoArancelAction,
  crearTipoArancelAction,
  listarTiposArancelAction,
} from "../acciones";

import { tipoArancelSchema } from "../schemas/arancel-tipo.schema";

/**
 * Grupos disponibles para los tipos de arancel.
 */
export enum GrupoTipoArancel {
  TRIBUTARIA = "TRIBUTARIA",
  TRAMITES_VUT = "TRAMITES_VUT",
  MINERIA = "MINERIA",
}

/**
 * Opciones del selector de grupos.
 */
const GRUPOS_ARANCEL: OpcionSelect[] = [
  {
    valor: GrupoTipoArancel.TRIBUTARIA,
    etiqueta: "Tributaria",
  },
  {
    valor: GrupoTipoArancel.TRAMITES_VUT,
    etiqueta: "Trámites VUT",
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
    tipo: "text",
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
 * Obtiene los valores iniciales del formulario.
 */
function valoresDe(tipoArancel: TipoArancel | null): Record<string, string> {
  return {
    nombre: tipoArancel?.nombre ?? "",
    tipo: tipoArancel?.tipo ?? "",
    grupo: tipoArancel?.grupo ?? "",
  };
}

export function TablaTiposArancel() {
  const { puede } = useSession();
  const toast = useToast();

  const listado = useListadoSeguridad(listarTiposArancelAction, {
    limit: 10,
    sortBy: "_created_at",
    sortOrder: "DESC",
  });

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    tipoArancel: TipoArancel | null;
  }>({
    abierto: false,
    tipoArancel: null,
  });

  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const [porCambiarEstado, setPorCambiarEstado] = useState<TipoArancel | null>(
    null,
  );

  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  /**
   * Abre el formulario para crear o editar.
   */
  const abrirFormulario = (tipoArancel: TipoArancel | null) => {
    setErrorFormulario(null);
    setErroresCampo({});

    setFormulario({
      abierto: true,
      tipoArancel,
    });
  };

  /**
   * Columnas de la tabla.
   */
  const columnas = useMemo<GridColDef<TipoArancel>[]>(
    () => [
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
          GRUPOS_ARANCEL.find((grupo) => grupo.valor === fila.grupo)
            ?.etiqueta ?? fila.grupo,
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

          if (puede(PERMISOS.arancelTipoEditar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirFormulario(parametros.row)}
              />,
            );
          }

          if (puede(PERMISOS.arancelTipoGestionar)) {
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
    [puede],
  );

  /**
   * Guarda un tipo de arancel nuevo o actualizado.
   */
  const guardar = async (valores: ValoresFormulario) => {
    setGuardando(true);
    setErrorFormulario(null);
    setErroresCampo({});

    try {
      const datos = {
        nombre: texto(valores.nombre),
        tipo: texto(valores.tipo),
        grupo: texto(valores.grupo),
      };

      const resultado = formulario.tipoArancel
        ? await actualizarTipoArancelAction(formulario.tipoArancel.id, datos)
        : await crearTipoArancelAction(datos);

      if (resultado.ok) {
        toast.success(resultado.mensaje);

        setFormulario({
          abierto: false,
          tipoArancel: null,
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

  /**
   * Confirma la activación o desactivación.
   */
  const confirmarCambioEstado = async () => {
    if (!porCambiarEstado) return;

    setCambiandoEstado(true);

    try {
      const resultado = await cambiarEstadoTipoArancelAction(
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

      <DataTable<TipoArancel>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={String(listado.parametros.search ?? "")}
        onSearchChange={(valor) => listado.actualizarFiltro("search", valor)}
        searchPlaceholder="Buscar por código, nombre, tipo o grupo..."
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(modelo) =>
          listado.cambiarOrden(
            modelo[0]?.field,
            modelo[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          puede(PERMISOS.arancelTipoCrear)
            ? () => abrirFormulario(null)
            : undefined
        }
        createLabel="Nuevo tipo de arancel"
        extraToolbar={
          <SelectorEstado
            valor={String(listado.parametros.status ?? "TODOS")}
            onChange={(valor) => listado.actualizarFiltro("status", valor)}
          />
        }
      />

      <DialogoFormulario
        abierto={formulario.abierto}
        titulo={
          formulario.tipoArancel
            ? "Editar tipo de arancel"
            : "Nuevo tipo de arancel"
        }
        campos={CAMPOS}
        valoresIniciales={valoresDe(formulario.tipoArancel)}
        guardando={guardando}
        error={errorFormulario}
        esquema={tipoArancelSchema}
        erroresServidor={erroresCampo}
        textoGuardar={formulario.tipoArancel ? "Guardar cambios" : "Registrar"}
        onCerrar={() => {
          if (!guardando) {
            setErroresCampo({});
            setFormulario({
              abierto: false,
              tipoArancel: null,
            });
          }
        }}
        onGuardar={guardar}
      />

      <ConfirmDialog
        open={porCambiarEstado !== null}
        title={
          porCambiarEstado?.estado === "ACTIVO"
            ? "Desactivar tipo de arancel"
            : "Activar tipo de arancel"
        }
        message={
          porCambiarEstado
            ? `¿Confirmas ${
                porCambiarEstado.estado === "ACTIVO" ? "desactivar" : "activar"
              } el tipo de arancel ${porCambiarEstado.nombre}?`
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
