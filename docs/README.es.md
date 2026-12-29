[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | **Español** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português](README.pt.md) | [Tiếng Việt](README.vi.md)

# Encantados (KTV)

Convierte los vídeos de YouTube y tus propias canciones en una sala de karaoke, en macOS, Windows y Linux. Es un proyecto propio para la enseñanza y un ejemplo de código abierto que combina vídeo web, audio en tiempo real y separación de voz con IA. Las canciones de YouTube se reproducen dentro de la aplicación; no se descarga nada.

## Funciones

- **Canciones**: busca dentro de la aplicación. Primero salen tus archivos, luego los vídeos oficiales y después el resto. También puedes pegar un enlace.
- **Peticiones desde el móvil**: escanea el código QR y escribe el PIN de cuatro cifras para buscar, añadir, ordenar y saltar canciones. Sin una Wi-Fi común, conecta el ordenador y los móviles al punto de acceso de un teléfono. Diez PIN erróneos bloquean el móvil 15 minutos; se puede desbloquear desde el ordenador. El móvil también envía saludos, lanza efectos, muestra el vídeo sincronizado y sirve de micrófono.
- **Voz eliminada con IA** en tiempo real: original, guía, karaoke o cualquier punto intermedio.
- **Letras** de LRCLIB, ajustadas automáticamente a la voz y coloreadas de izquierda a derecha; puedes pegar las tuyas o moverlas.
- **Duetos**: colores para hombre, mujer y ambos.
- **Afinación**: tu nota frente a la melodía original, con unos tres segundos de adelanto.
- **Sonido**: tono, velocidad, ecualizador, eco y reverberación; micrófono y auriculares a elegir.
- **Juegos**: adivina la canción (por idioma, época o cantante, cinco opciones y tres ayudas) y adivina la nota, con móviles y ordenador a la vez.
- **Ambiente**: efectos, sonidos, pantalla completa, imágenes de espera, aplausos, mensajes y colores.
- **Imagen**: calidad a elegir y mejora de vídeos de baja calidad.

## Instalación

1. Descarga desde la página Releases: dmg para macOS (`arm64` para Apple silicon, `x64` para Intel), `setup.exe` para Windows, `AppImage` o `deb` para Linux.
2. macOS bloquea la primera apertura: permítela en Ajustes del Sistema > Privacidad y seguridad > Abrir igualmente. En Windows, si aparece SmartScreen, elige Más información > Ejecutar de todas formas.
3. Permite el micrófono y la red local cuando se pida (necesaria para los móviles).
4. Usa auriculares para que el micrófono no recoja la música.

## Tu carpeta

`KTV` dentro de la carpeta de vídeos (`~/Movies/KTV` en macOS):

| | |
|---|---|
| `Songs` | tus canciones (MP3, MP4, M4A, WAV, FLAC…); un `.lrc` con el mismo nombre es la letra |
| `Ads` | imágenes o vídeos que se muestran mientras se prepara una canción |
| `marquee.txt` | mensajes, uno por línea |
| otras imágenes o vídeos | pantalla de espera |

## Límites

- Tras empezar o saltar hay una espera de 4,5 segundos.
- Pueden quedar coros y mucha reverberación.
- Depende del diseño de las páginas de YouTube, que puede cambiar.
- Las versiones instrumentales no tienen voz, así que no hay melodía previa, cuenta atrás ni ajuste automático de la letra.

Funcionamiento y desarrollo: [versión en inglés](../README.md#how-it-works).

## Aviso legal

Solo para estudio personal, enseñanza e investigación. La aplicación no está vinculada a YouTube, Google, KKBOX, LRCLIB ni a ninguna discográfica. Eres responsable de los derechos de autor, de las condiciones de los sitios que uses y de todas las consecuencias de un mal uso. Se ofrece tal cual, sin garantía. El texto completo está en la página de información de la aplicación.
