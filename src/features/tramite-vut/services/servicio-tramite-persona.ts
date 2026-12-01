import 'server-only';
import { solicitar } from '@/lib/http/cliente-seguridad';

export interface TramitePersona {
  id: string;
  tramite_id: string;
  persona_natural_id: string | null;
  persona_juridica_id: string | null;
  tipo_persona: 'NATURAL' | 'JURIDICA' | null;
  persona: string | null;
  titular: boolean;
  observacion: string | null;
  estado: string;
  user_created: string | null;
  user_update: string | null;
  user_delete: string | null;
}

export interface ResumenPersonasTramite {
  tramite_id: string;
  titular: TramitePersona | null;
  solicitantes: TramitePersona[];
  representantes: TramitePersona[];
  total_personas: number;
}

export function crearPersonaTramite(
  token: string,
  tramiteId: string,
  data: { persona_natural_id?: string; persona_juridica_id?: string; titular?: boolean; observacion?: string | null },
) {
  return solicitar<TramitePersona>(
    `/tramites/${encodeURIComponent(tramiteId)}/personas`,
    { method: 'POST', token, body: data },
  );
}

export function obtenerResumenPersonasTramite(token: string, tramiteId: string) {
  return solicitar<ResumenPersonasTramite>(
    `/tramites/${encodeURIComponent(tramiteId)}/personas/resumen`,
    { token },
  );
}