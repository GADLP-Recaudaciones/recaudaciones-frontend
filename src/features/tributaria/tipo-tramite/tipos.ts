export interface TipoTramiteTributario {
  id: string;
  codigo: string;
  nombre: string;
  ocurrencia: boolean;
  descripcion: string | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface TipoTramiteTributarioDto {
  codigo: string;
  nombre: string;
  ocurrencia?: boolean;
  descripcion?: string | null;
}