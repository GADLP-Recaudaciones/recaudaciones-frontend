import { NextResponse } from "next/server";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { sesionParaAccion } from "@/features/seguridad/auth/services/guardias";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ ingresoId: string }> },
) {
  try {
    const { ingresoId } = await params;
    const { token } = await sesionParaAccion(PERMISOS.tramiteArancelTramiteVer);
    const base = (
      process.env.SECURITY_API_URL ??
      process.env.NEXT_PUBLIC_RECAUDACIONES_API_URL
    )?.replace(/\/+$/, "");
    if (!base) {
      return NextResponse.json(
        { message: "No se configuró la URL del backend." },
        { status: 503 },
      );
    }

    const respuesta = await fetch(
      `${base}/ingresos-tramite/${encodeURIComponent(ingresoId)}/liquidacion/impresion`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    );
    if (!respuesta.ok || !respuesta.body) {
      const body = await respuesta.text();
      return new NextResponse(body || "No se pudo generar la impresión.", {
        status: respuesta.status || 404,
        headers: {
          "Content-Type":
            respuesta.headers.get("content-type") ??
            "text/plain; charset=utf-8",
        },
      });
    }

    const headers = new Headers({
      "Content-Type":
        respuesta.headers.get("content-type") ?? "text/html; charset=utf-8",
      "Content-Disposition":
        respuesta.headers.get("content-disposition") ?? "inline",
      "Cache-Control": "no-store",
    });
    return new NextResponse(respuesta.body, { status: 200, headers });
  } catch (error) {
    return NextResponse.json(
      {
        message: "No se pudo generar la hoja de impresión.",
        detail: error instanceof Error ? error.message : "Error desconocido",
      },
      { status: 500 },
    );
  }
}
