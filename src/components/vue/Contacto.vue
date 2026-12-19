<script setup>
// Formulario de contacto de la maqueta: valida y arma el mensaje, pero no envía nada a un servidor.
import { computed, reactive, ref } from 'vue';
import { enlaceWhatsapp } from '../../config.js';

const MOTIVOS = ['Busco un título especial', 'Tengo una duda sobre un pedido', 'Quiero comprar al por mayor', 'Otro asunto'];
const d = reactive({ nombre: '', contacto: '', motivo: MOTIVOS[0], mensaje: '' });
const intentado = ref(false);
const enviado = ref(false);

const errores = computed(() => ({
  nombre: d.nombre.trim().length < 2 ? 'Dinos cómo te llamas.' : '',
  contacto: /^(\S+@\S+\.\S+|[\d\s+()-]{7,})$/.test(d.contacto.trim()) ? '' : 'Déjanos un correo o un celular para responderte.',
  mensaje: d.mensaje.trim().length < 8 ? 'Cuéntanos un poco más.' : '',
}));
const valido = computed(() => Object.values(errores.value).every((e) => !e));
const porWhatsapp = computed(() => enlaceWhatsapp(`Hola, Grafam. Soy ${d.nombre.trim()}.\n${d.motivo}: ${d.mensaje.trim()}`));

function enviar() {
  intentado.value = true;
  if (valido.value) enviado.value = true;
}
function otro() {
  Object.assign(d, { mensaje: '' });
  intentado.value = false;
  enviado.value = false;
}
</script>

<template>
  <div class="cto">
    <Transition name="cto" mode="out-in">
      <div v-if="enviado" key="ok" class="cto__ok">
        <div class="globo">
          <p class="pop">¡Mensaje listo, {{ d.nombre.trim().split(' ')[0] }}!</p>
          <p>En el sitio conectado este formulario llega directo al correo de la tienda. Mientras tanto, puedes mandarlo ya mismo por WhatsApp.</p>
        </div>
        <div class="cto__acc">
          <a class="btn" :href="porWhatsapp" target="_blank" rel="noopener">Enviar por WhatsApp</a>
          <button type="button" class="btn btn--linea" @click="otro">Escribir otro mensaje</button>
        </div>
      </div>

      <form v-else key="form" class="cto__form" novalidate @submit.prevent="enviar">
        <label class="campo">
          <span>Tu nombre</span>
          <input v-model="d.nombre" type="text" autocomplete="name" :aria-invalid="intentado && !!errores.nombre" />
          <em v-if="intentado && errores.nombre">{{ errores.nombre }}</em>
        </label>
        <label class="campo">
          <span>Correo o celular</span>
          <input v-model="d.contacto" type="text" autocomplete="email" :aria-invalid="intentado && !!errores.contacto" />
          <em v-if="intentado && errores.contacto">{{ errores.contacto }}</em>
        </label>
        <fieldset class="cto__motivo">
          <legend>¿En qué te ayudamos?</legend>
          <div>
            <button v-for="m in MOTIVOS" :key="m" type="button" class="ficha" :aria-pressed="d.motivo === m" @click="d.motivo = m">{{ m }}</button>
          </div>
        </fieldset>
        <label class="campo cto__ancho">
          <span>Mensaje</span>
          <textarea v-model="d.mensaje" rows="5" :placeholder="d.motivo === MOTIVOS[0] ? 'Ej.: busco el tomo 3 de Monster y el Deluxe de Watchmen…' : ''" :aria-invalid="intentado && !!errores.mensaje"></textarea>
          <em v-if="intentado && errores.mensaje">{{ errores.mensaje }}</em>
        </label>
        <button type="submit" class="btn cto__ancho">Enviar mensaje</button>
      </form>
    </Transition>
  </div>
</template>

<style>
.cto__form { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 20px; }
.cto__ancho { grid-column: 1 / -1; }
.cto__motivo { grid-column: 1 / -1; border: 0; padding: 0; margin: 0; min-width: 0; }
.cto__motivo legend { padding: 0; margin-bottom: 8px; font-size: 0.78rem; font-weight: 800; font-stretch: 86%; text-transform: uppercase; letter-spacing: 0.08em; }
.cto__motivo div { display: flex; flex-wrap: wrap; gap: 8px; }
.cto .campo em { font-style: normal; font-size: 0.82rem; font-weight: 700; color: var(--rojo); }
.cto .campo [aria-invalid='true'] { border-color: var(--rojo); }
.cto textarea { resize: vertical; min-height: 130px; }
.cto__ok { display: grid; gap: 44px; justify-items: start; }
.cto__ok .globo { transform: rotate(-1deg); max-width: 520px; }
.cto__ok .pop { font-size: clamp(1.9rem, 4.6vw, 2.8rem); margin-bottom: 10px; }
.cto__acc { display: flex; flex-wrap: wrap; gap: 14px; }
.cto-enter-active, .cto-leave-active { transition: opacity 0.2s, transform 0.25s var(--suave); }
.cto-enter-from, .cto-leave-to { opacity: 0; transform: translateY(12px); }
@media (max-width: 620px) { .cto__form { grid-template-columns: 1fr; } }
</style>
