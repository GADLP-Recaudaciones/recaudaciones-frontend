"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const CENTRO_LA_PAZ: [number, number] = [-16.5, -68.15];

const MARCADOR_UBICACION = L.divIcon({
  className: "tributaria-map-marker",
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42" aria-hidden="true">
    <path fill="#15536b" stroke="#fff" stroke-width="2" d="M16 1C7.7 1 1 7.7 1 16c0 11 15 25 15 25s15-14 15-25C31 7.7 24.3 1 16 1Z"/>
    <circle cx="16" cy="16" r="5" fill="#fff"/>
  </svg>`,
  iconSize: [32, 42],
  iconAnchor: [16, 42],
  popupAnchor: [0, -38],
});

type MapaBase = "calles" | "satelite";

function crearCapa(mapaBase: MapaBase) {
  if (mapaBase === "satelite") {
    return L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community",
        // Usa la imagen disponible más cercana cuando una zona no tenga
        // teselas de mayor resolución.
        maxNativeZoom: 17,
        maxZoom: 19,
      },
    );
  }

  return L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  });
}

export default function LocationPickerMap({
  latitud,
  longitud,
  onChange,
  mapaBase,
}: {
  latitud: number | null;
  longitud: number | null;
  onChange: (lat: number, lng: number) => void;
  mapaBase: MapaBase;
}) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const mapaRef = useRef<L.Map | null>(null);
  const capaRef = useRef<L.TileLayer | null>(null);
  const marcadorRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor || mapaRef.current) return;

    const centro: [number, number] = latitud !== null && longitud !== null
      ? [latitud, longitud]
      : CENTRO_LA_PAZ;
    const mapa = L.map(contenedor, { scrollWheelZoom: true, maxZoom: 19 })
      .setView(centro, latitud === null ? 12 : 16);
    mapaRef.current = mapa;
    mapa.on("click", (evento) => onChangeRef.current(evento.latlng.lat, evento.latlng.lng));

    return () => {
      mapa.off();
      mapa.remove();
      mapaRef.current = null;
      capaRef.current = null;
      marcadorRef.current = null;
    };
    // The map is created once per mounted container; its initial coordinates
    // are applied by setView and subsequent coordinates are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa) return;

    if (capaRef.current) mapa.removeLayer(capaRef.current);
    const capa = crearCapa(mapaBase);
    capa.addTo(mapa);
    capaRef.current = capa;
  }, [mapaBase]);

  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa) return;

    if (latitud === null || longitud === null) {
      if (marcadorRef.current) mapa.removeLayer(marcadorRef.current);
      marcadorRef.current = null;
      return;
    }

    const posicion: L.LatLngExpression = [latitud, longitud];
    if (!marcadorRef.current) {
      const marcador = L.marker(posicion, { icon: MARCADOR_UBICACION, draggable: true })
        .addTo(mapa)
        .bindPopup("Ubicación del inmueble");
      marcador.on("dragend", () => {
        const punto = marcador.getLatLng();
        onChangeRef.current(punto.lat, punto.lng);
      });
      marcadorRef.current = marcador;
    } else {
      marcadorRef.current.setLatLng(posicion);
    }

    mapa.flyTo(posicion, Math.max(mapa.getZoom(), 16), { duration: 0.5 });
  }, [latitud, longitud]);

  return <div ref={contenedorRef} style={{ height: 320, width: "100%", borderRadius: 12 }} />;
}
