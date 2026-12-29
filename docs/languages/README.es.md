![PricePuffin — Price alerts in Telegram by VantoPlus](../images/PricePuffin-cover.png)

<p align="center">
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><img src="https://img.shields.io/badge/Descargar%20PricePuffin%200.9.2-00796B?style=for-the-badge" alt="Descargar PricePuffin 0.9.2"></a><br>
  <a href="https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip"><strong>Windows x64 · ZIP</strong></a>
</p>

<p align="center">
  <img alt="Windows x64" src="https://img.shields.io/badge/Windows-x64-102041">
  <img alt="Node.js included" src="https://img.shields.io/badge/Node.js-included-07796c">
  <img alt="9 languages" src="https://img.shields.io/badge/Languages-9-102041">
  <a href="../../LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-07796c"></a>
</p>

🌐 [English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Español** · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)

# PricePuffin · Recibe avisos de precios en Telegram

**0.9.2 · Vista previa**　 [Guía](../guides/GUIDE-0.9.2.es.md)　·　[Configurar el bot de Telegram](../guides/TELEGRAM.es.md)　·　[MIT](../../LICENSE)

¿Tu proveedor actualiza los precios en una página web o en un archivo de Excel? ¿Sigues el precio de bitcoin o de ether? ¿Te cansa comprobar los cambios a mano?

Comparte un enlace público e indica qué artículos quieres seguir. PricePuffin te envía los precios iniciales y te avisa cuando cambian. También funciona con páginas web públicas.

### Ejemplo de aviso

> **Té · Lista del proveedor**  
> ▼ **$12.50 → $10.50**　(−16.00%)  
> 📈 Historial de precios　 · 　↗ Abrir fuente

Con 100 paquetes ahorrarías $200. Abre la fuente para comprobar las condiciones.

Prueba `/coincodex` para ver los precios de bitcoin y ether en USD. Guarda la configuración para consultarlos cada cinco minutos.

## Del enlace al primer informe

1. Envía `/newpage` en el chat privado del bot. Nombra la fuente, pega el enlace HTTPS y elige el intervalo y la moneda.
2. PricePuffin sugiere hasta 20 artículos. Si falta alguno, escribe su nombre. Comprueba los precios antes de guardar. En páginas complejas puedes indicar selectores CSS.
3. Con `/hours` puedes consultar una tarifa cada 30 minutos de 05:00 a 21:00 o seguir ofertas nocturnas de 17:00 a 02:00.

## ¿Cuándo quieres recibir avisos?

Elige un artículo con `/target`. Supongamos que el primer precio registrado es de $100.

| Opción | Cuándo se envía el aviso |
| --- | --- |
| ↕ Cualquier cambio | Con cada subida o bajada. Es la opción predeterminada. |
| **≤ $85** | El precio baja a 85 o menos, aunque pase directamente a 82. |
| **≥ $120** | El precio sube a 120 o más. |
| **= $100** | El precio vuelve exactamente a 100. |

El aviso se repite solo cuando el precio sale del rango y vuelve a entrar. El historial conserva todos los cambios observados. Si un artículo desaparece o vuelve, recibirás un aviso aparte. Un precio ausente nunca se registra como cero.

## Qué puedes seguir

📦 Compras de empresa　·　🏷️ Precios de la competencia　·　🖥️ Alojamiento y suscripciones　·　🛒 Compras personales　·　📈 Historial de precios

## Horarios y fuentes

Cada fuente tiene su propio intervalo, de 5 minutos a 7 días. Las consultas funcionan las 24 horas por defecto. La hora de cierre queda excluida. Puedes pausar o archivar una fuente sin perder el historial. El instalador propone la zona horaria de Windows. Cámbiala para todas las fuentes con `/timezone`.

**HTML　·　XLS　·　XLSX　·　CSV　·　TSV　·　JSON**

PricePuffin ahora puede detectar los precios que aparecen en la página principal cuando se carga una página incrustada del mismo sitio.

Usa páginas públicas sin inicio de sesión ni CAPTCHA. Los archivos necesitan un enlace directo con extensión y sin redirecciones. Usa la primera hoja con las columnas Name y Price. Para JSON usa una matriz de objetos con los campos name y price. Las fórmulas no se recalculan.

📄 XLS / XLSX / CSV / TSV / JSON　·　≤ 5 MiB　·　≤ 20 000 filas

## Gestión del seguimiento

Archivar detiene las comprobaciones y conserva los precios. En **Ver archivo**, elige una página y un producto para consultar el precio inicial y los cambios sin reactivar el seguimiento. Para reanudarlo, pulsa **Restaurar página**.

En /settings puedes cambiar el idioma y la zona horaria aunque no haya páginas activas. Para configurar una página, selecciónala en /pages. Pulsa **Notificación de prueba** (/push), sal del chat y bloquea el teléfono. El bot enviará un mensaje en 15 segundos. Si no aparece, permite los avisos de Telegram en la pantalla de bloqueo y activa las notificaciones de este chat.

Con 0.9.0 o 0.9.1 en ejecución, extrae 0.9.2 en otra carpeta y ejecuta Install.cmd como administrador. Se guardará una copia de los archivos que se sustituyen, los ajustes y el historial antes de reiniciar el mismo bot. No compartas la copia.

[**Gestión del seguimiento** · **Eliminar definitivamente** · **Vaciar archivo**](../guides/GUIDE-0.9.2.es.md#tracking)

[Cómo encontrar selectores CSS](../guides/GUIDE-0.9.2.es.md#css-help)

## En tu PC o VPS con Windows

Mantén el equipo conectado y sin suspensión. Los ajustes y el historial se guardan en él. Los comandos y avisos pasan por Telegram.

- Windows 11 x64 / Windows Server 2022 x64
- Google Chrome / Microsoft Edge
- [Configurar el bot de Telegram](../guides/TELEGRAM.es.md)

**Ejecuta `Install.cmd` como administrador. Node.js y Python vienen incluidos. No hace falta instalarlos ni tener Excel.**

[Guía →](../guides/GUIDE-0.9.2.es.md)

---

[English](../../README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Español** · [Português](README.pt.md) · [Русский](README.ru.md) · [简体中文](README.zh.md) · [한국어](README.ko.md) · [日&#8288;本&#8288;語](README.ja.md)
