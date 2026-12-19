// Caja de compra de la página de producto: cantidad, añadir, favorito y consulta por WhatsApp.
import { useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { agregar, alternarFavorito, cajonAbierto, favoritos, carrito } from '../../lib/tienda.js';
import { precio } from '../../lib/formato.js';
import { enlaceWhatsapp } from '../../config.js';
import { Icono } from './Piezas.jsx';
import './carrito.css';

export default function Comprar({ p }) {
  const [cantidad, setCantidad] = useState(1);
  const [montado, setMontado] = useState(false);
  const [hecho, setHecho] = useState(false);
  const favs = useStore(favoritos);
  const carro = useStore(carrito);

  // Lo guardado en el navegador solo se pinta después de montar, para no descuadrar el HTML del servidor.
  useEffect(() => setMontado(true), []);
  const esFav = montado && (favs || []).includes(p.slug);
  const enCarro = montado ? (carro || {})[p.slug] || 0 : 0;

  const anadir = () => {
    agregar(p.slug, cantidad);
    setHecho(true);
    setTimeout(() => setHecho(false), 1600);
  };
  const consulta = enlaceWhatsapp(`Hola, Grafam. Quiero saber más sobre «${p.titulo}».`);

  if (!p.precio) {
    return (
      <div className="comprar">
        <p className="comprar__aviso">Este título todavía no tiene precio publicado. Escríbenos y te contamos disponibilidad y valor.</p>
        <a className="btn btn--ancho" href={consulta} target="_blank" rel="noopener"><Icono n="whatsapp" />Preguntar por WhatsApp</a>
      </div>
    );
  }

  return (
    <div className="comprar">
      <div className="comprar__fila">
        <div className="cantidad cantidad--g" role="group" aria-label="Cantidad">
          <button type="button" onClick={() => setCantidad((n) => Math.max(1, n - 1))} aria-label="Uno menos"><Icono n="menos" /></button>
          <output aria-live="polite">{cantidad}</output>
          <button type="button" onClick={() => setCantidad((n) => Math.min(20, n + 1))} aria-label="Uno más"><Icono n="mas" /></button>
        </div>
        <button type="button" className={`btn comprar__btn ${hecho ? 'es-hecho' : ''}`} onClick={anadir}>
          {hecho ? <><Icono n="check" />¡Al carrito!</> : <><Icono n="bolsa" />Añadir · {precio(p.precio * cantidad)}</>}
        </button>
        <button
          type="button"
          className="comprar__fav"
          aria-pressed={esFav}
          aria-label={esFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          onClick={() => alternarFavorito(p.slug)}
        >
          <Icono n="corazon" />
        </button>
      </div>

      {enCarro > 0 && (
        <button type="button" className="comprar__encarro" onClick={() => cajonAbierto.set(true)}>
          <Icono n="check" />Ya tienes {enCarro} en tu pedido · Ver carrito
        </button>
      )}

      <a className="btn btn--linea btn--ancho" href={consulta} target="_blank" rel="noopener"><Icono n="whatsapp" />Preguntar por este título</a>
    </div>
  );
}
