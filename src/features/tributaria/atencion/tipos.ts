export const PASOS_ATENCION = [
  "Solicitud y persona",
  "Bien y transmisión",
  "Participantes",
  "Documentos",
  "Valoración y revisión",
  "Pago",
  "Control y resultado",
  "Entrega",
] as const;

export type PasoAtencion = (typeof PASOS_ATENCION)[number];
