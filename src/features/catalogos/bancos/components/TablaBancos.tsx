"use client";

import { bancoSchema } from "../schemas/banco.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaBancos.tsx
 *
 * Listado y formulario de bancos del catálogo.
 */

import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { Banco } from "../tipos";
import {
  actualizarBancoAction,
  cambiarEstadoBancoAction,
  crearBancoAction,
  listarBancosAction,
} from "../acciones";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";

const CAMPOS_BANCO: CampoFormulario[] = [
  { nombre: "nombre", etiqueta: "Nombre", requerido: true, maxLength: 100 },
  {
    nombre: "codigo_bc",
    etiqueta: "Código BC",
    maxLength: 10,
    ayuda: "Se propone con las iniciales del nombre y puedes editarlo.",
    generarAlCambiar: {
      campoOrigen: "nombre",
      generar: generarCodigoBanco,
    },
  },
];

function generarCodigoBanco(nombre: string): string {
  const palabrasIgnoradas = new Set([
    "DE",
    "DEL",
    "LA",
    "EL",
    "LOS",
    "LAS",
    "Y",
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
    .slice(0, 10);
}

export function TablaBancos() {
  const columnas: GridColDef<Banco>[] = [
    { field: "nombre", headerName: "Nombre", minWidth: 240, flex: 1.5 },
    { field: "codigo_bc", headerName: "Código BC", minWidth: 120, flex: 0.5 },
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
  ];

  return (
    <TablaRecurso<Banco>
      cargar={listarBancosAction}
      esquema={bancoSchema}
      columnas={columnas}
      campos={CAMPOS_BANCO}
      valoresIniciales={(fila) => ({
        nombre: fila?.nombre ?? "",
        codigo_bc: fila?.codigo_bc ?? "",
      })}
      crear={crearBancoAction}
      actualizar={actualizarBancoAction}
      cambiarEstado={cambiarEstadoBancoAction}
      permisos={{
        crear: PERMISOS.bancoCrear,
        editar: PERMISOS.bancoEditar,
        activar: PERMISOS.bancoActivar,
        desactivar: PERMISOS.bancoEliminar,
      }}
      etiquetaCrear="Nuevo banco"
      etiquetaEntidad="banco"
      searchPlaceholder="Buscar banco por nombre…"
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
