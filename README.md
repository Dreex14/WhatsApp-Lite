<p align="center">
  <img src="docs/icono.png" width="112" alt="Icono de WhatsApp Lite">
</p>

# WhatsApp Lite

Versión minimalista de WhatsApp Web para Windows, basada en [whatRust](https://github.com/karem505/whatRust) v0.7.1 (Rust + Tauri + WebView2). Hecho por **Dreex**.

![WhatsApp Lite](docs/captura.png)

## Qué añade respecto a whatRust

WhatsApp Lite **no cambia** la conexión, la autenticación, WebView2, la gestión de sesiones, el cifrado ni la comunicación con los servidores de WhatsApp: todo eso es el código original de whatRust. Solo añade una capa visual, separada en `src/src-tauri/resources/lite/` (`lite.css` y `lite.js`), y un nuevo icono.

- Modo oscuro en negro y gris oscuro con detalles verdes.
- Barra lateral reducida a Chats, Llamadas, Canales y Perfil/Ajustes.
- Se ocultan: Estados, Comunidades, Meta AI (botón, acceso de la pantalla de inicio y chat), Muse, Contenido multimedia, tarjetas promocionales y canales recomendados fuera del buscador.
- Se mantienen: chats y grupos, canales (buscar y seguir), llamadas, envío de archivos, notificaciones, archivados, destacados y los ajustes de cuenta, seguridad y privacidad.
- El selector de cuentas está oculto (se usa una sola cuenta); el código de cuentas sigue intacto.
- Icono propio.
- Botón de **Configuración** en la barra lateral, encima de la foto de la cuenta, y sin barra superior.
- Al cerrar con la X sigue en segundo plano. El icono de la bandeja es opcional (Ajustes → *Mostrar icono en la bandeja del sistema*, desactivado por defecto); desde Ajustes también puedes **Salir de la app**. Para volver a abrirla, usa el menú Inicio.
- Las actualizaciones automáticas vienen desactivadas, porque apuntan a las versiones de whatRust y no a las de WhatsApp Lite.

**Volver a la interfaz original:** Ajustes → *Interface WhatsApp Lite* (desactivar) y reiniciar.

## Privacidad

Sin telemetría ni servidores intermediarios. La aplicación solo carga `web.whatsapp.com`. La capa Lite no lee ni envía el contenido de los mensajes: solo marca y oculta elementos de la interfaz.

WhatsApp Lite no es un producto oficial de WhatsApp ni de Meta.

## Descargar

El instalador está en la sección *Releases*. No está firmado, así que Windows SmartScreen puede avisar: pulsa *Más información* y *Ejecutar de todas formas*. Comprueba el SHA-256 de las notas de la release.

## Compilar

Requisitos: Rust, Node.js y `cargo install tauri-cli`.

```powershell
cd src
cargo tauri build --bundles nsis
```

El instalador queda en `src/src-tauri/target/release/bundle/nsis/`.

## Licencia y créditos

- Código original de whatRust: MIT, Copyright (c) 2026 Karem. Ver `src/LICENSE`.
- Modificaciones de WhatsApp Lite: MIT, Copyright (c) 2026 Dreex.
- Dependencias principales: [Tauri](https://tauri.app) (MIT/Apache-2.0), [serde](https://serde.rs) y [tokio](https://tokio.rs) (MIT/Apache-2.0), [argon2](https://github.com/RustCrypto/password-hashes) y [sha2](https://github.com/RustCrypto/hashes) (MIT/Apache-2.0), [ureq](https://github.com/algesten/ureq) (MIT/Apache-2.0), [chrono](https://github.com/chronotope/chrono) (MIT/Apache-2.0), [windows-rs](https://github.com/microsoft/windows-rs) (MIT/Apache-2.0), iconos de interfaz de [Lucide](https://lucide.dev) (ISC). Lista completa en `src/src-tauri/Cargo.lock`.
- El SVG del icono de WhatsApp Lite es original.
