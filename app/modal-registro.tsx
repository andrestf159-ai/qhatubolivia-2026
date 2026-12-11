"use client";

import { useState } from "react";
import { SelectorMapa } from "./selector-mapa";

export interface Usuario {
  nombre: string;
  departamento: string;
  ubicacion: string;
  telefono: string;
  mapaUrl?: string;
  fotoUrl?: string;
}

const DEPARTAMENTOS = [
  "La Paz", "Santa Cruz", "Cochabamba", "Oruro", "Potosí",
  "Chuquisaca", "Tarija", "Beni", "Pando", "Otro / Exterior",
];

const PAISES = [
  { iso: "bo", nombre: "Bolivia", codigo: "591" },
  { iso: "ar", nombre: "Argentina", codigo: "54" },
  { iso: "cl", nombre: "Chile", codigo: "56" },
  { iso: "pe", nombre: "Perú", codigo: "51" },
  { iso: "br", nombre: "Brasil", codigo: "55" },
  { iso: "py", nombre: "Paraguay", codigo: "595" },
  { iso: "co", nombre: "Colombia", codigo: "57" },
  { iso: "es", nombre: "España", codigo: "34" },
  { iso: "us", nombre: "EE. UU.", codigo: "1" },
];

function Bandera({ iso }: { iso: string }) {
  return (
    <img
            src={"https://flagcdn.com" + "/w40/" + iso + ".png"}
      alt={iso}
      className="w-5 h-3.5 object-cover rounded-xs border border-gray-200 shrink-0"
    />
  );
}

export function ModalRegistro({
  usuario,
  onGuardar,
  onCerrar,
}: {
  usuario: Usuario | null;
  onGuardar: (u: Usuario) => void;
  onCerrar: () => void;
}) {
  const paisInicial = PAISES.find((p) => usuario?.telefono.startsWith(p.codigo)) || PAISES.at(0)!;
  const numeroInicial = usuario?.telefono.startsWith(paisInicial.codigo)
    ? usuario.telefono.slice(paisInicial.codigo.length)
    : usuario?.telefono || "";

  const [nombre, setNombre] = useState(usuario?.nombre || "");
  const [departamento, setDepartamento] = useState(usuario?.departamento || "Santa Cruz");
  const [ubicacion, setUbicacion] = useState(usuario?.ubicacion || "");
  const [pais, setPais] = useState(paisInicial);
  const [abiertoPaises, setAbiertoPaises] = useState(false);
  const [telefono, setTelefono] = useState(numeroInicial);
  const [mapaUrl, setMapaUrl] = useState(usuario?.mapaUrl || "");
  const [verMapaInteractivo, setVerMapaInteractivo] = useState(false);
  const [cargandoGps, setCargandoGps] = useState(false);

  const detectarUbicacion = () => {
    if (!navigator.geolocation) return alert("Tu navegador no soporta GPS.");
    setCargandoGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMapaUrl("https://google.com" + "/maps/search/" + pos.coords.latitude + "," + pos.coords.longitude);
        setCargandoGps(false);
      },
      () => {
        alert("No se pudo obtener la ubicación. Revisa los permisos.");
        setCargandoGps(false);
      }
    );
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const limpio = telefono.replace(/\D/g, "");
    onGuardar({
      nombre: nombre.trim(),
      departamento,
      ubicacion: ubicacion.trim(),
      telefono: pais.codigo + limpio,
      mapaUrl: mapaUrl.trim(),
      fotoUrl: usuario?.fotoUrl,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-900">
            {usuario ? "Editar mis datos" : "Crear cuenta en QhatuBolivia"}
          </h3>
          <button onClick={onCerrar} className="text-gray-400 hover:text-gray-600 text-xl font-bold cursor-pointer">✕</button>
        </div>
        <form onSubmit={enviar} className="space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Nombre completo o tienda
            <input type="text" required placeholder="Ej: Andrés Torrez" value={nombre} onChange={(e) => setNombre(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Departamento o Región
            <select value={departamento} onChange={(e) => setDepartamento(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg">
              {DEPARTAMENTOS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Dirección / Zona
            <input type="text" required placeholder="Ej: Sebastián Pagador" value={ubicacion} onChange={(e) => setUbicacion(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </label>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
              <span className="text-sm font-medium text-gray-700">Ubicación en Mapa</span>
              <div className="flex gap-1.5">
                <button type="button" onClick={detectarUbicacion} className="text-xs bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-semibold px-2 py-1 rounded-md cursor-pointer">
                  {cargandoGps ? "..." : "📍 Mi GPS"}
                </button>
                <button type="button" onClick={() => setVerMapaInteractivo(!verMapaInteractivo)} className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold px-2 py-1 rounded-md cursor-pointer">
                  🗺️ Marcar en mapa
                </button>
              </div>
            </div>
            <input type="url" placeholder="Elige en el mapa o usa tu GPS" value={mapaUrl} onChange={(e) => setMapaUrl(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            {verMapaInteractivo && (
              <SelectorMapa
                onSeleccionar={(url) => setMapaUrl(url)}
                onCerrar={() => setVerMapaInteractivo(false)}
              />
            )}
          </div>

          <div className="relative">
            <span className="block text-sm font-medium text-gray-700 mb-1">WhatsApp (Elige tu país)</span>
            <div className="flex">
              <button
                type="button"
                onClick={() => setAbiertoPaises(!abiertoPaises)}
                className="flex items-center gap-2 px-3 py-2 rounded-l-lg border border-r-0 border-gray-300 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium cursor-pointer"
              >
                <Bandera iso={pais.iso} />
                <span>+{pais.codigo}</span>
                <span className="text-xs text-gray-500">▼</span>
              </button>
              <input
                type="tel"
                required
                placeholder="Número sin código"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-r-lg"
              />
            </div>

            {abiertoPaises && (
              <div className="absolute left-0 bottom-12 w-56 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto z-50">
                {PAISES.map((p) => (
                  <button
                    key={p.codigo}
                    type="button"
                    onClick={() => {
                      setPais(p);
                      setAbiertoPaises(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left hover:bg-emerald-50 cursor-pointer"
                  >
                    <Bandera iso={p.iso} />
                    <span className="font-medium text-gray-800">{p.nombre}</span>
                    <span className="text-gray-500 ml-auto">+{p.codigo}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg cursor-pointer">Guardar datos</button>
        </form>
      </div>
    </div>
  );
}
