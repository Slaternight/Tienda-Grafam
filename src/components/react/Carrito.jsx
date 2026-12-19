// Carrito lateral + aviso de «añadido». Lee el mismo estado que usan las islas de Vue.
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { lineas, subtotal, unidades, cajonAbierto, aviso, fijarCantidad, quitar, vaciar } from '../../lib/tienda.js';
import { PRODUCTOS } from '../../datos/catalogo.js';
import { precio } from '../../lib/formato.js';
import { enlaceWhatsapp } from '../../config.js';
import { Icono, Portada } from './Piezas.jsx';
import './carrito.css';

const porSlug = new Map(PRODUCTOS.map((p) => [p.slug, p]));

export default function Carrito() {
  const abierto = useStore(cajonAbierto);
  const ls = useStore(lineas);
  const total = useStore(subtotal);
  const n = useStore(unidades);
  const ultimo = useStore(aviso);

  const [nota, setNota] = useState(null);       // aviso flotante
  const [pagando, setPagando] = useState(false); // mensaje de «maqueta» al finalizar
  const panel = useRef(null);
  const volverA = useRef(null);

  // Aviso flotante cada vez que se añade algo
  useEffect(() => {
    if (!ultimo) return;
    setNota(ultimo);
    const t = setTimeout(() => setNota(null), 3600);
    return () => clearTimeout(t);
  }, [ultimo]);

  // Abrir / cerrar: bloquear el desplazamiento, mover el foco y cerrar con Escape
  useEffect(() => {
    const raiz = document.documentElement;
    if (!abierto) {
      setPagando(false);
      return;
    }
    volverA.current = document.activeElement;
    raiz.style.overflow = 'hidden';
    setNota(null);
    const foco = setTimeout(() => panel.current?.querySelector('[data-cerrar]')?.focus(), 60);
    const tecla = (e) => { if (e.key === 'Escape') cajonAbierto.set(false); };
    addEventListener('keydown', tecla);
    return () => {
      clearTimeout(foco);
      removeEventListener('keydown', tecla);
      raiz.style.overflow = '';
      volverA.current?.focus?.();
    };
  }, [abierto]);

  const cerrar = () => cajonAbierto.set(false);
  const pedido = enlaceWhatsapp(
    '¡Hola, Grafam! Quiero hacer este pedido:\n' +
      ls.map((l) => `• ${l.cantidad} × ${l.producto.titulo} (${precio(l.producto.precio * l.cantidad)})`).join('\n') +
      `\n\nSubtotal: ${precio(total)}`,
  );
  const recien = nota ? porSlug.get(nota.slug) : null;

  return (
    <>
      <div className={`cajon ${abierto ? 'es-abierto' : ''}`} aria-hidden={!abierto} inert={!abierto}>
        <div className="cajon__velo" onClick={cerrar} />
        <aside className="cajon__panel" role="dialog" aria-modal="true" aria-label="Tu pedido" ref={panel}>
          <header className="cajon__cab">
            <h2 className="pop">Tu pedido {n > 0 && <small>{n} {n === 1 ? 'título' : 'títulos'}</small>}</h2>
            <button type="button" className="cajon__cerrar" data-cerrar onClick={cerrar} aria-label="Cerrar el carrito"><Icono n="cerrar" /></button>
          </header>

          {ls.length === 0 ? (
            <div className="cajon__vacio">
              <div className="globo"><p className="pop">¡Aquí no hay nada todavía!</p></div>
              <p>Tu estante está esperando. Empieza por lo que más te llame.</p>
              <a className="btn" href="/catalogo/?nuevo=1" onClick={cerrar}>Ver novedades</a>
              <a className="btn btn--linea" href="/catalogo/?u=manga" onClick={cerrar}>Quiero manga</a>
            </div>
          ) : (
            <ul className="cajon__lista">
              {ls.map(({ producto: p, cantidad }) => (
                <li key={p.slug} className="linea" data-u={p.u}>
                  <a className="linea__img" href={`/producto/${p.slug}/`} tabIndex={-1} aria-hidden="true"><Portada p={p} /></a>
                  <div className="linea__info">
                    <a className="linea__tit" href={`/producto/${p.slug}/`}>{p.titulo}</a>
                    <span className="linea__unidad">{precio(p.precio)} c/u</span>
                    <div className="linea__pie">
                      <div className="cantidad" role="group" aria-label={`Cantidad de ${p.titulo}`}>
                        <button type="button" onClick={() => fijarCantidad(p.slug, cantidad - 1)} aria-label="Quitar uno"><Icono n="menos" /></button>
                        <output>{cantidad}</output>
                        <button type="button" onClick={() => fijarCantidad(p.slug, cantidad + 1)} aria-label="Añadir uno"><Icono n="mas" /></button>
                      </div>
                      <b className="linea__total">{precio(p.precio * cantidad)}</b>
                    </div>
                  </div>
                  <button type="button" className="linea__quitar" onClick={() => quitar(p.slug)} aria-label={`Quitar ${p.titulo}`}><Icono n="cerrar" /></button>
                </li>
              ))}
            </ul>
          )}

          {ls.length > 0 && (
            <footer className="cajon__pie">
              <div className="cajon__suma">
                <span>Subtotal</span>
                <b className="precio">{precio(total)}</b>
              </div>
              <p className="cajon__nota">El envío se calcula al finalizar la compra. Despachamos desde Medellín a toda Colombia.</p>
              {pagando ? (
                <div className="cajon__maqueta" role="status">
                  <b>Hasta aquí llega la maqueta.</b> En la siguiente fase este botón lleva al pago de WooCommerce. Por ahora puedes enviar el pedido por WhatsApp.
                </div>
              ) : (
                <button type="button" className="btn btn--ancho" onClick={() => setPagando(true)}>Finalizar compra<Icono n="flecha" /></button>
              )}
              <a className="btn btn--linea btn--ancho" href={pedido} target="_blank" rel="noopener"><Icono n="whatsapp" />Pedir por WhatsApp</a>
              <button type="button" className="cajon__vaciar" onClick={vaciar}>Vaciar el carrito</button>
            </footer>
          )}
        </aside>
      </div>

      {recien && !abierto && (
        <div className="nota" role="status" key={nota.id} data-u={recien.u}>
          <span className="nota__img"><Portada p={recien} /></span>
          <div>
            <b className="nota__ok">¡Al carrito!</b>
            <span className="nota__tit">{recien.titulo}</span>
          </div>
          <button type="button" className="btn btn--ch" onClick={() => cajonAbierto.set(true)}>Ver pedido</button>
        </div>
      )}
    </>
  );
}
