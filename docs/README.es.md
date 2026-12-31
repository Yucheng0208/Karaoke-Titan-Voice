[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | **Español** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | [Tiếng Việt](README.vi.md)

<p align="center"><img src="../src/ui/logo.png" width="180" alt="Encantados"></p>

# Encantados (KTV)

Convierte los vídeos de YouTube y tus propias canciones en una sala de karaoke, en macOS, Windows y Linux. Es un proyecto propio para la enseñanza y un ejemplo de código abierto que combina vídeo web, audio en tiempo real y separación de voz con IA. Las canciones de YouTube se reproducen dentro de la aplicación; no se descarga nada.

## Funciones

- **Canciones**: busca dentro de la aplicación. Primero salen tus archivos, luego los vídeos oficiales y después el resto. También puedes pegar un enlace.
- **Peticiones desde el móvil**: escanea el código QR y escribe el PIN de cuatro cifras para buscar, añadir, ordenar y saltar canciones. Sin una Wi-Fi común, conecta el ordenador y los móviles al punto de acceso de un teléfono. Diez PIN erróneos bloquean el móvil 15 minutos; se puede desbloquear desde el ordenador. El móvil también envía saludos, lanza efectos y sirve de micrófono.
- **Voz eliminada con IA** en tiempo real: original, guía, karaoke o cualquier punto intermedio.
- **Letras** de LRCLIB, ajustadas automáticamente a la voz y coloreadas de izquierda a derecha; elige idioma y versión, pega las tuyas (también sin tiempos), muévelas o apágalas con **Subtítulos**.
- **Duetos**: colores para hombre, mujer y ambos.
- **Afinación**: tu nota frente a la melodía original, con unos tres segundos de adelanto.
- **Sonido**: tono, velocidad, ecualizador, eco y reverberación; micrófono y auriculares a elegir.
- **Juegos**: adivina la canción (por idioma, época o cantante, cinco opciones y tres ayudas) y adivina la nota, con móviles y ordenador a la vez.
- **Ambiente**: efectos, sonidos, pantalla completa, imágenes de espera, aplausos, mensajes y colores.
- **Imagen**: calidad a elegir y mejora de vídeos de baja calidad.

## Instalación

1. Descarga desde la página [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest): dmg para macOS (`arm64` para Apple silicon, `x64` para Intel), `setup.exe` para Windows, `AppImage` o `deb` para Linux.
2. macOS bloquea la primera apertura: permítela en Ajustes del Sistema > Privacidad y seguridad > Abrir igualmente. En Windows, si aparece SmartScreen, elige Más información > Ejecutar de todas formas.
3. Permite el micrófono y la red local cuando se pida (necesaria para los móviles).
4. Usa auriculares para que el micrófono no recoja la música.

## Cómo se usa

1. **Elegir una canción.** Escribe un título, un artista o un enlace en la barra de arriba y pulsa **Buscar**. En un resultado, **Añadir** la pone al final de la cola y **Poner después** la deja para la siguiente. La primera empieza sola.
2. **Pedir desde el móvil.** Escanea el código QR de abajo a la derecha y escribe el PIN de cuatro cifras que aparece debajo. Si un móvil se bloquea, haz clic en el código QR del ordenador y pulsa **Desbloquear**. Si no, un clic lo muestra en grande unos segundos.
3. **Cantar.** Pulsa **Micrófono** y elige **Original**, **Guía** o **Karaoke**. Cambia **Tono** y **Velocidad** con − y +.
4. **Orden.** **Repetir** vuelve al principio y **Siguiente** pasa de canción. En **En cola**, arrastra el botón de cuadrícula para reordenar, o elimina canciones.
5. **Letra.** En **Letra**, ajústala con **Sincronía de la letra**, pega la tuya o toca las líneas para repartir el dúo. **Subtítulos** la muestra u oculta; si no es la correcta, cambia **Idioma de la letra** o **Versión de la letra**.
6. **Sonido.** En **Sonido**, elige micrófono y auriculares y ajusta volumen, eco y reverberación.
7. **Juegos.** Pulsa **Juegos**, elige **Adivina la canción** o **Adivina la nota** y luego **Empezar**. Los móviles entran con el mismo código QR; **Salir del juego** vuelve a las canciones.
8. **Ambiente.** **Ambiente** y **Aplausos** para animar, **Pantalla completa** para verlo en grande.
9. **Ajustes.** En **Ajustes** están el idioma, la calidad del vídeo, los mensajes y los colores. **Abrir carpeta** abre la carpeta para tus canciones e imágenes.

## Tu carpeta

`KTV` dentro de la carpeta de vídeos (`~/Movies/KTV` en macOS):

| | |
|---|---|
| `Songs` | tus canciones (MP3, MP4, M4A, WAV, FLAC…); un `.lrc` con el mismo nombre es la letra |
| `Ads` | imágenes o vídeos que se muestran mientras se prepara una canción |
| `marquee.txt` | mensajes, uno por línea |
| otras imágenes o vídeos | pantalla de espera |

## En el navegador, con Docker

1. Instala [Docker Desktop](https://www.docker.com/products/docker-desktop/) y ábrelo.
2. Descarga el proyecto:

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. Crea en esa carpeta un archivo de texto llamado `.env` con la IP de tu ordenador en la red local (macOS: Ajustes del Sistema > Wi-Fi > Detalles; Windows: `ipconfig`):

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. Crea la carpeta de canciones, compila e inicia. La primera vez tarda unos minutos:

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. Abre <http://localhost:8080> en Chrome o Edge y pulsa el botón de empezar. Las canciones, los anuncios y `marquee.txt` van en la carpeta `KTV`.

Detener:

```bash
docker compose down
```

Actualizar a la última versión:

```bash
git pull
```

```bash
docker compose up -d --build
```

Si algo falla, mira los mensajes:

```bash
docker compose logs
```

- Tus canciones: todo lo que ofrece la aplicación, incluida la eliminación de voz con IA.
- Canciones de YouTube: suenan en el reproductor insertado de YouTube, con cola, letras, móviles y juegos. El navegador no da acceso a su sonido, así que no hay eliminación de voz, cambio de tono ni línea de entonación; puede haber anuncios y algunos vídeos no permiten insertarse. La aplicación de escritorio no tiene estos límites.
- La pantalla de karaoke solo se abre en el propio ordenador. Para abrirla desde otros, quita `127.0.0.1:` en `compose.yaml`, define `KTV_PASSWORD` y entra en `https://<IP>:8081`; el navegador avisará una vez por el certificado propio.

## Límites

- Tras empezar o saltar hay una espera de 4,5 segundos.
- Pueden quedar coros y mucha reverberación.
- Depende del diseño de las páginas de YouTube, que puede cambiar.
- Las versiones instrumentales no tienen voz, así que no hay melodía previa, cuenta atrás ni ajuste automático de la letra.

Funcionamiento y desarrollo: [versión en inglés](../README.md#how-it-works).

## Aviso legal

Solo para estudio personal, enseñanza e investigación. La aplicación no está vinculada a YouTube, Google, KKBOX, LRCLIB ni a ninguna discográfica. Eres responsable de los derechos de autor, de las condiciones de los sitios que uses y de todas las consecuencias de un mal uso. Se ofrece tal cual, sin garantía. El texto completo está en la página de información de la aplicación.

## Licencia

[GNU General Public License v3](../LICENSE)
