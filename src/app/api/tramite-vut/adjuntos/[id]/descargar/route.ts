import { NextResponse } from "next/server";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { sesionParaAccion } from "@/features/seguridad/auth/services/guardias";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { token } = await sesionParaAccion(PERMISOS.tramiteArancelTramiteVer);
    const base = (
      process.env.SECURITY_API_URL ??
      process.env.NEXT_PUBLIC_RECAUDACIONES_API_URL
    )?.replace(/\/+$/, "");
    if (!base)
      return NextResponse.json(
        { message: "No se configuró la URL del backend." },
        { status: 503 },
      );
    const respuesta = await fetch(
      `${base}/tramite-vut/adjuntos/${encodeURIComponent(id)}/descargar`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
    if (!respuesta.ok || !respuesta.body) {
      return NextResponse.json(
        { message: "No se pudo descargar el adjunto." },
        { status: respuesta.status || 404 },
      );
    }
    const headers = new Headers();
    for (const key of [
      "content-type",
      "content-disposition",
      "content-length",
    ]) {
      const value = respuesta.headers.get(key);
      if (value) headers.set(key, value);
    }
    return new NextResponse(respuesta.body, { status: 200, headers });
  } catch {
    return NextResponse.json(
      { message: "No se pudo descargar el adjunto." },
      { status: 401 },
    );
  }
}
