# PricePuffin 0.9.2 · Guía de usuario

[← PricePuffin](../../docs/languages/README.es.md)　·　[Configurar el bot de Telegram](TELEGRAM.es.md)

[English](GUIDE-0.9.2.md) · [Deutsch](GUIDE-0.9.2.de.md) · [Français](GUIDE-0.9.2.fr.md) · **Español** · [Português](GUIDE-0.9.2.pt.md) · [RU](GUIDE-0.9.2.ru.md) · [简体中文](GUIDE-0.9.2.zh.md) · [한국어](GUIDE-0.9.2.ko.md) · [日本語](GUIDE-0.9.2.ja.md)

## Cómo funciona

Añade un enlace en el chat privado con el bot y elige los productos. Para cada fuente puedes definir la moneda, el intervalo y el horario de las consultas.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/cycle-mobile.es.svg">
  <img src="../images/guide/cycle.es.svg" width="100%" alt="Configuración → Consulta → Avisos · Según tu horario">
</picture>

De forma predeterminada, el bot te avisa de cada cambio de precio. Si fijas un precio objetivo, solo recibirás un aviso cuando se cumpla la condición. El historial conserva todos los cambios.

<p align="center">
  <img src="../images/PricePuffin.es.gif" width="600" alt="Ejemplos de avisos en Telegram · SSD, BTC, ETH">
</p>

## Primeros pasos

Descarga [PricePuffin para Windows](https://github.com/VantoPlus/PricePuffin/releases/download/v0.9.2/PricePuffin-0.9.2-PublicPreview.zip) en el PC o VPS que consultará los precios. Mantenlo encendido y conectado a Internet y desactiva la suspensión. Puedes controlar el bot desde el móvil.

<picture>
  <source media="(max-width: 720px)" srcset="../images/guide/start-mobile.es.svg">
  <img src="../images/guide/start.es.svg" width="100%" alt="PC o VPS — Consulta precios y guarda el historial · Telegram — Control desde el móvil estés donde estés">
</picture>

Pega el token solo en el instalador. PricePuffin se inicia automáticamente al reiniciar Windows. Envía `/language` al bot para elegir español.

## Instalación

Windows 11 x64 · Windows Server 2022 x64 · Chrome / Edge

Instala Chrome o Edge para todos los usuarios. Mantén el equipo conectado y sin suspensión. El paquete incluye Node.js, Playwright Core y Python. No necesitas instalarlos aparte ni tener Excel. PATH no cambia. Configura el bot como se indica arriba. Al principio no hay fuentes y el idioma es inglés.

**[Configurar el bot de Telegram](TELEGRAM.es.md)**

## Primera comprobación

Envía `/coincodex`. Revisa los precios en USD de bitcoin y ether. Guarda para comprobarlos cada cinco minutos o cancela para salir. Los datos se actualizan en cada consulta.

Con `/newpage` indica un nombre, una URL HTTPS pública, un intervalo de 5 a 10 080 minutos y la moneda. Prueba la detección automática. Se sugieren hasta 20 artículos. Escribe los demás nombres o fragmentos únicos, uno por línea, en tantos mensajes como necesites. Comprueba las coincidencias y guarda. Atrás vuelve al paso anterior y `/cancel` descarta la entrada.

## Detección de precios

PricePuffin ahora puede detectar los precios que aparecen en la página principal cuando se carga una página incrustada del mismo sitio.

Sin símbolo se usa la moneda elegida. Se rechazan monedas distintas. Se conservan entre 0 y 8 decimales, incluidos los ceros finales en texto. Se descartan valores más precisos. Un cambio de formato no genera avisos. Si hay varios importes o cantidades, introduce en líneas separadas tres selectores CSS para el bloque del artículo, el nombre y el precio. La detección automática omite precios tachados y resultados ambiguos. No se admiten páginas con inicio de sesión o CAPTCHA. Si recibes HTTP 403, prueba otra fuente.

## Horarios

Elige la fuente con `/pages`. Usa `/interval 15` para consultar cada 15 minutos. El horario inicial es 24/7. `/hours 05:00-21:00` incluye el inicio y excluye el final. 17:00-02:00 cruza la medianoche. Las horas deben ser diferentes. Vuelve a 24/7 para quitar el límite. `/timezone` fija la zona de todas las fuentes. Copia la del sistema o indica un desfase UTC o una zona IANA con horario estacional. Si falla la detección se usa UTC. Se conservan el intervalo y la pausa. No se repiten consultas omitidas. Una comprobación iniciada puede terminar después.

Las consultas se realizan de una en una. Cada URL se visita como máximo una vez cada cinco minutos, incluso con `/check` y `/checkall`. Entre visitas se puede usar una copia local con su hora original. Se permiten consultas manuales fuera del horario. `/test2` informa de cada resultado y repite dos minutos después de terminar. Finaliza al obtener una lectura completa, tras 30 minutos o con `/normal`.

## Avisos e historial

Abre `/target` después de la primera lectura. Indica un objetivo positivo de hasta ocho decimales. Con un precio inicial de 100, el objetivo 90 se activa a ≤ 90, el de 110 a ≥ 110 y el de 100 solo al coincidir. Para repetir el aviso, el precio debe salir del rango y volver a entrar. Elige cualquier cambio de precio para quitar el objetivo. Cada artículo tiene avisos propios con historial y enlace original, incluso después de archivarlo. Si se pierde la confirmación de entrega puede haber duplicados.

> **PricePuffin** · Tea　▼ $12.50 → $10.50 (−16.00%)

## Disponibilidad

`/availability` muestra seis sucesos por página. Un precio ausente no se guarda como cero. Los demás artículos siguen activos. Cuando vuelve, se compara con el último valor válido. `/reminders 12` recuerda el fallo en la primera comprobación que lo confirme tras doce horas. Se permiten de 1 a 168 horas, con 24 por defecto. Usa 0 para desactivar repeticiones. A los siete días se propone una vez `/remove` con confirmación o `/pause` para el último artículo. Nada se borra automáticamente.

Si falla toda la página se suspenden las decisiones por artículo. Con un intervalo de diez minutos, los reintentos se espacian 10, 10, 20, 40, 80, 160, 320 y luego 360 minutos. Se avisa al recuperarse la página aunque falten precios.

## Listas de precios

Usa `/newpage` con un enlace HTTPS directo sin redirecciones. Se aceptan parámetros. Consulta abajo los formatos y límites. Se lee la primera hoja sin cifrado ni recálculo de fórmulas. Usa las primeras dos columnas para artículo y precio o encabezados Name y Price, con Currency opcional. En Excel utiliza A–Z. Guarda los precios como texto para conservar los ceros finales. CSV acepta coma o punto y coma, TSV tabulaciones. Codificación UTF-8 o Windows-1251.

XLS · XLSX · CSV · TSV · JSON　≤ 5 MiB · ≤ 20 000　·　XLSX (ZIP → ≤ 24 MiB)

~~~json
[{"name":"Tea","price":12.50,"currency":"USD"}]
~~~

## Funcionamiento y seguridad

La tarea se inicia como LOCAL SERVICE sin iniciar sesión y puede reiniciarse cada minuto. Ejecuta `Install.cmd` como administrador para ver su estado. Windows DPAPI cifra el token en `config.json` para este equipo, visible para administradores, SYSTEM y LOCAL SERVICE. Protege la configuración, las copias y data. `data/prices.json` guarda historial, ajustes y avisos pendientes. `languages.gz` contiene traducciones y patrones de detección.

Usa solo enlaces públicos. El bot omite los parámetros de consulta y los fragmentos en sus respuestas. Al eliminar una página se conservan los mensajes ya enviados a Telegram y las copias externas.

Windows · `C:\Program Files\PricePuffin`　·　`PricePuffin`　·　LOCAL SERVICE

## Compilación desde el código fuente

El código fuente no incluye los entornos de Windows. Usa los comandos siguientes en Linux e indica la ruta de Chromium en `PRICE_TEST_CHROMIUM`. El flujo manual de GitHub crea el ZIP sin publicarlo. No subas secretos a Git. El instalador verifica el SHA-256 del archivo de Python y prueba XLS y XLSX. Abre `tables.pyz` como ZIP para consultar el código y la licencia de xlrd. Se mantienen las licencias de los componentes.

Linux · Node.js ≥ 22 · Python ≥ 3.10 · [GitHub Actions](../../.github/workflows/verify.yml)

~~~sh
npm ci --prefix src --ignore-scripts
npm --prefix src test
python3 src/package_windows.py
~~~

Windows x64 · Node.js 24.24.0 · NODE-LICENSE.txt · [CPython 3.14.11](https://www.python.org/ftp/python/3.14.11/python-3.14.11-embed-amd64.zip) · runtime314/LICENSE.txt · xlrd 2.0.1

[MIT](../../LICENSE) · © 2026 VantoPlus

## Imágenes

[Abrir el avatar](../images/PricePuffin.png)　·　[PricePuffin-mark.png](../images/PricePuffin-mark.png)　·　[PricePuffin-cover.png](../images/PricePuffin-cover.png)

## Moneda de la página

Elige una moneda por página. La selección determina el significado de $, ¥ y ₩. Comprueba el código antes de guardar. No se convierten los precios.

**Monedas sugeridas** · ES→EUR · MX→MXN · AR→ARS · CO→COP · CL→CLP · PE→PEN · UY→UYU · CR→CRC · DO→DOP · EC→USD

**Todas las monedas** · AMD, AOA, ARS, AUD, BRL, BYN, CAD, CHF, CLP, CNY, COP, CRC, CVE, DOP, EUR, GBP, GEL, HKD, INR, JPY, KGS, KPW, KRW, KZT, MAD, MDL, MOP, MXN, MYR, MZN, NZD, PEN, PHP, PLN, RUB, SGD, STN, THB, TJS, TWD, UAH, USD, UYU, UZS, XAF, XOF, ZAR

<a id="css-help"></a>

## Cómo encontrar selectores CSS

Un selector indica al bot dónde buscar. Prueba primero la detección automática. Si falta un artículo, elige Detección de precios → Usar CSS.

1. Abre la misma página pública en Chrome o Edge en un ordenador. Haz clic derecho en el nombre del producto y elige Inspeccionar. También puedes pulsar Ctrl+Shift+C y hacer clic en el nombre. La línea se resaltará en Elementos.

2. Busca la ficha del producto. Sube por las líneas con menos sangría y pasa el cursor sobre ellas hasta que se resalte un único artículo con su nombre y precio. Para class="product featured", prueba .product, un punto y una sola clase.

3. Inspecciona igual el nombre y el precio actual dentro de la ficha. Para class="title" usa .title y para class="price" usa .price. Evita precios tachados, cuotas y gastos de envío. Si la página tiene una sola oferta, prueba main como ficha.

```html
<article class="product featured">
  <h2 class="title">Tea</h2>
  <del>15.00 USD</del>
  <span class="price">12.50 USD</span>
</article>
```

4. En Elementos pulsa Ctrl+F. Busca por separado .product, .product .title y .product .price. Recorre las coincidencias. Cada ficha debe tener un solo nombre visible y un precio actual. Un selector largo copiado puede apuntar solo a la primera ficha.

5. En Telegram elige Usar CSS. Envía tres líneas en un solo mensaje en el orden ficha, nombre, precio. No repitas la ficha en las líneas 2 y 3. Sustituye las clases del ejemplo por las del sitio.

```text
.product
.title
.price
```

6. Selecciona un artículo, pulsa Comprobar y compara nombre, importe y moneda antes de pulsar Guardar. Si hay errores, vuelve a Detección de precios. Si la lista está vacía, prueba otra clase o un bloque más específico. CSS no soluciona el error HTTP 403 ni el acceso obligatorio con cuenta.

**Envía solo los selectores. No compartas el código de la página, cookies, contraseñas ni tokens.**

<a id="tracking"></a>

## Gestión del seguimiento

En **Páginas**, elige una página. **Quitar artículo** detiene el seguimiento de un artículo y conserva su historial. Si es el último, pausa las comprobaciones o archiva la página.

Archivar detiene las comprobaciones y conserva los precios. En **Ver archivo**, elige una página y un producto para consultar el precio inicial y los cambios sin reactivar el seguimiento. Para reanudarlo, pulsa **Restaurar página**.

En /settings puedes cambiar el idioma y la zona horaria aunque no haya páginas activas. Para configurar una página, selecciónala en /pages. Pulsa **Notificación de prueba** (/push), sal del chat y bloquea el teléfono. El bot enviará un mensaje en 15 segundos. Si no aparece, permite los avisos de Telegram en la pantalla de bloqueo y activa las notificaciones de este chat.

Con 0.9.0 o 0.9.1 en ejecución, extrae 0.9.2 en otra carpeta y ejecuta Install.cmd como administrador. Se guardará una copia de los archivos que se sustituyen, los ajustes y el historial antes de reiniciar el mismo bot. No compartas la copia.

En **Ver archivo**, pulsa **Eliminar definitivamente** junto a la página y confirma. Para borrar todas las páginas archivadas, incluidas las de otras pantallas, elige **Vaciar archivo** → **Eliminar todo definitivamente**.

Comprueba el nombre o el número total de páginas. Tienes 3 minutos para confirmar o pulsar **Cancelar**. El bot elimina definitivamente las páginas elegidas y su historial de precios. Las páginas activas se conservan.

## Todos los comandos

| Telegram | Acción |
|---|---|
| `/menu` | Menú principal |
| `/language` | Elegir un idioma |
| `/timezone` | Zona horaria |
| `/test2` | Probar cada 2 minutos |
| `/normal` | Restaurar el horario normal |
| `/status` | Ver el estado de todas las páginas |
| `/pages` | Elige una página |
| `/newpage` | Añadir una página |
| `/coincodex` | CoinCodex · BTC + ETH · 5 min |
| `/settings` | Ajustes de la aplicación |
| `/push` | Notificación de prueba |
| `/items` | Elegir artículos de la página |
| `/editpage` | Editar la página y la detección de precios |
| `/rename` | Cambiar el nombre de una página |
| `/archive` | Archivar una página |
| `/restore` | Restaurar una página archivada |
| `/checkall` | Comprobar todas las páginas activas |
| `/detail` | Ver el estado de la página seleccionada |
| `/prices` | Ver los últimos precios |
| `/check` | Comprobar esta página ahora |
| `/availability` | Registro de disponibilidad |
| `/reminders` | Recordatorios |
| `/history` | Ver los últimos cambios de precio |
| `/interval` | Cambiar el intervalo de comprobación |
| `/hours` | Horario de comprobación |
| `/target` | Alertas de precio |
| `/add` | Añadir un artículo |
| `/remove` | Dejar de seguir un artículo |
| `/url` | Cambiar la URL de la página |
| `/pause` | Pausar las comprobaciones |
| `/resume` | Reanudar las comprobaciones |
| `/cancel` | Cancelar la operación |
| `/help` | Ver todos los comandos |

[Configurar el bot de Telegram](TELEGRAM.es.md)　·　[← PricePuffin](../../docs/languages/README.es.md)
