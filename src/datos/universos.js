// Universos (primer nivel del catálogo) y sus grupos: personajes en cómic, demografías en manga.
import { PRODUCTOS } from './catalogo.js';

export const UNIVERSOS = [
  {
    id: 'marvel',
    nombre: 'Marvel',
    lema: 'Héroes con problemas de verdad',
    jp: 'マーベル',
    grupos: [
      { id: 'spider-man', nombre: 'Spider-Man' },
      { id: 'castigador', nombre: 'El Castigador' },
      { id: 'vengadores', nombre: 'Vengadores y eventos' },
      { id: 'x-men', nombre: 'X-Men y Wolverine' },
      { id: 'mas-marvel', nombre: 'Más héroes' },
    ],
  },
  {
    id: 'dc',
    nombre: 'DC',
    lema: 'Leyendas de capa y ciudad oscura',
    jp: 'ディーシー',
    grupos: [
      { id: 'batman', nombre: 'Batman' },
      { id: 'superman', nombre: 'Superman' },
      { id: 'aquaman', nombre: 'Aquaman' },
      { id: 'flash', nombre: 'Flash' },
      { id: 'mas-dc', nombre: 'Eventos DC' },
    ],
  },
  {
    id: 'manga',
    nombre: 'Manga',
    lema: 'De derecha a izquierda, sin parar',
    jp: 'マンガ',
    grupos: [
      { id: 'shonen', nombre: 'Shonen' },
      { id: 'seinen', nombre: 'Seinen' },
      { id: 'shojo', nombre: 'Shojo' },
      { id: 'josei', nombre: 'Josei' },
    ],
  },
  {
    id: 'terror',
    nombre: 'Aliens y Predator',
    corto: 'Aliens · Predator',
    lema: 'Cacerías en el espacio profundo',
    jp: 'エイリアン',
    grupos: [
      { id: 'aliens', nombre: 'Aliens' },
      { id: 'predator', nombre: 'Predator' },
    ],
  },
].map((u) => ({
  ...u,
  total: PRODUCTOS.filter((p) => p.u === u.id).length,
  grupos: u.grupos.map((g) => ({ ...g, total: PRODUCTOS.filter((p) => p.g === g.id).length })),
}));

export const universo = (id) => UNIVERSOS.find((u) => u.id === id);

const NOMBRES_GRUPO = Object.fromEntries(UNIVERSOS.flatMap((u) => u.grupos.map((g) => [g.id, g.nombre])));
export const nombreGrupo = (id) => NOMBRES_GRUPO[id] || id;
export const nombreUniverso = (id) => { const u = universo(id); return u ? (u.corto || u.nombre) : id; };

export const urlCatalogo = (filtros = {}) => {
  const q = new URLSearchParams(filtros).toString();
  return q ? `/catalogo/?${q}` : '/catalogo/';
};
