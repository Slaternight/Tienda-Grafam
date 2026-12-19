// Vitrina del inicio: un libro en 3D que sigue al puntero y rota entre los destacados.
import { useEffect, useRef, useState } from 'react';
import { Icono, Libro, Portada, Precio } from './Piezas.jsx';
import './destacados.css';

const PAUSA = 5600;

export default function Destacados({ productos, etiquetas }) {
  const [i, setI] = useState(0);
  const [quieto, setQuieto] = useState(false);
  const escena = useRef(null);
  const p = productos[i];

  // Rotación automática (se detiene al pasar el puntero o al enfocar)
  useEffect(() => {
    if (quieto) return;
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % productos.length), PAUSA);
    return () => clearTimeout(t);
  }, [i, quieto, productos.length]);

  // El libro gira según la posición del puntero
  const mover = (e) => {
    const el = escena.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const base = p.u === 'manga' ? -22 : 22;
    el.style.setProperty('--ry', `${base + x * 30}deg`);
    el.style.setProperty('--rx', `${-y * 16}deg`);
  };
  const soltar = () => {
    escena.current?.style.removeProperty('--ry');
    escena.current?.style.removeProperty('--rx');
    setQuieto(false);
  };

  return (
    <div
      className="vitrina"
      data-u={p.u}
      onMouseEnter={() => setQuieto(true)}
      onMouseMove={mover}
      onMouseLeave={soltar}
      onFocus={() => setQuieto(true)}
      onBlur={() => setQuieto(false)}
    >
      <div className="vitrina__halo" aria-hidden="true"><span className="trama trama--g" /></div>
      <span className="vitrina__jp" aria-hidden="true">{etiquetas[p.u]?.jp}</span>

      <div className="vitrina__escena" ref={escena} key={p.slug}>
        <a className="vitrina__libro" href={`/producto/${p.slug}/`} aria-label={`Ver ${p.titulo}`}>
          <Libro p={p} carga="eager" grosor={34} />
        </a>
        <span className="sello-sombra vitrina__sello">
          <span className={`sello sello--g ${p.dcto ? 'sello--rojo' : ''}`}>{p.dcto ? `-${p.dcto}%` : p.nuevo ? '¡Nuevo!' : p.tomo === 1 ? 'Tomo 1' : 'Elegido'}</span>
        </span>
      </div>

      <article className="vitrina__ficha" key={`f-${p.slug}`}>
        <span className="etq">{etiquetas[p.u]?.nombre} · {etiquetas[p.g]?.nombre}</span>
        <h2>{p.titulo}</h2>
        <p>{p.gancho}</p>
        <div className="vitrina__compra">
          <Precio p={p} />
          <button type="button" className="btn btn--ch" data-agregar={p.slug}>Lo quiero<Icono n="mas" /></button>
        </div>
      </article>

      <div className="vitrina__minis" role="tablist" aria-label="Destacados">
        {productos.map((q, k) => (
          <button
            key={q.slug}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-label={q.titulo}
            className={k === i ? 'es-activa' : ''}
            data-u={q.u}
            onClick={() => setI(k)}
          >
            <Portada p={q} carga="eager" />
            {k === i && !quieto && <i style={{ animationDuration: PAUSA + 'ms' }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
