"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export function SelectorMapa({
  onSeleccionar,
  onCerrar,
}: {
  onSeleccionar: (url: string) => void;
  onCerrar: () => void;
}) {
  const mapaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mapa: any = null;
    let cancelado = false;

    import("leaflet").then((L) => {
      if (cancelado || !mapaRef.current) return;

      mapa = L.map(mapaRef.current).setView([-17.3935, -66.157], 6);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(mapa);

      let marcador: any = null;

      mapa.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        if (marcador) {
          marcador.setLatLng([lat, lng]);
        } else {
          marcador = L.circleMarker([lat, lng], {
            radius: 10,
            color: "#047857",
            fillColor: "#10b981",
            fillOpacity: 0.9,
          }).addTo(mapa);
        }
              onSeleccionar("https://google.com" + "/maps/search/" + lat.toFixed(6) + "," + lng.toFixed(6));
      });
    });

    return () => {
      cancelado = true;
      if (mapa) mapa.remove();
    };
  }, []);

  return (
    <div className="mt-2 border border-emerald-300 rounded-xl overflow-hidden bg-white shadow-sm">
      <div className="bg-emerald-50 px-3 py-1.5 flex justify-between items-center text-xs text-emerald-900">
        <span>👆 Haz clic en cualquier punto del mapa para marcarlo</span>
        <button type="button" onClick={onCerrar} className="font-bold text-emerald-700 hover:underline cursor-pointer">
          Listo ✓
        </button>
      </div>
      <div ref={mapaRef} className="h-52 w-full z-10" />
    </div>
  );
}
