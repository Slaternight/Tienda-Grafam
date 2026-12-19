// Datos reales tomados del sitio actual (grafam.com.co). Un solo lugar para cambiarlos.
export const TIENDA = {
  nombre: 'Grafam ComicShop',
  lema: 'Cómics y mangas originales',
  ciudad: 'Medellín',
  direccion: 'Cra. 50 # 79 C Sur - 43, Bodega 27',
  sector: 'El Palmar, La Estrella · Antioquia',
  telefono: '320 643 6731',
  whatsapp: '573206436731',
  correo: 'comicshop@grafamltda.com',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Cra.+50+%23+79+C+Sur+-+43+La+Estrella+Antioquia',
  redes: [
    { id: 'instagram', nombre: 'Instagram', usuario: '@grafam_comicshop', url: 'https://www.instagram.com/grafam_comicshop/' },
    { id: 'facebook', nombre: 'Facebook', usuario: 'Grafam ComicShop', url: 'https://www.facebook.com/GrafamComicShop' },
    { id: 'tiktok', nombre: 'TikTok', usuario: '@grafam_comicshop1', url: 'https://www.tiktok.com/@grafam_comicshop1' },
    { id: 'youtube', nombre: 'YouTube', usuario: 'Grafam ComicShop', url: 'https://www.youtube.com/channel/UCsuFcbCWJnOD-uuMTFx0JbA' },
  ],
};

// Las portadas siguen alojadas en el WordPress actual; aquí solo se enlazan.
export const BASE_IMG = 'https://grafam.com.co/wp-content/uploads/';

export function enlaceWhatsapp(texto) {
  const base = `https://wa.me/${TIENDA.whatsapp}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}
