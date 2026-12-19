<script setup>
// Buscador a pantalla completa. Se abre desde el encabezado (HTML estático) o con la tecla «/»,
// a través del mismo estado que usa el carrito de React.
import { computed, nextTick, ref, watch } from 'vue';
import { useStore } from '@nanostores/vue';
import { buscadorAbierto } from '../../lib/tienda.js';
import { PRODUCTOS, normalizar } from '../../datos/catalogo.js';
import { nombreGrupo, nombreUniverso, UNIVERSOS } from '../../datos/universos.js';
import { estiloImagen, estiloMarco, precio } from '../../lib/formato.js';
import { ICONOS } from '../../lib/iconos.js';

const abierto = useStore(buscadorAbierto);
const texto = ref('');
const campo = ref(null);
const activo = ref(0);
const populares = ['Batman', 'Spiderman', 'Naruto', 'Deadpool', 'Predator', 'Berserk', 'Dragon Ball'];

const coincidencias = computed(() => {
  const q = normalizar(texto.value.trim());
  if (q.length < 2) return [];
  const palabras = q.split(/\s+/);
  return PRODUCTOS.filter((p) => palabras.every((w) => p.busca.includes(w)));
});
const resultados = computed(() => coincidencias.value.slice(0, 7));

watch(abierto, async (v) => {
  document.documentElement.style.overflow = v ? 'hidden' : '';
  if (v) {
    await nextTick();
    campo.value?.focus();
  } else {
    texto.value = '';
  }
});
watch(texto, () => { activo.value = 0; });

const cerrar = () => buscadorAbierto.set(false);
const urlProducto = (p) => `/producto/${p.slug}/`;
const urlTodos = computed(() => `/catalogo/?q=${encodeURIComponent(texto.value.trim())}`);

function tecla(e) {
  const n = resultados.value.length;
  if (e.key === 'Escape') cerrar();
  else if (e.key === 'ArrowDown' && n) { e.preventDefault(); activo.value = (activo.value + 1) % n; }
  else if (e.key === 'ArrowUp' && n) { e.preventDefault(); activo.value = (activo.value - 1 + n) % n; }
  else if (e.key === 'Enter') {
    e.preventDefault();
    if (n) location.href = urlProducto(resultados.value[activo.value]);
    else if (texto.value.trim()) location.href = urlTodos.value;
  }
}
</script>

<template>
  <Transition name="busca">
    <div v-if="abierto" class="busca" role="dialog" aria-modal="true" aria-label="Buscar en el catálogo" @keydown="tecla">
      <div class="busca__velo" @click="cerrar"></div>
      <div class="busca__panel">
        <div class="busca__campo">
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.buscar" /></svg>
          <input
            ref="campo"
            v-model="texto"
            type="search"
            placeholder="Batman, One Piece, Deluxe…"
            aria-label="¿Qué estás buscando?"
            autocomplete="off"
            spellcheck="false"
          />
          <button type="button" class="busca__cerrar" aria-label="Cerrar el buscador" @click="cerrar">
            <kbd>Esc</kbd><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.cerrar" /></svg>
          </button>
        </div>

        <div v-if="resultados.length" class="busca__lista">
          <a
            v-for="(p, k) in resultados"
            :key="p.slug"
            :href="urlProducto(p)"
            class="busca__fila"
            :class="{ 'es-activa': k === activo }"
            :data-u="p.u"
            @mouseenter="activo = k"
          >
            <span class="busca__img">
              <span class="portada" :data-u="p.u" :style="estiloMarco(p.rec)">
                <img :src="p.img" alt="" decoding="async" referrerpolicy="no-referrer" :style="estiloImagen(p.rec)" />
              </span>
            </span>
            <span class="busca__txt">
              <span class="etq">{{ nombreUniverso(p.u) }} · {{ nombreGrupo(p.g) }}</span>
              <b>{{ p.titulo }}</b>
            </span>
            <span class="precio" :class="{ 'precio--oferta': p.dcto, 'precio--consulta': !p.precio }">{{ precio(p.precio) }}</span>
          </a>
          <a v-if="coincidencias.length > resultados.length" class="busca__todos" :href="urlTodos">
            Ver los {{ coincidencias.length }} resultados en el catálogo
            <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS.flecha" /></svg>
          </a>
        </div>

        <div v-else-if="texto.trim().length >= 2" class="busca__nada">
          <p class="pop">¡Rayos! Nada con «{{ texto.trim() }}»</p>
          <p>Prueba con otro nombre, o escríbenos y lo buscamos por ti.</p>
        </div>

        <div v-else class="busca__inicio">
          <div>
            <p class="busca__rot">Lo que más buscan</p>
            <div class="busca__chips">
              <button v-for="t in populares" :key="t" type="button" class="ficha" @click="texto = t">{{ t }}</button>
            </div>
          </div>
          <div>
            <p class="busca__rot">O entra por universo</p>
            <div class="busca__chips">
              <a v-for="u in UNIVERSOS" :key="u.id" class="ficha" :href="`/catalogo/?u=${u.id}`">{{ u.nombre }} <small>{{ u.total }}</small></a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style>
.busca { position: fixed; inset: 0; z-index: 130; display: flex; justify-content: center; align-items: flex-start; padding: clamp(12px, 7vh, 90px) var(--lado) 24px; }
.busca__velo { position: absolute; inset: 0; background: rgba(4, 4, 8, 0.82); backdrop-filter: blur(8px); }
.busca__panel {
  position: relative; width: min(760px, 100%); max-height: 100%; display: flex; flex-direction: column;
  background: var(--tinta-2); border: 3px solid var(--amarillo); border-radius: 18px; box-shadow: 10px 10px 0 var(--rojo); overflow: hidden;
}
.busca__campo { display: flex; align-items: center; gap: 14px; padding: 8px 12px 8px 22px; border-bottom: 2px solid var(--linea); }
.busca__campo > .ico { width: 28px; height: 28px; color: var(--amarillo); }
.busca__campo input {
  flex: 1; min-width: 0; padding: 18px 0; background: none; border: 0; outline: none; color: #fff;
  font-weight: 900; font-stretch: 70%; font-style: italic; font-size: clamp(1.5rem, 4vw, 2.3rem); text-transform: uppercase;
}
.busca__campo input::placeholder { color: #55556b; }
.busca__campo input::-webkit-search-cancel-button { display: none; }
.busca__cerrar { display: inline-flex; align-items: center; gap: 8px; padding: 10px; border-radius: 10px; color: var(--niebla); }
.busca__cerrar:hover { background: var(--tinta-3); color: #fff; }
.busca__cerrar kbd { padding: 3px 8px; border-radius: 6px; border: 1px solid var(--linea); font: 700 0.72rem/1.4 var(--f); }
.busca__lista { overflow-y: auto; padding: 8px; }
.busca__fila { display: grid; grid-template-columns: 46px 1fr auto; align-items: center; gap: 16px; padding: 10px 14px; border-radius: 12px; }
.busca__fila.es-activa { background: var(--tinta-3); box-shadow: inset 4px 0 0 var(--u); }
.busca__img .portada { box-shadow: 0 8px 12px -6px #000; }
.busca__txt { display: grid; gap: 3px; min-width: 0; }
.busca__txt b { font-weight: 700; font-stretch: 92%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.busca__fila .precio { font-size: 1.15rem; }
.busca__todos { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 8px 6px 6px; padding: 14px; border-radius: 12px; border: 2px dashed var(--linea); font-weight: 800; font-stretch: 86%; text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.85rem; }
.busca__todos:hover { border-color: var(--amarillo); color: var(--amarillo); }
.busca__nada { padding: 34px 26px 38px; }
.busca__nada .pop { font-size: clamp(1.8rem, 5vw, 2.8rem); color: var(--amarillo); }
.busca__nada p + p { margin-top: 12px; color: var(--niebla); }
.busca__inicio { display: grid; gap: 24px; padding: 24px 22px 28px; }
.busca__rot { margin-bottom: 12px; font: 400 1.15rem/1 var(--f-comic); letter-spacing: 0.06em; text-transform: uppercase; color: var(--amarillo); }
.busca__chips { display: flex; flex-wrap: wrap; gap: 8px; }
.busca-enter-active, .busca-leave-active { transition: opacity 0.22s; }
.busca-enter-active .busca__panel, .busca-leave-active .busca__panel { transition: transform 0.28s var(--suave); }
.busca-enter-from, .busca-leave-to { opacity: 0; }
.busca-enter-from .busca__panel, .busca-leave-to .busca__panel { transform: translateY(-18px) scale(0.97); }
@media (max-width: 560px) {
  .busca__fila { grid-template-columns: 40px 1fr; }
  .busca__fila .precio { grid-column: 2; font-size: 1rem; }
  .busca__cerrar kbd { display: none; }
}
</style>
