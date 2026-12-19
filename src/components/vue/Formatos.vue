<script setup>
// Guía de formatos: elige uno y el libro cambia de tamaño, grosor y sentido de lectura.
import { computed, ref } from 'vue';

const FORMATOS = [
  {
    id: 'deluxe', nombre: 'Deluxe', frase: 'La edición para lucir',
    txt: 'Tapa dura, papel de alta calidad y extras: bocetos, entrevistas y material sobre cómo se hizo la obra. Para las historias que quieres conservar toda la vida.',
    datos: ['Tapa dura', 'Gran tamaño', 'Con extras'], ancho: 172, alto: 262, grosor: 34, u: 'marvel', enlace: '/catalogo/?q=deluxe',
  },
  {
    id: 'dura', nombre: 'Pasta dura', frase: 'Aguanta mil relecturas',
    txt: 'Encuadernación resistente y papel de mejor gramaje: el dibujo y el color se ven más nítidos y el tomo dura muchos años.',
    datos: ['Tapa dura', 'Tamaño cómic', 'Papel grueso'], ancho: 160, alto: 244, grosor: 24, u: 'dc', enlace: '/catalogo/?q=hc',
  },
  {
    id: 'rustica', nombre: 'Pasta rústica', frase: 'Liviana y rendidora',
    txt: 'Portada flexible en cartulina gruesa. Pesa menos y cuesta menos que la pasta dura, pero sigue siendo firme para coleccionar.',
    datos: ['Tapa flexible', 'Tamaño cómic', 'Mejor precio'], ancho: 156, alto: 238, grosor: 14, u: 'marvel', enlace: '',
  },
  {
    id: 'grapa', nombre: 'Grapa', frase: 'El cómic de toda la vida',
    txt: 'El número suelto, delgado y engrapado. Puede ser una historia completa o un capítulo de una serie que sigue mes a mes.',
    datos: ['Engrapado', 'Pocas páginas', 'Para seguir series'], ancho: 154, alto: 236, grosor: 3, u: 'terror', enlace: '/catalogo/?q=grapa',
  },
  {
    id: 'manga', nombre: 'Manga', frase: 'Se lee al revés',
    txt: 'Tomo de bolsillo que se lee de derecha a izquierda: la última página de un cómic es la primera de un manga. Casi siempre en blanco y negro.',
    datos: ['De derecha a izquierda', 'Bolsillo', 'Blanco y negro'], ancho: 118, alto: 180, grosor: 16, u: 'manga', enlace: '/catalogo/?u=manga',
  },
  {
    id: 'maximum', nombre: 'Manga máximum', frase: 'Dos tomos en uno',
    txt: 'Página más grande para apreciar el dibujo con todo detalle. Suele reunir dos tomos del formato normal en un solo libro.',
    datos: ['De derecha a izquierda', 'Página grande', 'Tomo doble'], ancho: 142, alto: 212, grosor: 30, u: 'manga', enlace: '',
  },
];

const elegido = ref('deluxe');
const f = computed(() => FORMATOS.find((x) => x.id === elegido.value));
const giro = computed(() => (f.value.u === 'manga' ? '-30deg' : '30deg'));
</script>

<template>
  <div class="fmt">
    <div class="fmt__tabs" role="tablist" aria-label="Formatos">
      <button
        v-for="x in FORMATOS"
        :key="x.id"
        type="button"
        role="tab"
        class="ficha"
        :class="{ 'es-activa': x.id === elegido }"
        :aria-selected="x.id === elegido"
        @click="elegido = x.id"
      >{{ x.nombre }}</button>
    </div>

    <div class="fmt__cuerpo">
      <div class="fmt__escena" aria-hidden="true">
        <div
          class="libro fmt__libro"
          :data-u="f.u"
          :style="{ width: f.ancho + 'px', '--grosor': f.grosor + 'px', '--ry': giro, '--rx': '6deg' }"
        >
          <div class="libro__cuerpo" :style="{ height: f.alto + 'px' }">
            <span class="libro__contra"></span>
            <span class="libro__lomo"></span>
            <span class="libro__hojas"></span>
            <span class="libro__canto"></span>
            <span class="libro__tapa fmt__tapa">
              <b>{{ f.nombre }}</b>
              <i></i><i></i><i></i>
            </span>
          </div>
          <span class="libro__sombra"></span>
        </div>
        <span class="fmt__regla"><b>{{ f.u === 'manga' ? '← se lee así' : 'se lee así →' }}</b></span>
      </div>

      <Transition name="fmt" mode="out-in">
        <div :key="f.id" class="fmt__txt">
          <p class="rotulo">{{ f.frase }}</p>
          <h3 class="pop">{{ f.nombre }}</h3>
          <p>{{ f.txt }}</p>
          <ul>
            <li v-for="d in f.datos" :key="d">{{ d }}</li>
          </ul>
          <a v-if="f.enlace" class="btn btn--ch" :href="f.enlace">Ver títulos en este formato</a>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style>
.fmt__tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: clamp(24px, 4vw, 44px); }
.fmt__cuerpo { display: grid; grid-template-columns: minmax(240px, 0.8fr) 1.2fr; align-items: center; gap: clamp(24px, 5vw, 72px); }
.fmt__escena { position: relative; display: grid; place-items: end center; height: 340px; padding-bottom: 46px; border-radius: 18px; background: #fff; border: 3px solid #000; box-shadow: 8px 8px 0 #000; overflow: hidden; }
.fmt__escena::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(#000 1.4px, transparent 1.8px); background-size: 10px 10px; opacity: 0.12; -webkit-mask-image: linear-gradient(20deg, #000, transparent 70%); mask-image: linear-gradient(20deg, #000, transparent 70%); }
.fmt__libro { transition: width 0.5s var(--suave); }
.fmt__libro .libro__cuerpo { transition: height 0.5s var(--suave), transform 0.6s var(--suave); }
.fmt__libro .libro__lomo, .fmt__libro .libro__hojas, .fmt__libro .libro__canto { transition: width 0.5s var(--suave), height 0.5s var(--suave), transform 0.5s var(--suave); }
.fmt__tapa { display: flex; flex-direction: column; justify-content: flex-end; gap: 7px; padding: 12%; border-radius: 3px; background: var(--u); color: var(--u-sobre); border: 2px solid #000; overflow: hidden; }
.fmt__tapa::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(currentColor 1.6px, transparent 2px); background-size: 9px 9px; opacity: 0.22; -webkit-mask-image: linear-gradient(160deg, #000, transparent 60%); mask-image: linear-gradient(160deg, #000, transparent 60%); }
.fmt__tapa b { position: relative; font-weight: 900; font-stretch: 64%; font-style: italic; text-transform: uppercase; font-size: 1.5rem; line-height: 0.9; }
.fmt__tapa i { position: relative; display: block; height: 5px; border-radius: 2px; background: currentColor; opacity: 0.55; }
.fmt__tapa i:nth-of-type(2) { width: 70%; }
.fmt__tapa i:nth-of-type(3) { width: 45%; }
.fmt__regla { position: absolute; left: 0; right: 0; bottom: 12px; text-align: center; }
.fmt__regla b { font: 400 1.15rem/1 var(--f-comic); letter-spacing: 0.06em; text-transform: uppercase; color: var(--rojo); }
.fmt__txt h3 { font-size: clamp(2.4rem, 6vw, 4.2rem); }
.fmt__txt > p:not(.rotulo) { margin-top: 16px; max-width: 48ch; font-size: 1.08rem; }
.fmt__txt ul { display: flex; flex-wrap: wrap; gap: 8px; margin: 20px 0 24px; }
.fmt__txt li { padding: 0.45em 0.9em; border-radius: 8px; background: #000; color: #fff; font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
.fmt-enter-active, .fmt-leave-active { transition: opacity 0.2s, transform 0.25s var(--suave); }
.fmt-enter-from { opacity: 0; transform: translateX(18px); }
.fmt-leave-to { opacity: 0; transform: translateX(-12px); }
@media (max-width: 760px) { .fmt__cuerpo { grid-template-columns: 1fr; } .fmt__escena { height: 320px; } }
</style>
