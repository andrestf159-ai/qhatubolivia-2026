   "use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

interface FiltroUbicacionProps {
  ubicacionActual: { lat: number; lng: number } | null;
  nombreActual: string;
  radioActual: number | null;
  onAplicar: (
    ubicacion: { lat: number; lng: number } | null,
    nombre: string,
    radio: number | null
  ) => void;
  onCerrar: () => void;
}

export function FiltroUbicacion({
  ubicacionActual,
  nombreActual,
  radioActual,
  onAplicar,
  onCerrar,
}: FiltroUbicacionProps) {
  const mapaRef = useRef<HTMLDivElement>(null);
  const mapaInstancia = useRef<any>(null);
  const circuloRef = useRef<any>(null);
  const puntoRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);

  const [coords, setCoords] = useState<{ lat: number; lng: number }>(
    ubicacionActual || { lat: -17.3935, lng: -66.157 }
  );
  const [nombreLugar, setNombreLugar] = useState(
    nombreActual || "Cochabamba, Bolivia"
  );
  const [busquedaLugar, setBusquedaLugar] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [radio, setRadio] = useState<number>(radioActual ?? 10);

  useEffect(() => {
    let cancelado = false;

    import("leaflet").then((L) => {
      if (cancelado || !mapaRef.current) return;
      leafletRef.current = L;

      const mapa = L.map(mapaRef.current).setView([coords.lat, coords.lng], 12);
      mapaInstancia.current = mapa;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(mapa);

      const circulo = L.circle([coords.lat, coords.lng], {
        radius: radio * 1000,
        color: "#2563eb",
        weight: 2,
        fillColor: "#3b82f6",
        fillOpacity: 0.22,
      }).addTo(mapa);
      circuloRef.current = circulo;

      const punto = L.circleMarker([coords.lat, coords.lng], {
        radius: 7,
        color: "#ffffff",
        weight: 2,
        fillColor: "#2563eb",
        fillOpacity: 1,
      }).addTo(mapa);
      puntoRef.current = punto;

      mapa.fitBounds(circulo.getBounds(), { padding: [24, 24] });

      mapa.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        setCoords({ lat, lng });
        setNombreLugar(`Zona marcada (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
      });
    });

    return () => {
      cancelado = true;
      if (mapaInstancia.current) {
        mapaInstancia.current.remove();
        mapaInstancia.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapaInstancia.current || !circuloRef.current || !puntoRef.current) return;
    circuloRef.current.setLatLng([coords.lat, coords.lng]);
    circuloRef.current.setRadius(radio * 1000);
    puntoRef.current.setLatLng([coords.lat, coords.lng]);
    mapaInstancia.current.fitBounds(circuloRef.current.getBounds(), {
      padding: [24, 24],
    });
  }, [coords, radio]);

  const usarMiGps = () => {
    if (!navigator.geolocation) {
      alert("Tu navegador no soporta GPS.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setNombreLugar("Mi ubicación actual (GPS)");
      },
      () => {
        alert("Activa el permiso de ubicación en tu navegador.");
      }
    );
  };

  const buscarZona = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!busquedaLugar.trim()) return;
    setBuscando(true);
    try {
     const url = "https://nominatim." + "openstreetmap.org/search?format=json&countrycodes=bo&q=" + encodeURIComponent(busquedaLugar);
      const res = await fetch(url);
      const data = await res.json();
      if (data && data.length > 0) {
        const lugar = data[0];
        setCoords({ lat: parseFloat(lugar.lat), lng: parseFloat(lugar.lon) });
        setNombreLugar(lugar.display_name.split(",").slice(0, 2).join(","));
      } else {
        alert("No se encontró esa zona en Bolivia. Prueba con otra ciudad o barrio.");
      }
    } catch {
      alert("Error al buscar la ubicación.");
    } finally {
      setBuscando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
        {/* Cabecera */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="w-8" />
          <h3 className="text-lg font-bold text-gray-900">Cambiar ubicación</h3>
          <button
            type="button"
            onClick={onCerrar}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Controles */}
        <div className="p-5 space-y-3.5">
          <form onSubmit={buscarZona} className="flex gap-2">
            <input
              type="text"
              value={busquedaLugar}
              onChange={(e) => setBusquedaLugar(e.target.value)}
              placeholder="Buscar ciudad, zona o barrio en Bolivia..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={buscando}
              className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-semibold cursor-pointer"
            >
              {buscando ? "..." : "Buscar"}
            </button>
          </form>

          <div className="flex items-center justify-between gap-2 bg-gray-50 px-3.5 py-2.5 rounded-xl border border-gray-200">
            <div className="min-w-0">
              <p className="text-[11px] text-gray-500">Ubicación seleccionada</p>
              <p className="text-sm font-semibold text-gray-900 truncate">
                📍 {nombreLugar}
              </p>
            </div>
            <button
              type="button"
              onClick={usarMiGps}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer"
            >
              🧭 Usar mi GPS
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              Radio
            </label>
            <select
              value={radio}
              onChange={(e) => setRadio(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium text-gray-900 bg-white cursor-pointer focus:outline-none focus:border-blue-600"
            >
              <option value={1}>1 kilómetro</option>
              <option value={2}>2 kilómetros</option>
              <option value={5}>5 kilómetros</option>
              <option value={10}>10 kilómetros</option>
              <option value={25}>25 kilómetros</option>
              <option value={50}>50 kilómetros</option>
              <option value={100}>100 kilómetros</option>
            </select>
          </div>

          {/* Mapa interactivo */}
          <div className="relative rounded-xl overflow-hidden border border-gray-300">
            <div ref={mapaRef} className="h-64 w-full z-10" />
            <p className="bg-gray-50 text-[11px] text-gray-500 px-3 py-1.5 border-t border-gray-200">
              💡 Haz clic en cualquier punto del mapa para mover el centro del radio
            </p>
          </div>
        </div>

        {/* Botones inferiores */}
        <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-3">
          {radioActual !== null ? (
            <button
              type="button"
              onClick={() => {
                onAplicar(null, "", null);
                onCerrar();
              }}
              className="px-3.5 py-2 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-200 cursor-pointer"
            >
              Ver todo el país
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={() => {
              onAplicar(coords, nombreLugar, radio);
              onCerrar();
            }}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm cursor-pointer ml-auto"
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
}
