"use client";

import { useState } from "react";
import { PASOS_ATENCION } from "../tipos";

/** Estado y navegación secuencial del recorrido de atención tributaria. */
export function useAtencionTributariaWizard() {
  const [indice, setIndice] = useState(0);
  const paso = PASOS_ATENCION[indice];

  return {
    indice,
    paso,
    pasos: PASOS_ATENCION,
    irA: setIndice,
    anterior: () => setIndice((actual) => Math.max(0, actual - 1)),
    siguiente: () => setIndice((actual) => Math.min(actual + 1, PASOS_ATENCION.length - 1)),
    esPrimero: indice === 0,
    esUltimo: indice === PASOS_ATENCION.length - 1,
  };
}
