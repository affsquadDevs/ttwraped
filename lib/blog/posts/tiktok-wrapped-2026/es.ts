import type { PostContent } from '@/lib/blog/types'

export const content: PostContent = {
  updated: '2026-12-31',
  title: 'TikTok Wrapped 2026: dónde ver el resumen oficial',
  description:
    'Encuentra el resumen de tus publicaciones públicas en TikTok y descubre cómo consultar cuántos videos viste en 2026 con tu historial de visualización.',
  intro:
    '¿Quieres volver a ver lo que publicaste? Busca «Recap Your 2026» en TikTok. Para saber cuántos videos viste, [[upload:analiza tu archivo de datos de TikTok]].',
  blocks: [
    { type: 'h2', text: '¿Dónde está el resumen oficial de TikTok?' },
    {
      type: 'p',
      text: 'Según el [[tiktokRecap:anuncio de TikTok]], el resumen reúne tus publicaciones públicas del año. Las fechas anunciadas son del 22 de diciembre de 2026 al 6 de enero de 2027.',
    },
    {
      type: 'ol',
      items: [
        'Busca «Recap Your 2026» en la pestaña de la cámara, en «Para ti» o en la búsqueda de TikTok.',
        'Toca el botón para ver tus publicaciones. Si quieres incluir fotos y videos de tu dispositivo, puedes dar acceso a tu galería.',
        'Revisa y edita el resumen antes de compartirlo.',
      ],
    },
    { type: 'h2', text: '¿Y si casi nunca publico videos?' },
    {
      type: 'p',
      text: 'Aunque hayas publicado poco, tu historial puede incluir miles de visualizaciones. Con [[home:TikTok Wrapped de TTWrapper]] puedes explorarlas gratis. Mira un [[example:ejemplo de resultados]] antes de pedir tus datos.',
    },
    {
      type: 'ol',
      items: [
        'En TikTok, ve a Perfil → ☰ → Ajustes y privacidad → Cuenta → Descargar tus datos.',
        'Selecciona todos los datos y el formato JSON. Envía la solicitud. TikTok puede tardar varios días en preparar el archivo.',
        'Vuelve a la sección de descargas, guarda el ZIP y [[upload:ábrelo en el analizador]]. También puedes abrir el JSON que contiene.',
      ],
    },
    { type: 'h2', text: '¿Cuántos videos vi en 2026?' },
    {
      type: 'p',
      text: 'Busca 2026 en la actividad por año. El total incluye todo el historial del archivo. Por ejemplo, si hay 600 registros de 2025 y 900 de 2026, verás 1500 en total y 900 en la fila de 2026.',
    },
    {
      type: 'p',
      text: 'TTWrapper estima el tiempo de visualización contando 30 segundos por registro, tanto si pasaste de largo como si viste el video completo. Las horas de mayor actividad y las búsquedas frecuentes dependen de los datos incluidos en el archivo.',
    },
    {
      type: 'p',
      text: 'El archivo puede contener mensajes privados y búsquedas. Se procesa en tu navegador. Guarda el original en privado y revisa los resultados antes de compartirlos. [[/blog/is-it-safe-to-upload-tiktok-data-online:Consulta la guía de privacidad]].',
    },
  ],
  faq: [
    {
      q: '¿Es oficial TikTok Wrapped de TTWrapper?',
      a: 'TTWrapper es una herramienta independiente que analiza tu historial de visualización. El resumen oficial de TikTok reúne tus publicaciones públicas.',
    },
    {
      q: '¿Puedo consultar mi historial después del 6 de enero de 2027?',
      a: 'Sí. Esa fecha corresponde al resumen de la aplicación. Puedes solicitar tus datos más adelante y analizar el historial que incluya TikTok.',
    },
    {
      q: '¿Tengo que compartir mi contraseña?',
      a: 'No. Solicita tus datos en TikTok. TTWrapper abre el ZIP o JSON en tu navegador sin pedirte que inicies sesión.',
    },
  ],
}
