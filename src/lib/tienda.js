// Estado compartido entre las islas de React y de Vue (y el HTML estático de Astro).
// Carrito y favoritos se guardan en el navegador; no hay servidor: es una maqueta visual.
import { atom, computed } from 'nanostores';
import { persistentAtom } from '@nanostores/persistent';
import { PRODUCTOS } from '../datos/catalogo.js';

const json = { encode: JSON.stringify, decode: (v) => { try { return JSON.parse(v); } catch { return undefined; } } };

/** { [slug]: cantidad } */
export const carrito = persistentAtom('grafam:carrito', {}, json);
/** [slug, slug…] */
export const favoritos = persistentAtom('grafam:favoritos', [], json);

export const cajonAbierto = atom(false);
export const buscadorAbierto = atom(false);
/** Último aviso para mostrar: { id, slug } */
export const aviso = atom(null);

const mapa = new Map(PRODUCTOS.map((p) => [p.slug, p]));

export const lineas = computed(carrito, (c) =>
  Object.entries(c || {})
    .map(([slug, cantidad]) => ({ producto: mapa.get(slug), cantidad }))
    .filter((l) => l.producto && l.cantidad > 0),
);
export const unidades = computed(lineas, (ls) => ls.reduce((n, l) => n + l.cantidad, 0));
export const subtotal = computed(lineas, (ls) => ls.reduce((n, l) => n + l.cantidad * l.producto.precio, 0));

let serie = 0;

export function agregar(slug, cantidad = 1) {
  if (!mapa.has(slug)) return;
  const c = { ...(carrito.get() || {}) };
  c[slug] = Math.min(99, (c[slug] || 0) + cantidad);
  carrito.set(c);
  aviso.set({ id: ++serie, slug });
}

export function fijarCantidad(slug, cantidad) {
  const c = { ...(carrito.get() || {}) };
  if (cantidad <= 0) delete c[slug];
  else c[slug] = Math.min(99, cantidad);
  carrito.set(c);
}

export function quitar(slug) {
  fijarCantidad(slug, 0);
}

export function vaciar() {
  carrito.set({});
}

export function alternarFavorito(slug) {
  const lista = favoritos.get() || [];
  favoritos.set(lista.includes(slug) ? lista.filter((s) => s !== slug) : [...lista, slug]);
}
