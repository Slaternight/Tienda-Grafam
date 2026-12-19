// Piezas compartidas por las islas de React: mismas clases que Portada.astro, Libro.astro e Icono.astro.
import { ICONOS } from '../../lib/iconos.js';
import { estiloMarcoObj, estiloImagenObj, precio } from '../../lib/formato.js';

export function Icono({ n, className = '' }) {
  return (
    <svg className={`ico ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONOS[n]} />
    </svg>
  );
}

export function Portada({ p, carga = 'lazy', className = '' }) {
  return (
    <span className={`portada ${className}`} data-u={p.u} style={estiloMarcoObj(p.rec)}>
      <img src={p.img} alt={`Portada de ${p.titulo}`} loading={carga} decoding="async" referrerPolicy="no-referrer" style={estiloImagenObj(p.rec)} />
    </span>
  );
}

export function Libro({ p, carga = 'lazy', grosor }) {
  return (
    <div className="libro" data-u={p.u} style={grosor ? { '--grosor': grosor + 'px' } : undefined}>
      <div className="libro__cuerpo" style={{ aspectRatio: String(p.rec.ar) }}>
        <span className="libro__contra" />
        <span className="libro__lomo" />
        <span className="libro__hojas" />
        <span className="libro__canto" />
        <span className="libro__tapa"><Portada p={p} carga={carga} /></span>
      </div>
      <span className="libro__sombra" />
    </div>
  );
}

export function Precio({ p, className = '' }) {
  if (!p.precio) return <span className={`precio precio--consulta ${className}`}>Consultar</span>;
  return (
    <span className={`precio ${p.dcto ? 'precio--oferta' : ''} ${className}`}>
      {precio(p.precio)}
      {p.dcto > 0 && <s>{precio(p.antes)}</s>}
    </span>
  );
}
