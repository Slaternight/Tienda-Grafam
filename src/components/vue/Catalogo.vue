<script setup>
// Catálogo con filtros. Lee y escribe los filtros en la URL (?u=marvel&g=batman…),
// así los enlaces del inicio y del menú abren el catálogo ya filtrado.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useStore } from '@nanostores/vue';
import { favoritos } from '../../lib/tienda.js';
import { PRODUCTOS, normalizar } from '../../datos/catalogo.js';
import { UNIVERSOS, nombreGrupo, nombreUniverso } from '../../datos/universos.js';
import { estiloImagen, estiloMarco, precio } from '../../lib/formato.js';
import { ICONOS } from '../../lib/iconos.js';
import { enlaceWhatsapp } from '../../config.js';

const POR_PAGINA = 24;
const RANGOS = [
  { id: 'a', nombre: 'Hasta $ 70.000', min: 1, max: 70000 },
  { id: 'b', nombre: '$ 70.000 a $ 150.000', min: 70001, max: 150000 },
  { id: 'c', nombre: '$ 150.000 a $ 300.000', min: 150001, max: 300000 },
  { id: 'd', nombre: 'Más de $ 300.000', min: 300001, max: Infinity },
];
const ORDENES = [
  { id: 'nuevo', nombre: 'Lo más nuevo' },
  { id: 'barato', nombre: 'Precio: menor a mayor' },
  { id: 'caro', nombre: 'Precio: mayor a menor' },
  { id: 'az', nombre: 'Nombre: A a Z' },
];

const inicial = new URLSearchParams(location.search);
const f = reactive({
  u: UNIVERSOS.some((u) => u.id === inicial.get('u')) ? inicial.get('u') : '',
  g: inicial.get('g') || '',
  q: inicial.get('q') || '',
  rango: RANGOS.some((r) => r.id === inicial.get('p')) ? inicial.get('p') : '',
  orden: ORDENES.some((o) => o.id === inicial.get('o')) ? inicial.get('o') : 'nuevo',
  nuevo: inicial.has('nuevo'),
  oferta: inicial.has('oferta'),
  tomo1: inicial.has('t1'),
  fav: inicial.has('fav'),
});
const visibles = ref(POR_PAGINA);
const panel = ref(false); // hoja de filtros abierta (celular y tableta)
const tabs = ref(null);
const barra = ref(null);
const cuerpo = ref(null);
const favs = useStore(favoritos);

const uni = computed(() => UNIVERSOS.find((u) => u.id === f.u) || null);
const grupos = computed(() => (uni.value ? uni.value.grupos : []));

const lista = computed(() => {
  const palabras = normalizar(f.q.trim()).split(/\s+/).filter(Boolean);
  const rango = RANGOS.find((r) => r.id === f.rango);
  const mios = favs.value || [];
  const r = PRODUCTOS.filter((p) => {
    if (f.u && p.u !== f.u) return false;
    if (f.g && p.g !== f.g) return false;
    if (f.nuevo && !p.nuevo) return false;
    if (f.oferta && !p.dcto) return false;
    if (f.tomo1 && p.tomo !== 1) return false;
    if (f.fav && !mios.includes(p.slug)) return false;
    if (rango && (p.precio < rango.min || p.precio > rango.max)) return false;
    if (palabras.length && !palabras.every((w) => p.busca.includes(w))) return false;
    return true;
  });
  const caro = (p) => p.precio || Infinity;
  if (f.orden === 'barato') r.sort((a, b) => caro(a) - caro(b));
  else if (f.orden === 'caro') r.sort((a, b) => b.precio - a.precio);
  else if (f.orden === 'az') r.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es', { numeric: true }));
  return r;
});
const pagina = computed(() => lista.value.slice(0, visibles.value));

const titulo = computed(() => {
  if (f.fav) return 'Mis favoritos';
  if (f.g) return nombreGrupo(f.g);
  if (uni.value) return uni.value.nombre;
  if (f.oferta) return 'Ofertas';
  if (f.nuevo) return 'Novedades';
  return 'Todo el catálogo';
});
const lema = computed(() => {
  if (f.fav) return 'Tu lista de deseos';
  if (uni.value) return f.g ? uni.value.nombre : uni.value.lema;
  if (f.oferta) return 'Precio de amigo';
  if (f.nuevo) return 'Salidos de la caja';
  return 'Cómics y mangas originales';
});

// Fichas de filtros activos (para quitarlos de a uno)
const activos = computed(() => {
  const a = [];
  if (f.g) a.push({ txt: nombreGrupo(f.g), quitar: () => (f.g = '') });
  if (f.rango) a.push({ txt: RANGOS.find((r) => r.id === f.rango).nombre, quitar: () => (f.rango = '') });
  if (f.nuevo) a.push({ txt: 'Novedades', quitar: () => (f.nuevo = false) });
  if (f.oferta) a.push({ txt: 'En oferta', quitar: () => (f.oferta = false) });
  if (f.tomo1) a.push({ txt: 'Tomo 1', quitar: () => (f.tomo1 = false) });
  if (f.fav) a.push({ txt: 'Favoritos', quitar: () => (f.fav = false) });
  if (f.q.trim()) a.push({ txt: `«${f.q.trim()}»`, quitar: () => (f.q = '') });
  return a;
});

function elegirUniverso(id) {
  f.u = id;
  f.g = '';
  if (id !== 'manga' && id !== '') f.tomo1 = false;
}
function limpiar() {
  Object.assign(f, { g: '', q: '', rango: '', nuevo: false, oferta: false, tomo1: false, fav: false });
}

// Mantener la URL al día y volver a la primera «página» al cambiar filtros
watch(f, () => {
  visibles.value = POR_PAGINA;
  const q = new URLSearchParams();
  if (f.u) q.set('u', f.u);
  if (f.g) q.set('g', f.g);
  if (f.q.trim()) q.set('q', f.q.trim());
  if (f.rango) q.set('p', f.rango);
  if (f.orden !== 'nuevo') q.set('o', f.orden);
  if (f.nuevo) q.set('nuevo', '1');
  if (f.oferta) q.set('oferta', '1');
  if (f.tomo1) q.set('t1', '1');
  if (f.fav) q.set('fav', '1');
  const s = q.toString();
  history.replaceState(null, '', s ? `?${s}` : location.pathname);
  document.title = `${titulo.value} · Grafam ComicShop`;
  // Si el lector ya había bajado, la lista filtrada vuelve a empezar justo bajo la barra
  nextTick(() => {
    if (!barra.value || !cuerpo.value) return;
    const salto = cuerpo.value.getBoundingClientRect().top - barra.value.getBoundingClientRect().bottom;
    if (salto < 0) window.scrollBy({ top: salto, behavior: 'instant' });
  });
});

// En pantallas estrechas los filtros son una hoja inferior: bloquea el fondo y se cierra con Escape
const estrecho = matchMedia('(max-width: 1020px)');
watch(panel, (abierto) => {
  document.documentElement.style.overflow = abierto && estrecho.matches ? 'hidden' : '';
});
const alCambiarAncho = () => (panel.value = false);
const alTeclear = (e) => {
  if (e.key === 'Escape') panel.value = false;
};

// La pestaña del universo elegido siempre queda a la vista en la tira deslizable
function centrarPestana() {
  const tira = tabs.value;
  const activa = tira?.querySelector('.es-activa');
  if (!activa) return;
  tira.scrollLeft += activa.getBoundingClientRect().left - tira.getBoundingClientRect().left - (tira.clientWidth - activa.offsetWidth) / 2;
}
watch(() => f.u, () => nextTick(centrarPestana));
onMounted(() => {
  centrarPestana();
  estrecho.addEventListener('change', alCambiarAncho);
  window.addEventListener('keydown', alTeclear);
});
onBeforeUnmount(() => {
  estrecho.removeEventListener('change', alCambiarAncho);
  window.removeEventListener('keydown', alTeclear);
  document.documentElement.style.overflow = '';
});

const sello = (p) => (p.dcto ? { txt: `-${p.dcto}%`, rojo: true } : p.nuevo ? { txt: '¡Nuevo!', rojo: false } : null);
const esFav = (slug) => (favs.value || []).includes(slug);
const pregunta = (p) => enlaceWhatsapp(`Hola Grafam, quiero saber el precio de «${p.titulo}».`);
</script>

<template>
  <div class="cat" :data-u="f.u || null">
    <header class="cat__cab">
      <span class="trama trama--g" aria-hidden="true"></span>
      <span v-if="uni" class="cat__jp" aria-hidden="true">{{ uni.jp }}</span>
      <div class="caja">
        <nav class="cat__migas" aria-label="Ruta">
          <a href="/">Inicio</a><span>/</span>
          <button v-if="f.u" type="button" @click="elegirUniverso('')">Catálogo</button>
          <b v-else>Catálogo</b>
          <template v-if="uni"><span>/</span><button v-if="f.g" type="button" @click="f.g = ''">{{ uni.nombre }}</button><b v-else>{{ uni.nombre }}</b></template>
          <template v-if="f.g"><span>/</span><b>{{ nombreGrupo(f.g) }}</b></template>
        </nav>
        <p class="rotulo">{{ lema }}</p>
        <h1 class="pop cat__h">{{ titulo }}</h1>
        <p class="cat__n"><b>{{ lista.length }}</b> {{ lista.length === 1 ? 'título' : 'títulos' }}</p>
      </div>
    </header>

    <div class="caja">
      <div ref="barra" class="cat__barra">
        <div ref="tabs" class="cat__tabs" role="tablist" aria-label="Universo">
          <button type="button" role="tab" :aria-selected="!f.u" :class="{ 'es-activa': !f.u }" @click="elegirUniverso('')">Todo <small>{{ PRODUCTOS.length }}</small></button>
          <button
            v-for="u in UNIVERSOS"
            :key="u.id"
            type="button"
            role="tab"
            :data-u="u.id"
            :aria-selected="f.u === u.id"
            :class="{ 'es-activa': f.u === u.id }"
            @click="elegirUniverso(u.id)"
          >{{ u.nombre }} <small>{{ u.total }}</small></button>
        </div>
        <div class="cat__herr">
          <label class="cat__busca">
            <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.buscar" /></svg>
            <span class="solo-lector">Buscar en esta lista</span>
            <input v-model="f.q" type="search" placeholder="Buscar aquí…" autocomplete="off" />
          </label>
          <label class="cat__orden">
            <span class="solo-lector">Ordenar por</span>
            <select v-model="f.orden">
              <option v-for="o in ORDENES" :key="o.id" :value="o.id">{{ o.nombre }}</option>
            </select>
          </label>
          <button type="button" class="cat__abrir" :aria-expanded="panel" @click="panel = !panel">
            <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.filtro" /></svg>Filtros
            <b v-if="activos.length">{{ activos.length }}</b>
          </button>
        </div>
      </div>

      <div ref="cuerpo" class="cat__cuerpo">
        <div v-if="panel" class="cat__velo" @click="panel = false"></div>
        <aside class="cat__filtros" :class="{ 'es-abierto': panel }" aria-label="Filtros">
          <div class="cat__hoja-cab">
            <b class="pop">Filtros</b>
            <button type="button" class="cat__cerrar" aria-label="Cerrar filtros" @click="panel = false">
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.cerrar" /></svg>
            </button>
          </div>

          <label class="cat__busca cat__busca--hoja">
            <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.buscar" /></svg>
            <span class="solo-lector">Buscar en esta lista</span>
            <input v-model="f.q" type="search" placeholder="Buscar en esta lista…" autocomplete="off" />
          </label>

          <fieldset v-if="grupos.length">
            <legend>{{ f.u === 'manga' ? 'Demografía' : 'Personaje' }}</legend>
            <div class="cat__chips">
              <button
                v-for="g in grupos"
                :key="g.id"
                type="button"
                class="ficha"
                :aria-pressed="f.g === g.id"
                @click="f.g = f.g === g.id ? '' : g.id"
              >{{ g.nombre }} <small>{{ g.total }}</small></button>
            </div>
          </fieldset>

          <fieldset>
            <legend>Precio</legend>
            <div class="cat__chips cat__chips--col">
              <button v-for="r in RANGOS" :key="r.id" type="button" class="ficha" :aria-pressed="f.rango === r.id" @click="f.rango = f.rango === r.id ? '' : r.id">{{ r.nombre }}</button>
            </div>
          </fieldset>

          <fieldset>
            <legend>Mostrar solo</legend>
            <label class="cat__check"><input v-model="f.nuevo" type="checkbox" /><span></span>Novedades</label>
            <label class="cat__check"><input v-model="f.oferta" type="checkbox" /><span></span>En oferta</label>
            <label v-if="!f.u || f.u === 'manga'" class="cat__check"><input v-model="f.tomo1" type="checkbox" /><span></span>Tomo 1 (para empezar serie)</label>
            <label class="cat__check"><input v-model="f.fav" type="checkbox" /><span></span>Mis favoritos</label>
          </fieldset>

          <button v-if="activos.length" type="button" class="cat__limpiar" @click="limpiar">Quitar todos los filtros</button>
          <div class="cat__hoja-pie">
            <button type="button" class="btn btn--ancho" @click="panel = false">Ver {{ lista.length }} {{ lista.length === 1 ? 'título' : 'títulos' }}</button>
          </div>
        </aside>

        <section class="cat__lista" aria-live="polite">
          <div v-if="activos.length" class="cat__activos">
            <button v-for="a in activos" :key="a.txt" type="button" class="cat__quita" @click="a.quitar">
              {{ a.txt }}<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.cerrar" /></svg>
            </button>
          </div>

          <TransitionGroup v-if="pagina.length" name="ficha" tag="div" class="rejilla">
            <article v-for="p in pagina" :key="p.slug" class="tarjeta" :data-u="p.u">
              <div class="tarjeta__marco">
                <span v-if="sello(p)" class="sello-sombra"><span class="sello" :class="{ 'sello--rojo': sello(p).rojo }">{{ sello(p).txt }}</span></span>
                <span class="portada" :data-u="p.u" :style="estiloMarco(p.rec)">
                  <img :src="p.img" :alt="`Portada de ${p.titulo}`" loading="lazy" decoding="async" referrerpolicy="no-referrer" :style="estiloImagen(p.rec)" />
                </span>
              </div>
              <div class="tarjeta__repisa"></div>
              <div class="tarjeta__info">
                <span class="etq">{{ nombreUniverso(p.u) }} · {{ nombreGrupo(p.g) }}</span>
                <h2 class="tarjeta__tit"><a :href="`/producto/${p.slug}/`">{{ p.titulo }}</a></h2>
                <div class="tarjeta__pie">
                  <span v-if="p.precio" class="precio" :class="{ 'precio--oferta': p.dcto }">{{ precio(p.precio) }}<s v-if="p.dcto">{{ precio(p.antes) }}</s></span>
                  <span v-else class="precio precio--consulta">Consultar</span>
                  <button v-if="p.precio" type="button" class="tarjeta__mas" :data-agregar="p.slug" :aria-label="`Añadir ${p.titulo} al carrito`">
                    <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.mas" /></svg>
                  </button>
                  <a v-else class="tarjeta__mas" :href="pregunta(p)" target="_blank" rel="noopener" :aria-label="`Preguntar por ${p.titulo} en WhatsApp`">
                    <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.whatsapp" /></svg>
                  </a>
                </div>
              </div>
              <button type="button" class="tarjeta__fav" :data-fav="p.slug" :aria-pressed="esFav(p.slug)" :aria-label="`Guardar ${p.titulo} en favoritos`">
                <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.corazon" /></svg>
              </button>
            </article>
          </TransitionGroup>

          <div v-else class="cat__nada">
            <div class="globo">
              <p class="pop">{{ f.fav ? '¡Todavía no guardas nada!' : '¡Rayos! Aquí no hay nada' }}</p>
              <p>{{ f.fav ? 'Toca el corazón de cualquier portada y aparecerá en esta lista.' : 'Ningún título coincide con esos filtros. Quita alguno o cuéntanos qué buscas y lo rastreamos por ti.' }}</p>
            </div>
            <div class="cat__nada-acc">
              <button type="button" class="btn" @click="limpiar">Quitar filtros</button>
              <a class="btn btn--linea" :href="enlaceWhatsapp('Hola, Grafam. Estoy buscando un título que no veo en la página.')" target="_blank" rel="noopener">Pedir un título</a>
            </div>
          </div>

          <div v-if="lista.length > visibles" class="cat__mas">
            <p>Viendo {{ pagina.length }} de {{ lista.length }}</p>
            <div class="cat__progreso"><i :style="{ width: (pagina.length / lista.length) * 100 + '%' }"></i></div>
            <button type="button" class="btn btn--linea" @click="visibles += POR_PAGINA">Mostrar más títulos</button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style>
.cat__cab { position: relative; overflow: hidden; padding: clamp(28px, 4vw, 52px) 0 clamp(30px, 4vw, 54px); background: var(--tinta-2); color: var(--papel); border-bottom: 3px solid #000; transition: background 0.4s var(--suave), color 0.4s; }
.cat[data-u] .cat__cab { background: var(--u); color: var(--u-sobre); }
.cat__cab .trama { color: currentColor; opacity: 0.14; -webkit-mask-image: linear-gradient(100deg, transparent 35%, #000); mask-image: linear-gradient(100deg, transparent 35%, #000); }
.cat__jp { position: absolute; right: clamp(8px, 4vw, 80px); top: 50%; transform: translateY(-50%); font: 400 clamp(3rem, 11vw, 9.5rem)/1 var(--f-jp); opacity: 0.16; white-space: nowrap; pointer-events: none; }
.cat__cab .caja { position: relative; }
.cat__migas { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 20px; font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
.cat__migas a, .cat__migas button { opacity: 0.7; text-transform: inherit; letter-spacing: inherit; font-weight: inherit; }
.cat__migas a:hover, .cat__migas button:hover { opacity: 1; text-decoration: underline; text-underline-offset: 3px; }
.cat__migas span { opacity: 0.4; }
.cat__cab .rotulo { background: #000; color: var(--amarillo); box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.25); }
.cat__h { font-size: clamp(3rem, 10vw, 8rem); }
.cat__n { margin-top: 14px; font-weight: 600; font-size: 1.05rem; }
.cat__n b { font-weight: 900; font-stretch: 76%; font-size: 1.4em; }

.cat__barra { position: sticky; top: 74px; z-index: 30; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; padding: 14px 0; margin-bottom: 8px; background: rgba(9, 9, 14, 0.94); backdrop-filter: blur(10px); border-bottom: 1px solid var(--linea); }
.cat__tabs { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin-inline: calc(var(--lado) * -1); padding-inline: var(--lado); }
.cat__tabs::-webkit-scrollbar { display: none; }
.cat__tabs button { padding: 0.62em 1em; border-radius: 10px; border: 2px solid transparent; white-space: nowrap; font-weight: 800; font-stretch: 84%; text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.88rem; color: var(--niebla); transition: 0.15s; }
.cat__tabs button small { font-size: 0.78em; opacity: 0.6; margin-left: 2px; }
.cat__tabs button:hover { color: #fff; border-color: var(--linea); }
.cat__tabs button.es-activa { background: var(--u, var(--amarillo)); border-color: #000; color: var(--u-sobre, #000); box-shadow: 3px 3px 0 #fff; }
.cat__tabs button.es-activa:not([data-u]) { background: var(--amarillo); color: #000; box-shadow: 3px 3px 0 var(--rojo); }
.cat__herr { display: flex; align-items: center; gap: 10px; margin-left: auto; }
.cat__busca { position: relative; display: flex; align-items: center; }
.cat__busca .ico { position: absolute; left: 12px; color: var(--niebla); pointer-events: none; }
.cat__busca input, .cat__orden select { height: 44px; border-radius: 10px; border: 2px solid var(--linea); background: var(--tinta-2); color: var(--papel); font-size: 0.9rem; }
.cat__busca input { width: clamp(150px, 20vw, 230px); padding: 0 12px 0 40px; }
.cat__orden select { padding: 0 12px; cursor: pointer; }
.cat__busca input:focus, .cat__orden select:focus { outline: none; border-color: var(--amarillo); }
.cat__abrir { display: none; align-items: center; gap: 8px; height: 44px; padding: 0 14px; border-radius: 10px; border: 2px solid var(--linea); font-weight: 800; font-stretch: 86%; text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.85rem; }
.cat__abrir b { display: grid; place-items: center; min-width: 20px; height: 20px; border-radius: 10px; background: var(--amarillo); color: #000; font-size: 0.72rem; }

.cat__cuerpo { display: grid; grid-template-columns: 250px 1fr; gap: clamp(24px, 3.4vw, 52px); padding-block: 22px clamp(56px, 8vw, 100px); align-items: start; }
.cat__filtros { position: sticky; top: 160px; display: grid; gap: 26px; }
.cat__filtros fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
.cat__filtros legend { padding: 0; margin-bottom: 12px; font: 400 1.2rem/1 var(--f-comic); letter-spacing: 0.06em; text-transform: uppercase; color: var(--amarillo); }
.cat__chips { display: flex; flex-wrap: wrap; gap: 8px; }
.cat__chips--col { flex-direction: column; align-items: flex-start; }
.cat__check { display: flex; align-items: center; gap: 12px; padding: 7px 0; cursor: pointer; font-weight: 600; font-size: 0.95rem; }
.cat__check input { position: absolute; opacity: 0; pointer-events: none; }
.cat__check span { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; border: 2px solid var(--linea); flex: none; transition: 0.15s; }
.cat__check span::after { content: ''; width: 11px; height: 6px; border: solid #000; border-width: 0 0 3px 3px; transform: rotate(-45deg) translate(1px, -1px) scale(0); transition: transform 0.15s var(--suave); }
.cat__check input:checked + span { background: var(--amarillo); border-color: var(--amarillo); }
.cat__check input:checked + span::after { transform: rotate(-45deg) translate(1px, -1px) scale(1); }
.cat__check input:focus-visible + span { outline: 3px solid var(--amarillo); outline-offset: 3px; }
.cat__check:hover span { border-color: var(--amarillo); }
.cat__limpiar { justify-self: start; font-size: 0.85rem; font-weight: 700; color: var(--niebla); text-decoration: underline; text-underline-offset: 4px; }
.cat__limpiar:hover { color: var(--rojo); }
.cat__velo, .cat__hoja-cab, .cat__hoja-pie, .cat__busca--hoja { display: none; }

.cat__lista { min-width: 0; }
.cat__activos { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.cat__quita { display: inline-flex; align-items: center; gap: 6px; padding: 0.4em 0.6em 0.4em 0.9em; border-radius: 999px; background: var(--tinta-3); font-size: 0.82rem; font-weight: 700; }
.cat__quita .ico { width: 15px; height: 15px; }
.cat__quita:hover { background: var(--rojo); color: #fff; }
.cat .rejilla { padding-top: 22px; }

.cat__nada { display: grid; justify-items: start; gap: 44px; padding: 34px 0 20px; }
.cat__nada .globo { max-width: 520px; transform: rotate(-1.2deg); }
.cat__nada .globo .pop { font-size: clamp(1.8rem, 4.6vw, 2.8rem); margin-bottom: 10px; }
.cat__nada-acc { display: flex; flex-wrap: wrap; gap: 14px; }

.cat__mas { display: grid; justify-items: center; gap: 12px; margin-top: 54px; }
.cat__mas p { font-size: 0.88rem; color: var(--niebla); }
.cat__progreso { width: 220px; height: 5px; border-radius: 3px; background: var(--tinta-3); overflow: hidden; }
.cat__progreso i { display: block; height: 100%; background: var(--amarillo); transition: width 0.4s var(--suave); }

.ficha-enter-active { transition: opacity 0.35s var(--suave), transform 0.4s var(--suave); }
.ficha-enter-from { opacity: 0; transform: translateY(18px) scale(0.96); }
.ficha-leave-active { display: none; }

@media (max-width: 1100px) { .cat__barra { top: 64px; } }
@media (max-width: 1020px) {
  .cat__cuerpo { grid-template-columns: 1fr; }
  .cat__abrir { display: inline-flex; }
  .cat__chips--col { flex-direction: row; }

  /* Filtros como hoja inferior: siempre a la vista, sin importar cuánto se haya bajado */
  .cat__filtros { display: none; }
  .cat__filtros.es-abierto {
    position: fixed; z-index: 96; inset: auto 0 0 0; display: grid; gap: 22px; max-height: 86vh; max-height: 86dvh; overflow-y: auto; overscroll-behavior: contain;
    padding: 0 var(--lado); border-radius: 22px 22px 0 0; background: var(--tinta-2); border-top: 4px solid var(--amarillo);
    box-shadow: 0 -24px 60px rgba(0, 0, 0, 0.7); animation: hoja-sube 0.32s var(--suave) both;
  }
  .cat__velo { display: block; position: fixed; inset: 0; z-index: 95; background: rgba(4, 4, 8, 0.72); backdrop-filter: blur(3px); animation: velo-entra 0.25s ease both; }
  .cat__hoja-cab {
    position: sticky; top: 0; z-index: 2; display: flex; align-items: center; justify-content: space-between;
    margin: 0 calc(var(--lado) * -1) -6px; padding: 14px var(--lado) 12px; background: var(--tinta-2); border-bottom: 1px solid var(--linea);
  }
  .cat__hoja-cab b { font-size: 1.8rem; }
  .cat__cerrar { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 10px; border: 2px solid var(--linea); }
  .cat__cerrar:hover { border-color: var(--amarillo); color: var(--amarillo); }
  .cat__hoja-pie {
    position: sticky; bottom: 0; z-index: 2; display: block; margin: 0 calc(var(--lado) * -1);
    padding: 12px var(--lado) calc(14px + env(safe-area-inset-bottom)); background: var(--tinta-2); border-top: 1px solid var(--linea);
  }
}
@keyframes hoja-sube { from { transform: translateY(100%); opacity: 0.6; } }
@keyframes velo-entra { from { opacity: 0; } }
@media (max-width: 640px) {
  .cat__herr { width: 100%; margin-left: 0; }
  /* El buscador de la lista pasa a la hoja de filtros: en la barra no cabe */
  .cat__barra .cat__busca { display: none; }
  .cat__busca--hoja { display: flex; }
  .cat__busca--hoja input { width: 100%; }
  .cat__orden { flex: 1; }
  .cat__orden select { width: 100%; }
}
</style>
