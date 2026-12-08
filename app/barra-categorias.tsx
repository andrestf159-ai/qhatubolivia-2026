"use client";

import { useState } from "react";

export const LISTA_CATEGORIAS = [
  { nombre: "Todas", icono: "⊞" },
  { nombre: "Tecnología", icono: "📱" },
  { nombre: "Vehículos", icono: "🚗" },
  { nombre: "Motos", icono: "🏍️" },
  { nombre: "Inmuebles", icono: "🏠" },
  { nombre: "Ropa y Moda", icono: "👕" },
  { nombre: "Hogar", icono: "🛋️" },
  { nombre: "Electrodomésticos", icono: "🔌" },
  { nombre: "Deportes", icono: "🚲" },
  { nombre: "Niños y bebés", icono: "🧸" },
  { nombre: "Empleo", icono: "💼" },
  { nombre: "Servicios", icono: "🛠️" },
  { nombre: "Otros", icono: "📦" },
];

const DESTACADAS = ["Tecnología", "Vehículos", "Ropa y Moda", "Inmuebles", "Hogar", "Deportes"];

export function BarraCategorias({
  categoriaActiva,
  onSeleccionar,
}: {
  categoriaActiva: string;
  onSeleccionar: (cat: string) => void;
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const elegir = (cat: string) => {
    onSeleccionar(cat);
    setMenuAbierto(false);
  };

  return (
    <>
      {/* Barra horizontal estilo Wallapop debajo del buscador */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 flex items-center gap-6 overflow-x-auto text-sm">
          <button
            onClick={() => setMenuAbierto(true)}
            className="flex items-center gap-2 py-3 font-semibold text-gray-800 hover:text-emerald-700 whitespace-nowrap cursor-pointer border-b-2 border-transparent"
          >
            <span className="text-lg leading-none">☰</span>
            <span>Todas las categorías</span>
          </button>

          <div className="h-4 w-px bg-gray-200 flex-shrink-0" />

          {DESTACADAS.map((cat) => (
            <button
              key={cat}
              onClick={() => elegir(cat)}
              className={`py-3 whitespace-nowrap font-medium border-b-2 transition-colors cursor-pointer ${
                categoriaActiva === cat
                  ? "border-emerald-700 text-emerald-700 font-semibold"
                  : "border-transparent text-gray-600 hover:text-emerald-700"
              }`}
            >
              {cat}
            </button>
          ))}

          {categoriaActiva !== "Todas" && !DESTACADAS.includes(categoriaActiva) && (
            <button
              onClick={() => elegir(categoriaActiva)}
              className="py-3 whitespace-nowrap font-semibold border-b-2 border-emerald-700 text-emerald-700 cursor-pointer"
            >
              {categoriaActiva}
            </button>
          )}
        </div>
      </nav>

      {/* Panel lateral desplegable izquierdo */}
      {menuAbierto && (
        <div onClick={() => setMenuAbierto(false)} className="fixed inset-0 bg-black/40 z-50 flex">
          <aside
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-80 max-w-[85vw] h-full shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Todas las categorías</h3>
              <button
                onClick={() => setMenuAbierto(false)}
                className="text-gray-400 hover:text-gray-700 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2">
              {LISTA_CATEGORIAS.map((item) => {
                const activa = categoriaActiva === item.nombre;
                return (
                  <button
                    key={item.nombre}
                    onClick={() => elegir(item.nombre)}
                    className={`w-full flex items-center justify-between px-5 py-3 text-left text-sm transition-colors cursor-pointer ${
                      activa
                        ? "bg-emerald-50 text-emerald-800 font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-lg w-6 text-center">{item.icono}</span>
                      <span>{item.nombre === "Todas" ? "Ver todo el catálogo" : item.nombre}</span>
                    </span>
                    <span className="text-gray-400 text-xs">›</span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
