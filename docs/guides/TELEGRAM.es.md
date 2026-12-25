# PricePuffin · Crear y personalizar tu bot de Telegram

[← PricePuffin](../../docs/languages/README.es.md)　·　[Guía de usuario](GUIDE-0.9.1.es.md)

[English](TELEGRAM.md) · [Deutsch](TELEGRAM.de.md) · [Français](TELEGRAM.fr.md) · **Español** · [Português](TELEGRAM.pt.md) · [RU](TELEGRAM.ru.md) · [简体中文](TELEGRAM.zh.md) · [한국어](TELEGRAM.ko.md) · [日本語](TELEGRAM.ja.md)

Descomprime el paquete de Windows. Usa un bot exclusivo para PricePuffin.

1. Abre [@BotFather](https://t.me/BotFather) en Telegram y envía `/newbot`. Elige un nombre como «Mi PricePuffin» y un nombre de usuario único que termine en bot. Usa entre 5 y 32 letras latinas, números o guiones bajos.
2. Copia el token y pégalo únicamente en el instalador local. Quien lo tenga podrá controlar tu bot. Si se filtra, revócalo en BotFather.
3. Envía `/setuserpic` a BotFather, selecciona tu bot y envía como foto la imagen cuadrada de PricePuffin que aparece debajo. Centra el ave en el círculo.

[<img src="../images/PricePuffin.png" alt="PricePuffin" width="210">](../images/PricePuffin.png)

[Abrir el avatar · PNG · 1254 × 1254](../images/PricePuffin.png)　·　`docs\images\PricePuffin.png`

Abre `/mybots`. Usa `/setname` para el nombre, `/setabouttext` para la biografía y `/setdescription` para la introducción. Puedes usar estos textos.

**Biografía** · `/setabouttext`

> Alertas de precios de los productos que sigo.

**Introducción** · `/setdescription`

> Compruebo páginas y listas de precios públicas. Te aviso si el precio cambia o alcanza tu objetivo.

## Conectar con Windows

Ejecuta `Install.cmd` como administrador. Pulsa Intro para aceptar la zona horaria de Windows o indica otra. Pega el token con `Ctrl+V`. En tres minutos, abre el enlace mostrado y pulsa Iniciar en tu bot. También puedes enviarle por privado el comando `/start` completo con el código. Mantén en secreto el enlace y el código.

Espera a ver `PASS` y el saludo. PricePuffin vincula el chat privado y registra los comandos automáticamente. Elige español con `/language`. Si el código caduca, repite la instalación y usa el nuevo código.

**Telegram** · [@BotFather](https://t.me/BotFather)　·　[Telegram Docs](https://core.telegram.org/bots/features)

## Gestión del seguimiento

Archivar detiene las comprobaciones y conserva los precios. En **Ver archivo**, elige una página y un producto para consultar el precio inicial y los cambios sin reactivar el seguimiento. Para reanudarlo, pulsa **Restaurar página**.

En /settings puedes cambiar el idioma y la zona horaria aunque no haya páginas activas. Para configurar una página, selecciónala en /pages. Pulsa **Notificación de prueba** (/push), sal del chat y bloquea el teléfono. El bot enviará un mensaje en 15 segundos. Si no aparece, permite los avisos de Telegram en la pantalla de bloqueo y activa las notificaciones de este chat.

[**Gestión del seguimiento** · **Eliminar definitivamente** · **Vaciar archivo**](GUIDE-0.9.1.es.md#tracking)

[Cómo encontrar selectores CSS](GUIDE-0.9.1.es.md#css-help)

[Guía de usuario](GUIDE-0.9.1.es.md)　·　[← PricePuffin](../../docs/languages/README.es.md)
