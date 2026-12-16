# Board Engine — V0.4.0
## Reglas permanentes
- HTTP y HTTPS; no depender de crypto.randomUUID ni APIs de contexto seguro.
- /play/?room=UUID es la única pantalla de juego; /play/ lista salas.
- Jugador humano siempre índice 0; tres CPU aleatorias sin repetir personaje.
- Catálogo editable sprites/personajes.json, IDs estables.
- Guardar estado y acciones juntos tras cada dado, dirección, paso y fin de turno.
- Separar estado lógico de animaciones; reanudar desde último paso confirmado.
## Pendientes
- ASP.NET Core GameMemoryContext singleton, salas por UUID, bloqueo por sala, revisión de estado, comandos idempotentes y autorización real.
- Sustituir GameApi local por HTTP polling y después SignalR; servidor decide dados, CPU y rutas.
- Base de datos solo usuarios y perfiles; salas y acciones en RAM, expiración y límites.
- Editor de mapas, eventos, combate, cartas, IA estratégica.
- Persistir recursos personalizados de debug, coordinar pestañas simultáneas, migrar salas antiguas, pruebas de navegador.
## Límites actuales
localStorage por origen, sin sincronización entre dispositivos. No abrir la misma sala en dos pestañas. Recursos gráficos importados temporalmente no persisten. Login simulado, no seguridad real. Historial limitado por cuota del navegador.

## V0.5.0
- Rutas start/menu y módulos independientes con Back y background.webp.
- Catálogos characters/characters.json y maps/maps.json; carpetas por ID, variantes numéricas.
- Música local en loop; Candy pendiente de archivo. Autoplay sujeto al navegador.
- HTTP/HTTPS; persistencia local v5 separada de salas v4.
- Pendiente: servidor autoritativo GameMemoryContext, migración de salas, editor, módulos reales, pruebas navegador.

## V0.5.1
- Navbar únicamente en raíz. Start sin Back; Menu vuelve a Start.
- Menú de pantalla completa con opciones a la derecha y barra inferior.
- Recursos compartidos en assets/; fondos de página junto a su index.
- Audio con rutas corregidas, loop, botón de activación y errores visibles; autoplay depende del navegador.
- Compatibilidad HTTP/HTTPS; conservar GameApi y futura autoridad del servidor.

## V0.5.2
- Root sin Back ni música.
- Cada HTML referencia su propio ./background.webp directamente; el fondo del mapa sigue siendo independiente.
- Una pista fija por página, loop, MP3 compatible; OGG originales conservados. Sin reproducción aleatoria. Login y start usan Candy.
- HTTP/HTTPS: autoplay puede requerir interacción; verificar MIME audio/mpeg y reproducción en navegador real.
- No modificar estado de salas ni arquitectura del futuro GameMemoryContext.

## V0.6.0 — Game mode / Team / Character selection
- Flujo menu → gamemode → team → newgame?room=UUID → play?room=UUID.
- Sala persistida al confirmar Team; selección por jugador registrada, CPU escalonada 500 ms; recuperación de selección parcial.
- Mapas declaran modes, minPlayers y maxPlayers; cross es smash-pvp. Motor admite 2–4 jugadores.
- Solo local con CPU implementado; PVE, Roll-and-Move, multiplayer humano y lobby online pendientes. No confundir selección de modo con reglas de combate implementadas.
- GameApi es frontera provisional para futuro GameMemoryContext autoritativo, validación y concurrencia del servidor. MIDI pendiente; MP3 por página en loop. Fondos locales por página, recursos compartidos en assets. HTTP y HTTPS.

## V0.7.2
- Null-safe room recovery during character selection; preserve existing storage keys and UUIDs.
- /mygames/ lists rooms; /play/ without UUID redirects there. Invalid room shows blocking recovery screen.
- Return from character selection goes to /gamemode/.

## V0.7.2
- Initiative persisted before play; tied groups reroll independently. Existing active rooms retain original slot order.
- HUD ordered by initiative; round counter, cyan active player, portrait, cards, skill and settings. Debug closed by default; no sprite/map import.
- Prototype hand: four placeholder cards, one use per turn; no effects yet. Actual card cap, skills, economy and winning rules pending. MIDI pending.
- Server migration: initiative, turn order, card use and round must be authoritative in GameMemoryContext; localStorage is only a prototype.

## V0.7.2 — Camera 2.5D
- Six orthographic camera presets, independent of game state. North/south/east/west and diagonal use rotated, vertically compressed ground plane; sprites remain upright and are depth sorted in projected space.
- Orientation triangles outside map bounds; green north, purple west, blue south, red east. Camera preference local only.
- Branch arrows projected to camera orientation. Pan/zoom preserved; switching views recenters.
- Future: smooth transitions, follow active player, true perspective projection and occlusion by scenery.

## V0.7.2 — Platforms
- Shared assets/platforms/platforms.json; Platform_CODE.webp.
- Map nodes declare platform; SVG data-platform mirrors it. Existing saves hydrate platform by node ID.
- Visual only; platform effects pending. Original topology unchanged.

## 0.8.0 — Roll & Move
- Pirate: 130 pivotes, 21 eventos declarativos, 2–4 jugadores.
- RaceRules separa reglas de DOM y almacenamiento; migrar a C# como servicio de dominio.
- Supuestos: 100 monedas totales, pagos limitados al saldo, reparto por orden de slot, sin encadenar eventos por traslado especial.
- Pendiente: servidor autoritativo, comandos idempotentes, control de concurrencia por sala, RNG del servidor, historial incremental y snapshots versionados, pruebas de navegador.

## V0.8.1
- Route preview uses layered graph states (node, previous node, remaining steps), cached by movement state. No room state changes from rendering.
- Canvas direction arrows share projected node coordinates with sprites; existing buttons remain accessible fallback.
- Raised-looking tracks and platforms; diagonal cardinal camera presets. True perspective, environmental decorations and camera follow remain future work.
