"use client";

import { useState } from "react";
import { Usuario } from "./modal-registro";

const CATEGORIAS = ["Tecnología", "Vehículos", "Motos", "Inmuebles", "Ropa y Moda", "Hogar", "Electrodomésticos", "Deportes", "Niños y bebés", "Empleo", "Servicios", "Otros"];
const ESTADOS = ["Nuevo", "Como nuevo", "Usado", "Para repuestos"];

export function ModalPublicar({
  usuario,
  onPublicar,
  onCerrar,
}: {
  usuario: Usuario;
  onPublicar: (
    titulo: string,
    descripcion: string,
    precio: number,
    moneda: "Bs." | "$us",
    estado: string,
    categoria: string,
    imagenes: string[]
  ) => void;
  onCerrar: () => void;
}) {
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [moneda, setMoneda] = useState<"Bs." | "$us">("Bs.");
  const [estado, setEstado] = useState("Como nuevo");
  const [categoria, setCategoria] = useState("Tecnología");
  const [imagenes, setImagenes] = useState<string[]>([]);

  const manejarImagenes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivos = Array.from(e.target.files || []).slice(0, 8 - imagenes.length);
    archivos.forEach((archivo) => {
      const lector = new FileReader();
      lector.onload = (evento) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxAncho = 800;
          const escala = Math.min(1, maxAncho / img.width);
          canvas.width = img.width * escala;
          canvas.height = img.height * escala;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          const comprimida = canvas.toDataURL("image/jpeg", 0.75);
          setImagenes((prev) => (prev.length < 8 ? [...prev, comprimida] : prev));
        };
        img.src = evento.target?.result as string;
      };
      lector.readAsDataURL(archivo);
    });
    e.target.value = "";
  };

  const quitarImagen = (indice: number) => {
    setImagenes(imagenes.filter((_, i) => i !== indice));
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !precio) return;
    onPublicar(titulo.trim(), descripcion.trim(), Number(precio), moneda, estado, categoria, imagenes);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-900">Publicar nuevo anuncio</h3>
          <button onClick={onCerrar} className="text-gray-400 hover:text-gray-600 text-xl font-bold cursor-pointer">✕</button>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          Publicando como <strong>{usuario.nombre}</strong> ({usuario.ubicacion}, {usuario.departamento})
        </p>
        <form onSubmit={enviar} className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-medium text-gray-700">Fotos del producto ({imagenes.length}/8)</span>
              {imagenes.length > 0 && <span className="text-xs text-emerald-700">La 1.ª será la portada</span>}
            </div>

            {imagenes.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mb-2">
                {imagenes.map((src, i) => (
                  <div key={i} className="relative h-16 rounded-lg overflow-hidden border border-gray-200">
                    <img src={src} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => quitarImagen(i)}
                      className="absolute top-0.5 right-0.5 bg-black/70 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {imagenes.length < 8 && (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-emerald-300 rounded-xl p-4 cursor-pointer hover:bg-emerald-50">
                <span className="text-2xl mb-1">📷</span>
                <span className="text-xs text-gray-600 text-center">
                  Haz clic para añadir fotos (puedes elegir varias a la vez)
                </span>
                <input type="file" accept="image/*" multiple onChange={manejarImagenes} className="hidden" />
              </label>
            )}
          </div>

          <label className="block text-sm font-medium text-gray-700">
            Título del anuncio
            <input
              type="text"
              required
              placeholder="Ej: Computadora Gamer Ryzen 7"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </label>

          <div>
            <span className="block text-sm font-medium text-gray-700 mb-1.5">Estado del producto</span>
            <div className="grid grid-cols-2 gap-2">
              {ESTADOS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEstado(item)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    estado === item
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-gray-700 mb-1">Precio y moneda</span>
            <div className="flex gap-2">
              <div className="flex rounded-lg border border-gray-300 overflow-hidden flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setMoneda("Bs.")}
                  className={`px-3 py-2 text-sm font-bold cursor-pointer ${
                    moneda === "Bs." ? "bg-emerald-700 text-white" : "bg-gray-50 text-gray-700"
                  }`}
                >
                  Bs.
                </button>
                <button
                  type="button"
                  onClick={() => setMoneda("$us")}
                  className={`px-3 py-2 text-sm font-bold cursor-pointer ${
                    moneda === "$us" ? "bg-emerald-700 text-white" : "bg-gray-50 text-gray-700"
                  }`}
                >
                  $us
                </button>
              </div>
              <input
                type="number"
                required
                placeholder={moneda === "Bs." ? "Ej: 4500" : "Ej: 650"}
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <label className="block text-sm font-medium text-gray-700">
            Descripción y componentes
            <textarea
              rows={4}
              placeholder={"Ej:\n- Procesador: Ryzen 7 5700X\n- RAM: 16GB DDR4\n- Tarjeta gráfica: RTX 3060"}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Categoría
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <button type="submit" className="w-full bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold py-2.5 rounded-lg cursor-pointer">
            Publicar ahora
          </button>
        </form>
      </div>
    </div>
  );
}
