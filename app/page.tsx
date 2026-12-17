"use client";

import { useState, useEffect } from "react";
import { ModalRegistro, Usuario } from "./modal-registro";
import { ModalPublicar } from "./modal-publicar";
import { PerfilUsuario, Producto } from "./perfil-usuario";
import { DetalleProducto } from "./detalle-producto";
import { BarraCategorias } from "./barra-categorias";
import { supabase } from "./supabase";

const PRODUCTOS_INICIALES: Producto[] = [
  {
    id: 1,
    titulo: "iPhone 14 Pro 256GB",
    descripcion: "- Estado: Como nuevo (batería al 96%)\n- Incluye caja original y cable USB-C\n- Libre para cualquier operador",
    precio: 6200,
    departamento: "Santa Cruz",
    ubicacion: "Equipetrol, 3er Anillo",
    mapaUrl: "https://google.com",
    categoria: "Tecnología",
    vendedor: "Carlos M.",
    telefono: "59170000001",
    imagen: "📱",
    calificacion: 4.9,
    resenas: 14,
  },
  {
    id: 2,
    titulo: "Chompa de Alpaca 100%",
    descripcion: "- Tejida a mano en La Paz\n- Talla M y L disponibles\n- Suave, abrigada e hipoalergénica",
    precio: 280,
    departamento: "La Paz",
    ubicacion: "Sopocachi, Plaza Avaroa",
    mapaUrl: "https://google.com",
    categoria: "Ropa y Moda",
    vendedor: "Tejidos Illimani",
    telefono: "59170000002",
    imagen: "🧥",
    calificacion: 5.0,
    resenas: 32,
  },
  {
    id: 3,
    titulo: "Bicicleta Aro 29",
    descripcion: "- Marco de aluminio ligero\n- 21 velocidades Shimano\n- Frenos de disco hidráulicos",
    precio: 1850,
    departamento: "Cochabamba",
    ubicacion: "Cala Cala",
    mapaUrl: "",
    categoria: "Deportes",
    vendedor: "Luis R.",
    telefono: "59170000003",
    imagen: "🚲",
    calificacion: 4.8,
    resenas: 9,
  },
];

const DEPARTAMENTOS = ["Todos", "La Paz", "Santa Cruz", "Cochabamba", "Oruro", "Potosí", "Chuquisaca", "Tarija", "Beni", "Pando"];

export default function Home() {
  const [productos, setProductos] = useState<Producto[]>(PRODUCTOS_INICIALES);
  const [busqueda, setBusqueda] = useState("");
  const [depto, setDepto] = useState("Todos");
  const [categoria, setCategoria] = useState("Todas");
  const [favoritos, setFavoritos] = useState<number[]>([]);
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [verRegistro, setVerRegistro] = useState(false);
  const [verPublicar, setVerPublicar] = useState(false);
  const [perfilActivo, setPerfilActivo] = useState<Usuario | null>(null);
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);
    useEffect(() => {
    const hayModalAbierto = Boolean(
      verRegistro || verPublicar || perfilActivo || productoSeleccionado
    );

    if (hayModalAbierto && !window.history.state?.modal) {
      window.history.pushState({ modal: true }, "");
    }

    const alPulsarAtras = () => {
      if (productoSeleccionado) setProductoSeleccionado(null);
      else if (perfilActivo) setPerfilActivo(null);
      else if (verPublicar) setVerPublicar(false);
      else if (verRegistro) setVerRegistro(false);
    };

    window.addEventListener("popstate", alPulsarAtras);
    return () => window.removeEventListener("popstate", alPulsarAtras);
  }, [verRegistro, verPublicar, perfilActivo, productoSeleccionado]);

  const cargarProductos = async () => {
    const { data } = await supabase
      .from("productos")
      .select("*")
      .order("id", { ascending: false });

    if (data && data.length > 0) {
      const formateados: Producto[] = data.map((item) => ({
        id: item.id,
        titulo: item.titulo,
        descripcion: item.descripcion || "",
        precio: Number(item.precio),
        moneda: (item.moneda as "Bs." | "$us") || "Bs.",
        estado: item.estado || "",
        departamento: item.departamento,
        ubicacion: item.ubicacion,
        mapaUrl: item.mapa_url || "",
        categoria: item.categoria,
        vendedor: item.vendedor,
        telefono: item.telefono,
        imagen: item.imagen,
        imagenes: item.imagenes || [item.imagen],
        calificacion: Number(item.calificacion ?? 5.0),
        resenas: Number(item.resenas ?? 1),
        vendido: Boolean(item.vendido),
      }));
      setProductos(formateados);
    }
  };

  useEffect(() => {
    const guardado = localStorage.getItem("qhatu_usuario");
    if (guardado) setUsuario(JSON.parse(guardado));
    cargarProductos();
  }, []);

  const guardarUsuario = (nuevo: Usuario) => {
    setUsuario(nuevo);
    localStorage.setItem("qhatu_usuario", JSON.stringify(nuevo));
    if (perfilActivo) setPerfilActivo(nuevo);
    setVerRegistro(false);
  };

  const toggleFavorito = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setFavoritos((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };
  const agregarProducto = async (
    titulo: string,
    descripcion: string,
    precio: number,
    moneda: "Bs." | "$us",
    estado: string,
    categoria: string,
    imagenes: string[]
  ) => {
    if (!usuario) return;
    const portada = imagenes[0] || "📦";
    const { error } = await supabase.from("productos").insert([
      {
        titulo,
        descripcion,
        precio,
        moneda,
        estado,
        departamento: usuario.departamento,
        ubicacion: usuario.ubicacion,
        mapa_url: usuario.mapaUrl || "",
        categoria,
        vendedor: usuario.nombre,
        telefono: usuario.telefono,
        imagen: portada,
        imagenes,
        calificacion: 5.0,
        resenas: 1,
        vendido: false,
      },
    ]);

    if (error) {
      alert("Error al guardar en la nube: " + error.message);
      return;
    }

    await cargarProductos();
    setVerPublicar(false);
  };

  const marcarVendido = async (id: number) => {
    await supabase.from("productos").update({ vendido: true }).eq("id", id);
    setProductos(productos.map((p) => (p.id === id ? { ...p, vendido: true } : p)));
  };

  const eliminarProducto = async (id: number) => {
    await supabase.from("productos").delete().eq("id", id);
    setProductos(productos.filter((p) => p.id !== id));
  };

    const [radioKm, setRadioKm] = useState<number | null>(null);
  const [miUbicacion, setMiUbicacion] = useState<{ lat: number; lng: number } | null>(null);

  const extraerCoords = (url?: string) => {
    if (!url) return null;
    const match = url.match(/(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
    return match ? { lat: parseFloat(match[1]), lng: parseFloat(match[2]) } : null;
  };

  const calcularKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const cambiarRadioKm = (nuevoRadio: number | null) => {
    if (nuevoRadio === null) {
      setRadioKm(null);
      return;
    }
    if (miUbicacion) {
      setRadioKm(nuevoRadio);
      return;
    }
    const coordsPerfil = extraerCoords(usuario?.mapaUrl);
    if (coordsPerfil) {
      setMiUbicacion(coordsPerfil);
      setRadioKm(nuevoRadio);
      return;
    }
    if (!navigator.geolocation) {
      alert("Tu navegador no soporta GPS.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMiUbicacion({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setRadioKm(nuevoRadio);
      },
      () => {
        alert("Activa el permiso de ubicación en tu navegador para filtrar por distancia.");
      }
    );
  };

  const filtrados = productos.filter((p) => {
    if (p.vendido) return false;
    if (!p.titulo.toLowerCase().includes(busqueda.toLowerCase())) return false;
    if (depto !== "Todos" && p.departamento !== depto) return false;
    if (categoria !== "Todas" && p.categoria !== categoria) return false;
    if (soloFavoritos && !favoritos.includes(p.id)) return false;
    if (radioKm !== null && miUbicacion) {
      const coordsProd = extraerCoords(p.mapaUrl);
      if (!coordsProd) return false;
      const dist = calcularKm(miUbicacion.lat, miUbicacion.lng, coordsProd.lat, coordsProd.lng);
      if (dist > radioKm) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-emerald-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
          <button
            onClick={() => {
              setPerfilActivo(null);
              setSoloFavoritos(false);
              setCategoria("Todas");
            }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <span className="text-2xl">🇧🇴</span>
            <h1 className="text-2xl font-bold">Qhatu<span className="text-amber-300">Bolivia</span></h1>
          </button>
          <input
            type="text"
            placeholder="¿Qué estás buscando hoy?"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPerfilActivo(null);
            }}
            className="w-full md:w-96 px-4 py-2 rounded-full text-gray-900 bg-white text-sm"
          />
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setSoloFavoritos(!soloFavoritos);
                setPerfilActivo(null);
              }}
              className={`text-sm font-medium px-3 py-2 rounded-full border cursor-pointer flex items-center gap-1.5 ${
                soloFavoritos
                  ? "bg-rose-500 border-rose-400 text-white"
                  : "bg-emerald-800 hover:bg-emerald-900 border-emerald-600 text-white"
              }`}
              title="Ver mis favoritos"
            >
              <span>{soloFavoritos ? "❤️" : "🤍"}</span>
              <span className="hidden sm:inline">Favoritos</span>
              {favoritos.length > 0 && (
                <span className="bg-white text-emerald-900 text-xs font-bold px-1.5 rounded-full">
                  {favoritos.length}
                </span>
              )}
            </button>
            <button
              onClick={() => (usuario ? setPerfilActivo(usuario) : setVerRegistro(true))}
              className="bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-medium px-4 py-2 rounded-full border border-emerald-600 cursor-pointer flex items-center gap-2"
            >
              {usuario?.fotoUrl ? (
                <img src={usuario.fotoUrl} alt={usuario.nombre} className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <span>👤</span>
              )}
              <span>{usuario ? usuario.nombre : "Registrarse"}</span>
            </button>
            <button
              onClick={() => (usuario ? setVerPublicar(true) : setVerRegistro(true))}
              className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold px-4 py-2 rounded-full cursor-pointer text-sm"
            >
              + Publicar
            </button>
          </div>
        </div>
      </header>

      <BarraCategorias
        categoriaActiva={categoria}
        onSeleccionar={(cat) => {
          setCategoria(cat);
          setPerfilActivo(null);
        }}
      />

      {perfilActivo ? (
        <PerfilUsuario
          usuario={perfilActivo}
          esMiPerfil={usuario?.telefono === perfilActivo.telefono}
          productosVendedor={productos.filter((p) => p.telefono === perfilActivo.telefono)}
          onEditarPerfil={() => setVerRegistro(true)}
          onCambiarFoto={(fotoUrl) => {
            if (!usuario) return;
            guardarUsuario({ ...usuario, fotoUrl });
          }}
          onMarcarVendido={marcarVendido}
          onEliminarProducto={eliminarProducto}
          onVolver={() => setPerfilActivo(null)}
        />
      ) : (
        <>
          <section className="max-w-7xl mx-auto px-4 pt-5 flex gap-2 overflow-x-auto pb-2">
            {DEPARTAMENTOS.map((d) => (
              <button
                key={d}
                onClick={() => setDepto(d)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap cursor-pointer ${
                  depto === d ? "bg-emerald-700 text-white" : "bg-white text-gray-700 border border-gray-200"
                }`}
              >
                {d}
              </button>
            ))}
                    <select
          value={radioKm ?? ""}
          onChange={(e) => cambiarRadioKm(e.target.value ? Number(e.target.value) : null)}
          className={`px-3.5 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap cursor-pointer border ${
            radioKm !== null
              ? "bg-amber-400 text-emerald-950 border-amber-500"
              : "bg-white text-gray-700 border-gray-300"
          }`}
        >
          <option value="">📍 Cualquier distancia</option>
          <option value="2">📍 Hasta 2 km</option>
          <option value="5">📍 Hasta 5 km</option>
          <option value="10">📍 Hasta 10 km</option>
          <option value="25">📍 Hasta 25 km</option>
          <option value="50">📍 Hasta 50 km</option>
          <option value="100">📍 Hasta 100 km</option>
        </select>

          </section>

          <section className="max-w-7xl mx-auto px-4 pt-4">
            <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-600 rounded-2xl p-6 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider bg-amber-400 text-emerald-950 px-2.5 py-1 rounded-full">
                  🇧🇴 Compra y vende en toda Bolivia
                </span>
                <h2 className="text-2xl font-extrabold mt-2">
                  ¿Tienes cosas que ya no usas?
                </h2>
                <p className="text-emerald-100 text-sm mt-1">
                  Publica gratis en segundos y conecta directo por WhatsApp con compradores de tu ciudad.
                </p>
              </div>
              <button
                onClick={() => (usuario ? setVerPublicar(true) : setVerRegistro(true))}
                className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold px-6 py-3 rounded-full shadow-md cursor-pointer whitespace-nowrap"
              >
                + Vende lo que no usas
              </button>
            </div>
          </section>

          <main className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900">
                {soloFavoritos ? "Mis favoritos" : categoria === "Todas" ? "Lo más destacado" : categoria} ({filtrados.length})
              </h2>
            </div>

            {filtrados.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center text-gray-500">
                <p className="text-4xl mb-2">🔍</p>
                <p className="font-medium">No hay productos que coincidan con este filtro.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                {filtrados.map((p) => {
                  const esFav = favoritos.includes(p.id);
                  const nota = p.calificacion ?? 5.0;
                  const numResenas = p.resenas ?? 1;
                  const coordsP = miUbicacion ? extraerCoords(p.mapaUrl) : null;
            const distanciaKm = coordsP && miUbicacion ? calcularKm(miUbicacion.lat, miUbicacion.lng, coordsP.lat, coordsP.lng) : null;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setProductoSeleccionado(p)}
                      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer group"
                    >
                      <div>
                        <div className="h-52 bg-emerald-50 flex items-center justify-center text-6xl overflow-hidden relative">
                          {p.imagen.startsWith("data:image") || p.imagen.startsWith("http") ? (
                            <img
                              src={p.imagen}
                              alt={p.titulo}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            p.imagen
                          )}

                          {p.imagenes && p.imagenes.length > 1 && (
                            <span className="absolute top-2.5 right-2.5 bg-black/65 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                              📷 {p.imagenes.length}
                            </span>
                          )}

                          <span className="absolute bottom-2.5 left-2.5 bg-white/95 text-gray-900 font-extrabold text-sm px-2.5 py-1 rounded-lg shadow-sm">
                           {p.moneda || "Bs."} {p.precio.toLocaleString("es-BO")}
                          </span>
                                            {distanciaKm !== null && (
                    <span className="absolute top-2.5 left-2.5 bg-emerald-800/90 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                      📍 {distanciaKm < 1 ? `${Math.round(distanciaKm * 1000)} m` : `${distanciaKm.toFixed(1)} km`}
                    </span>
                  )}

                          <button
                            type="button"
                            onClick={(e) => toggleFavorito(e, p.id)}
                            className="absolute bottom-2.5 right-2.5 bg-white/95 hover:bg-white w-8 h-8 rounded-full shadow-sm flex items-center justify-center text-base cursor-pointer"
                            title={esFav ? "Quitar de favoritos" : "Guardar en favoritos"}
                          >
                            {esFav ? "❤️" : "🤍"}
                          </button>
                        </div>

                        <div className="p-3.5">
                          <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">{p.titulo}</h3>

                          <div className="flex items-center gap-1 mt-1 text-xs">
                            <span className="text-gray-900 tracking-tighter">★★★★★</span>
                            <span className="font-semibold text-gray-700">{nota.toFixed(1)}</span>
                            <span className="text-gray-400">({numResenas})</span>
                          </div>
              
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </>
      )}

      {productoSeleccionado && (
        <DetalleProducto
          producto={productoSeleccionado}
          onVerVendedor={() => {
            setPerfilActivo({
              nombre: productoSeleccionado.vendedor,
              departamento: productoSeleccionado.departamento,
              ubicacion: productoSeleccionado.ubicacion,
              telefono: productoSeleccionado.telefono,
              mapaUrl: productoSeleccionado.mapaUrl,
            });
            setProductoSeleccionado(null);
          }}
          onCerrar={() => setProductoSeleccionado(null)}
        />
      )}

      {verRegistro && <ModalRegistro usuario={usuario} onGuardar={guardarUsuario} onCerrar={() => setVerRegistro(false)} />}
      {verPublicar && usuario && <ModalPublicar usuario={usuario} onPublicar={agregarProducto} onCerrar={() => setVerPublicar(false)} />}
    </div>
  );
}
