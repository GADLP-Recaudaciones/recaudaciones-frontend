"use client";

import { personaNaturalSchema } from "../schemas/persona-natural.schema";
/**
 * Módulo: Catálogos
 * Archivo: TablaPersonasNaturales.tsx
 *
 * Listado y formulario de personas naturales.
 */

import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type {
  CampoFormulario,
  OpcionSelect,
} from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { PersonaNatural } from "../tipos";
import {
  actualizarPersonaNaturalAction,
  cambiarEstadoPersonaNaturalAction,
  crearPersonaNaturalAction,
  listarPersonasNaturalesAction,
} from "../acciones";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";

const opcionesExpedido: OpcionSelect[] = [
  { valor: "LP", etiqueta: "La Paz" },
  { valor: "OR", etiqueta: "Oruro" },
  { valor: "PT", etiqueta: "Potosí" },
  { valor: "CB", etiqueta: "Cochabamba" },
  { valor: "SC", etiqueta: "Santa Cruz" },
  { valor: "CH", etiqueta: "Chuquisaca" },
  { valor: "TJ", etiqueta: "Tarija" },
  { valor: "BE", etiqueta: "Beni" },
  { valor: "PD", etiqueta: "Pando" },
];

export function TablaPersonasNaturales() {
  const columnas: GridColDef<PersonaNatural>[] = [
    {
      field: "numero_documento",
      headerName: "Documento",
      minWidth: 160,
      flex: 0.8,
      valueGetter: (_valor, fila) =>
        `${fila.tipo_documento} ${fila.numero_documento}${fila.complemento ? `-${fila.complemento}` : ""}`,
    },
    { field: "nombres", headerName: "Nombres", minWidth: 200, flex: 1 },
    {
      field: "apellidos",
      headerName: "Apellidos",
      minWidth: 220,
      flex: 1.1,
      valueGetter: (_valor, fila) =>
        [fila.apellido_paterno, fila.apellido_materno]
          .filter(Boolean)
          .join(" ") || "—",
    },
    {
      field: "telefono",
      headerName: "Teléfono",
      minWidth: 130,
      flex: 0.5,
      valueGetter: (_valor, fila) => fila.telefono ?? "—",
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
  ];

  const campos: CampoFormulario[] = [
    {
      nombre: "tipo_documento",
      etiqueta: "Tipo de documento",
      requerido: true,
      maxLength: 20,
    },
    {
      nombre: "numero_documento",
      etiqueta: "Número de documento",
      requerido: true,
      maxLength: 30,
    },
    { nombre: "complemento", etiqueta: "Complemento", maxLength: 10 },
    {
      nombre: "expedido",
      etiqueta: "Expedido (Departamento)",
      tipo: "select",
      opciones: opcionesExpedido,
    },
    { nombre: "nombres", etiqueta: "Nombres", requerido: true, maxLength: 150 },
    {
      nombre: "apellido_paterno",
      etiqueta: "Apellido paterno",
      requerido: true,
      maxLength: 150,
    },
    {
      nombre: "apellido_materno",
      etiqueta: "Apellido materno",
      maxLength: 150,
    },
    {
      nombre: "apellido_casada",
      etiqueta: "Apellido de casada",
      maxLength: 150,
    },
    {
      nombre: "fecha_nacimiento",
      etiqueta: "Fecha de nacimiento",
      tipo: "date",
      requerido: true,
    },
    {
      nombre: "telefono",
      etiqueta: "Teléfono",
      requerido: true,
      maxLength: 20,
    },
    { nombre: "email", etiqueta: "Correo", tipo: "email" },
    {
      nombre: "domicilio",
      etiqueta: "Domicilio",
      tipo: "multiline",
      maxLength: 250,
    },
  ];

  return (
    <TablaRecurso<PersonaNatural>
      cargar={listarPersonasNaturalesAction}
      esquema={personaNaturalSchema}
      columnas={columnas}
      campos={campos}
      valoresIniciales={(fila) => ({
        tipo_documento: fila?.tipo_documento ?? "CI",
        numero_documento: fila?.numero_documento ?? "",
        complemento: fila?.complemento ?? "",
        expedido: fila?.expedido ?? "",
        nombres: fila?.nombres ?? "",
        apellido_paterno: fila?.apellido_paterno ?? "",
        apellido_materno: fila?.apellido_materno ?? "",
        apellido_casada: fila?.apellido_casada ?? "",
        fecha_nacimiento: fila?.fecha_nacimiento?.slice(0, 10) ?? "",
        telefono: fila?.telefono ?? "",
        email: fila?.email ?? "",
        domicilio: fila?.domicilio ?? "",
      })}
      crear={crearPersonaNaturalAction}
      actualizar={actualizarPersonaNaturalAction}
      cambiarEstado={cambiarEstadoPersonaNaturalAction}
      permisos={{
        crear: PERMISOS.personaNaturalGestionar,
        editar: PERMISOS.personaNaturalGestionar,
        estado: PERMISOS.personaNaturalGestionar,
      }}
      etiquetaCrear="Nueva persona natural"
      etiquetaEntidad="persona natural"
      searchPlaceholder="Buscar por documento, nombres o apellidos…"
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
