import { NextRequest, NextResponse } from "next/server";

/** Proxy de geocodificación OpenStreetMap para búsqueda de direcciones desde cliente. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? 5);
  const limit = Number.isInteger(limitParam) ? Math.min(Math.max(limitParam, 1), 5) : 5;

  if (query.length < 4) {
    return NextResponse.json({ message: "Ingrese al menos 4 caracteres para buscar." }, { status: 400 });
  }

  const params = new URLSearchParams({ q: query, format: "jsonv2", limit: String(limit), addressdetails: "0" });
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      headers: {
        Accept: "application/json",
        "Accept-Language": "es",
        "User-Agent": "RecaudacionesGADLP/1.0 (geocodificacion de inmuebles)",
      },
      next: { revalidate: 86400 },
    });
    if (!response.ok) {
      return NextResponse.json({ message: "El servicio de búsqueda de lugares no está disponible." }, { status: 502 });
    }

    const resultados = await response.json() as Array<{ display_name?: string; lat?: string; lon?: string }>;
    return NextResponse.json(resultados.flatMap((item) => {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      return item.display_name && Number.isFinite(lat) && Number.isFinite(lng)
        ? [{ displayName: item.display_name, lat, lng }]
        : [];
    }), { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch {
    return NextResponse.json({ message: "No se pudo consultar el servicio de búsqueda de lugares." }, { status: 502 });
  }
}
