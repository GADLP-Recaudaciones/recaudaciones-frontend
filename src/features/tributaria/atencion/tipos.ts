export const PASOS_ATENCION = [
  { id: "solicitud", titulo: "Solicitud y persona", descripcion: "Complete la información de la atención tributaria." },
  { id: "documentos", titulo: "Documentos", descripcion: "Revise los respaldos requeridos para esta atención." },
  { id: "participantes", titulo: "Participantes", descripcion: "Identifique a las personas que transmiten y reciben el bien." },
  { id: "bien_servicios", titulo: "Bien y servicios", descripcion: "Registre el bien y los datos del hecho generador." },
  { id: "liquidacion", titulo: "Liquidación", descripcion: "Revise la liquidación tributaria vigente." },
  { id: "pago", titulo: "Pago", descripcion: "Registre el pago manualmente o pruebe la simulación de Banco Unión." },
  { id: "finalizacion", titulo: "Finalización", descripcion: "Confirme el cierre del trámite tributario." },
] as const;

export type PasoAtencion = (typeof PASOS_ATENCION)[number];
