"use client";

import { useState } from "react";
import { Usuario } from "./modal-registro";

export interface Producto {
  id: number;
  titulo: string;
  descripcion?: string;
  precio: number;
  moneda?: "Bs." | "$us";
  estado?: string;
  departamento: string;
  ubicacion: string;
  mapaUrl: string;
  categoria: string;
  vendedor: string;
  telefono: string;
  imagen: string;
  imagenes?: string[];
  calificacion?: number;
  resenas?: number;
  vendido?: boolean;
}

export function PerfilUsuario({
  usuario,
  esMiPerfil,
  productosVendedor,
  onEditarPerfil,
  onCambiarFoto,
  onMarcarVendido,
  onEliminarProducto,
  onVolver,
}: {
  usuario: Usuario;
  esMiPerfil: boolean;
  productosVendedor: Producto[];
  onEditarPerfil: () => void;
  onCambiarFoto: (fotoUrl: string) => void;
  onMarcarVendido: (id: number) => void;
  onEliminarProducto: (id: number) => void;
  onVolver: () => void;
}) {
  const [pestana, setPestana] = useState<"en_venta" | "vendidos" | "valoraciones">("en_venta");

  const enVenta = productosVendedor.filter((p) => !p.vendido);
  const vendidos = productosVendedor.filter((p) => p.vendido);
  const iniciales = usuario.nombre
    .split(" ")
    .map((n) => n.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const manejarFotoPerfil = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.item(0);
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = (evento) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxAncho = 300;
        const escala = Math.min(1, maxAncho / img.width);
        canvas.width = img.width * escala;
        canvas.height = img.height * escala;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        onCambiarFoto(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = evento.target?.result as string;
    };
    lector.readAsDataURL(archivo);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <button
        onClick={onVolver}
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
      >
        ← Volver al catálogo
      </button>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
        <div className="h-28 bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500" />
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 mb-4">
            <div className="flex items-end gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-amber-400 border-4 border-white shadow-md flex items-center justify-center text-2xl font-extrabold text-emerald-950 overflow-hidden">
                  {usuario.fotoUrl ? (
                    <img src={usuario.fotoUrl} alt={usuario.nombre} className="w-full h-full object-cover" />
                  ) : (
                    iniciales || "👤"
                  )}
                </div>
                {esMiPerfil && (
                  <label
                    title="Cambiar foto de perfil"
                    className="absolute bottom-0 right-0 bg-emerald-700 hover:bg-emerald-800 text-white w-7 h-7 rounded-full flex items-center justify-center text-xs shadow cursor-pointer border-2 border-white"
                  >
                    📷
                    <input type="file" accept="image/*" onChange={manejarFotoPerfil} className="hidden" />
                  </label>
                )}
              </div>

              <div className="pb-1">
                <h2 className="text-2xl font-bold text-gray-900">{usuario.nombre}</h2>
                <div className="flex items-center gap-1.5 text-sm text-amber-500 font-semibold">
                  <span>★★★★★</span>
                  <span className="text-gray-600 font-normal">(5.0 · Nuevo en QhatuBolivia)</span>
                </div>
              </div>
            </div>

            {esMiPerfil ? (
              <button
                onClick={onEditarPerfil}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold px-4 py-2 rounded-full cursor-pointer self-start sm:self-auto"
              >
                ✏️ Editar perfil
              </button>
            ) : (
              <a
                href={`whatsapp://send?phone=${usuario.telefono}&text=${encodeURIComponent(`Hola ${usuario.nombre}, vi tu perfil en QhatuBolivia.`)}`}
                className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-full self-start sm:self-auto"
              >
                💬 Contactar por WhatsApp
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 pt-3 border-t border-gray-100">
            <span>📍 <strong>{usuario.departamento}</strong>, {usuario.ubicacion}</span>
            {usuario.mapaUrl && (
              <a
                href={usuario.mapaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 font-semibold hover:underline"
              >
                🗺️ Ver ubicación en Google Maps
              </a>
            )}
            <span className="sm:ml-auto text-xs bg-emerald-50 text-emerald-800 font-semibold px-3 py-1 rounded-full">
              ✅ Teléfono verificado (+{usuario.telefono})
            </span>
          </div>
        </div>

        <div className="flex border-t border-gray-200 px-6 gap-6 text-sm font-semibold">
          <button
            onClick={() => setPestana("en_venta")}
            className={`py-3 border-b-2 cursor-pointer ${
              pestana === "en_venta" ? "border-emerald-700 text-emerald-700" : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            En venta ({enVenta.length})
          </button>
          <button
            onClick={() => setPestana("vendidos")}
            className={`py-3 border-b-2 cursor-pointer ${
              pestana === "vendidos" ? "border-emerald-700 text-emerald-700" : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Vendidos ({vendidos.length})
          </button>
          <button
            onClick={() => setPestana("valoraciones")}
            className={`py-3 border-b-2 cursor-pointer ${
              pestana === "valoraciones" ? "border-emerald-700 text-emerald-700" : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Valoraciones (0)
          </button>
        </div>
      </div>

      {pestana === "en_venta" && (
        enVenta.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center text-gray-500">
            <p className="text-4xl mb-2">🛍️</p>
            <p className="font-medium">No hay productos en venta en este momento.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {enVenta.map((p) => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between">
                <div>
                  <div className="h-48 bg-emerald-50 flex items-center justify-center text-6xl overflow-hidden">
                    {p.imagen.startsWith("data:image") || p.imagen.startsWith("http") ? (
                      <img src={p.imagen} alt={p.titulo} className="w-full h-full object-cover" />
                    ) : (
                      p.imagen
                    )}
                  </div>
                  <div className="p-4">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{p.categoria}</span>
                    <p className="text-xl font-bold text-gray-900 mt-2">Bs. {p.precio.toLocaleString("es-BO")}</p>
                    <h3 className="font-medium text-gray-700 text-sm mt-0.5">{p.titulo}</h3>
                  </div>
                </div>
                {esMiPerfil && (
                  <div className="px-4 pb-4 pt-2 border-t border-gray-100 flex gap-2">
                    <button
                      onClick={() => onMarcarVendido(p.id)}
                      className="flex-1 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold py-2 rounded-lg cursor-pointer"
                    >
                      🤝 Marcar vendido
                    </button>
                    <button
                      onClick={() => onEliminarProducto(p.id)}
                      className="text-xs bg-red-50 hover:bg-red-100 text-red-700 font-semibold px-3 py-2 rounded-lg cursor-pointer"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {pestana === "vendidos" && (
        vendidos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center text-gray-500">
            <p className="font-medium">Aún no hay productos marcados como vendidos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {vendidos.map((p) => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-75">
                <div className="relative h-44 bg-gray-100 flex items-center justify-center text-5xl overflow-hidden">
                  {p.imagen.startsWith("data:image") || p.imagen.startsWith("http") ? (
                    <img src={p.imagen} alt={p.titulo} className="w-full h-full object-cover grayscale" />
                  ) : (
                    p.imagen
                  )}
                  <span className="absolute top-3 left-3 bg-gray-900/80 text-white text-xs font-bold px-3 py-1 rounded-full">
                    VENDIDO
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-lg font-bold text-gray-700">Bs. {p.precio.toLocaleString("es-BO")}</p>
                  <h3 className="text-sm text-gray-600">{p.titulo}</h3>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {pestana === "valoraciones" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-500">
          <p className="text-3xl mb-2">⭐</p>
          <p className="font-medium text-gray-700">Este vendedor todavía no tiene reseñas.</p>
          <p className="text-xs mt-1">Las valoraciones aparecerán aquí cuando complete sus primeras ventas.</p>
        </div>
      )}
    </div>
  );
}
