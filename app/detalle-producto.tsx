"use client";

import { useState } from "react";
import { Producto } from "./perfil-usuario";

export function DetalleProducto({
  producto,
  onVerVendedor,
  onCerrar,
}: {
  producto: Producto;
  onVerVendedor: () => void;
  onCerrar: () => void;
}) {
  const listaFotos =
    producto.imagenes && producto.imagenes.length > 0 ? producto.imagenes : [producto.imagen];
  const [indiceFoto, setIndiceFoto] = useState(0);
  const fotoActual = listaFotos[indiceFoto] || producto.imagen;
  const moneda = producto.moneda || "Bs.";

  const anterior = () => setIndiceFoto((prev) => (prev === 0 ? listaFotos.length - 1 : prev - 1));
  const siguiente = () => setIndiceFoto((prev) => (prev === listaFotos.length - 1 ? 0 : prev + 1));

  return (
    <div
      onClick={onCerrar}
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl max-h-[90vh] flex flex-col md:flex-row"
      >
        <div className="md:w-1/2 bg-gray-900 flex flex-col justify-between min-h-[280px] max-h-[480px] relative">
          <div className="flex-1 flex items-center justify-center overflow-hidden relative bg-emerald-50">
            {fotoActual.startsWith("data:image") || fotoActual.startsWith("http") ? (
              <img src={fotoActual} alt={producto.titulo} className="w-full h-full object-contain bg-gray-900" />
            ) : (
              <span className="text-8xl">{fotoActual}</span>
            )}

            {listaFotos.length > 1 && (
              <>
                <button
                  onClick={anterior}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white w-9 h-9 rounded-full flex items-center justify-center text-xl font-bold cursor-pointer"
                >
                  ‹
                </button>
                <button
                  onClick={siguiente}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white w-9 h-9 rounded-full flex items-center justify-center text-xl font-bold cursor-pointer"
                >
                  ›
                </button>
                <span className="absolute top-3 left-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full">
                  {indiceFoto + 1} / {listaFotos.length}
                </span>
              </>
            )}
          </div>

          {listaFotos.length > 1 && (
            <div className="flex gap-2 p-2 bg-gray-950 overflow-x-auto justify-center">
              {listaFotos.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setIndiceFoto(i)}
                  className={`w-12 h-12 rounded-lg overflow-hidden border-2 cursor-pointer flex-shrink-0 ${
                    indiceFoto === i ? "border-amber-400" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={src} alt={`Miniatura ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                  {producto.categoria}
                </span>
                {producto.estado && (
                  <span className="text-xs font-semibold bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
                    {producto.estado}
                  </span>
                )}
              </div>
              <button
                onClick={onCerrar}
                className="text-gray-400 hover:text-gray-700 text-xl font-bold cursor-pointer leading-none"
              >
                ✕
              </button>
            </div>

            <p className="text-3xl font-extrabold text-emerald-700 mt-3">
              {moneda} {producto.precio.toLocaleString("es-BO")}
            </p>
            <h2 className="text-xl font-bold text-gray-900 mt-1">{producto.titulo}</h2>

            <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-gray-600 space-y-1">
              <p>
                📍 <strong>{producto.departamento}</strong> — {producto.ubicacion}
              </p>
              {producto.mapaUrl && (
                <a
                  href={producto.mapaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-xs font-semibold text-emerald-700 hover:underline"
                >
                  🗺️ Abrir ubicación exacta en Google Maps
                </a>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Descripción y detalles
              </h4>
              <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100">
                {producto.descripcion || "El vendedor no añadió una descripción adicional."}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200 space-y-3">
            <button
              onClick={onVerVendedor}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-gray-50 hover:bg-emerald-50 border border-gray-200 cursor-pointer text-left"
            >
              <span className="text-sm font-semibold text-gray-800">👤 {producto.vendedor}</span>
              <span className="text-xs text-emerald-700 font-semibold">Ver perfil →</span>
            </button>

            <a
              href={`whatsapp://send?phone=${producto.telefono}&text=${encodeURIComponent(
                `Hola ${producto.vendedor}, vi tu anuncio "${producto.titulo}" (${moneda} ${producto.precio}) en QhatuBolivia.`
              )}`}
              className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl shadow-sm"
            >
              💬 Contactar por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
