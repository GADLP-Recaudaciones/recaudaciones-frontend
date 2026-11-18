export const PASOS_ATENCION = [
  { id: "solicitud", titulo: "Solicitud y persona", descripcion: "Complete la información de la atención tributaria." },
  { id: "bien", titulo: "Bien y transmisión", descripcion: "Registre el bien y los datos del hecho generador." },
  { id: "participantes", titulo: "Participantes", descripcion: "Identifique a las personas que transmiten y reciben el bien." },
  { id: "documentos", titulo: "Documentos", descripcion: "Revise los respaldos requeridos para esta atención." },
  { id: "valoracion", titulo: "Valoración y revisión", descripcion: "Revise los datos y la valoración disponible." },
  { id: "pago", titulo: "Pago", descripcion: "Consulte el estado del cobro y los comprobantes." },
  { id: "control", titulo: "Control y resultado", descripcion: "Verifique la atención y prepare el resultado." },
  { id: "entrega", titulo: "Entrega", descripcion: "Identifique al receptor y registre la entrega." },
] as const;

export type PasoAtencion = (typeof PASOS_ATENCION)[number];
