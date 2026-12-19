// Precio en pesos colombianos, igual en servidor y navegador (sin depender de Intl).
export function precio(n) {
  if (!n) return 'Consultar';
  return '$ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Estilos en línea para mostrar solo la portada dentro de su marco (ver `recorte` en catalogo.js).
export function estiloMarco(rec) {
  return `aspect-ratio:${rec.ar}`;
}
export function estiloImagen(rec) {
  return `width:${rec.ancho}%;height:${rec.alto}%;left:${rec.izq}%;top:${rec.arr}%`;
}
// Lo mismo, como objetos, para React.
export function estiloMarcoObj(rec) {
  return { aspectRatio: String(rec.ar) };
}
export function estiloImagenObj(rec) {
  return { width: rec.ancho + '%', height: rec.alto + '%', left: rec.izq + '%', top: rec.arr + '%' };
}
