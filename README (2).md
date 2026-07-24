# Botella al Mar

Webapp de mensajes en botella. Escribís algo que no le decís a nadie, lo tirás a un mar digital compartido, y podés pescar botellas que tiraron otros — o botellas "históricas" con mensajes de ficción ambientados en distintas épocas.

---

## Concepto

La idea central es recrear el ritual completo de tirar una botella al mar, no solo el resultado. Por eso la app está pensada como una secuencia de momentos, no como un formulario:

1. **Bienvenida** — una noche en altamar, dos caminos: escribir o pescar.
2. **Escribir** — un pergamino en blanco, sin UI de más alrededor. El foco es la letra manuscrita.
3. **Sellar (escena principal)** — pantalla completa, dedicada, sin distracciones: el pergamino con tu mensaje real se enrolla desde los dos bordes hacia el centro, se convierte en botella, aparece el corcho con un "pop" sonoro y un pulso de luz, y quedan burbujas subiendo. Es el momento que sostiene la identidad visual de todo el proyecto.
4. **Tirar** — dentro de esa misma escena, la botella espera. Se tira tocando el mar o sacudiendo el teléfono (gesto real, no solo un botón), con un sonido de salpicadura, y la cámara narrativa la deja irse mar adentro.
5. **Explorar y pescar** — el mar es un mundo horizontal infinito: se recorre deslizando el dedo sin encontrar nunca un borde, y en un solo recorrido completo aparecen **todas** las botellas que existen (no una muestra al azar) — propias, de otros usuarios y "históricas" (vidrio más oscuro). Cada vez que entrás al mar, el orden se reparte de nuevo. Las botellas flotan de verdad: reaccionan al mismo movimiento de olas que mueve la línea de agua, y las criaturas y plantas quedan por debajo del horizonte, en la zona submarina.

Las botellas históricas son textos originales que escribí yo con estética de diario de a bordo / carta de guerra / bitácora de explorador — no son citas reales de la historia o la literatura, para no reproducir texto de terceros. Cumplen la misma función narrativa (dar la sensación de un mar con siglos de mensajes) sin tocar derechos de autor.

### Versión
Esta es la **v2.0**: mar infinito y sin límite de mensajes, con línea de horizonte, oleaje real, capa submarina y escena de sellado como pieza central. El número de versión aparece como detalle discreto en la pantalla de bienvenida.

### Sistema de diseño
- **Paleta**: abismo casi negro (`#050b12`) → noche (`#0b1e2c`) → teal profundo (`#0f2f32`), con acentos en dorado luna (`#c9a15c`) y teal mar (`#3fa7a0`), más un glow bioluminiscente (`#8fd8cf`) reservado para la escena de sellado y las criaturas nocturnas del mar. El pergamino usa tonos papel envejecido (`#ece0c2` / `#dcc99f`).
- **Tipografía**: Cormorant Garamond para el cuerpo/UI general, Caveat para todo texto "manuscrito" (lo que se escribe y lo que se lee), JetBrains Mono para labels y botones — la misma terna de registros que ya usás en nmft.ar.
- **Movimiento**: la escena de sellado concentra todo el presupuesto de animación "grande" del proyecto (rollo del pergamino, formación de la botella, glow, burbujas, arco de tirada). El mar tiene su propio sistema de movimiento continuo (oleaje real, ver más abajo) que reemplaza el bobbing aleatorio de la v1.
- **Sonido**: capa ambiente de olas (ruido rosa filtrado, con un LFO que le da esa respiración lenta) que arranca con el primer toque en pantalla, más efectos puntuales: corcho al sellar, salpicadura al tirar, y un pequeño "brillo" sonoro al pescar una botella. Hay un botón de silencio fijo arriba a la derecha.

---

## Desarrollo técnico

Un solo archivo HTML (`botella-al-mar.html`), sin build tools ni dependencias externas más que Google Fonts y Tone.js vía CDN — mismo criterio que usás en el resto de tus proyectos (single-file, CDN-only, deploy directo).

### Estructura
- **`#sky`**: fondo fijo con estrellas, estrella fugaz ocasional, luna, y tres capas de olas en SVG inline animadas con `translateX` en loop infinito a distinta velocidad cada una, para dar sensación de profundidad sin canvas ni WebGL.
- **Cuatro pantallas** (`welcome`, `write`, `seal`, `sea`), superpuestas en el mismo `#app`, controladas por una clase `.active`. La navegación es un objeto `screens` + función `goTo(name)`.

### La escena de sellado (pieza central del proyecto)
Vive en su propia pantalla (`#screen-seal`), separada de la de escritura, y usa el texto real que escribió el usuario:

1. **Rollo**: dos elementos `.seal-curl` (izquierda y derecha) crecen desde los bordes hacia el centro con `@keyframes curlGrow`, simulando el papel enrollándose sobre sí mismo, mientras el pergamino completo se comprime con `parchmentShrink` (escala + leve rotación) y se desvanece.
2. **Formación de la botella**: al terminar el rollo (`setTimeout` sincronizado con la duración de la animación CSS), aparece el SVG de la botella con un `cubic-bezier` tipo resorte (`bottleForm`), se dispara el sonido de corcho (`playCork`), un pulso de glow radial (`seal-glow.pulse`) y una tanda de burbujas generadas por JS (`spawnBubbles`) que suben y se desvanecen.
3. **Tirada**: tap sobre el escenario o sacudida del teléfono (`devicemotion`, con el pedido de permiso de iOS manejado automáticamente) dispara `throwArc`, un arco con rotación y escalado decreciente, más sonido de salpicadura. Al terminar, guarda el mensaje y navega a la pantalla del mar.

Esta escena concentra casi todo el presupuesto de animación de la app a propósito: es el único momento "grande", todo lo demás alrededor es deliberadamente más quieto.

### Mar explorable e infinito
- **`#sea-scroll`** es un contenedor con `overflow-x:auto` y scroll táctil nativo. Adentro, **`#sea-world`** contiene tres copias idénticas de un mismo "pase" completo por el mar (`singleWidth` cada una, calculado según la cantidad total de botellas), una al lado de la otra.
- **Loop infinito por wraparound**: se arranca con `scrollLeft = singleWidth` (en la copia del medio). Un listener de scroll detecta cuando el usuario se acerca al borde de una copia y salta instantáneamente `singleWidth` hacia adelante o hacia atrás (`scrollLeft += / -= singleWidth`) sin que se note, porque las tres copias son idénticas. El resultado: se puede scrollear para siempre en cualquier dirección y nunca se llega a un final.
- **Sin límite de botellas**: ya no hay un cap ni una selección al azar de una muestra — cada "pase" (`singleWidth`) contiene absolutamente todas las botellas que existen (las tuyas, las de otros usuarios, y las 14 históricas). El storage tampoco recorta el historial: `bottles-collection` crece indefinidamente en vez de recortarse a las últimas 150.
- **Reshuffle en cada entrada**: `loadSea()` vuelve a pedir todas las botellas y las reordena con un Fisher-Yates (`shuffle()`) cada vez que se entra a la pantalla del mar, así el recorrido nunca es igual dos veces.
- **Horizonte y oleaje real**: una línea de agua (`.sea-waterline`, un SVG ondulado que se repite y se desliza) atraviesa todo el ancho del mundo a una altura fija, separando visualmente el cielo despejado de la zona submarina. Un degradé (`.sea-underwater-tint`) oscurece progresivamente hacia abajo, dando sensación de profundidad.
- **Las botellas flotan de verdad**: en vez de una animación CSS aleatoria por botella (como en la v1), ahora un loop de `requestAnimationFrame` (`startWaveLoop`) calcula, para cada botella visible, un desplazamiento vertical y una leve inclinación con una función seno/coseno compartida (`Math.sin(x/210 + t)`), usando la posición horizontal de cada botella como fase — así todas se mueven como parte de la misma ola, no de forma independiente. Por rendimiento, solo se anima a las botellas que el `IntersectionObserver` ya marcó como reveladas.
- **Escenografía por debajo del nivel del mar**: medusas, algas, cardúmenes, maderos, estrellas de mar y columnas de burbujas se ubican todas debajo de la línea de agua, con opacidad y blur crecientes según la profundidad simulada, para dar sentido de que están sumergidas. Las gaviotas y las islas lejanas quedan por encima o justo en el horizonte, como corresponde.
- **Contador real**: la barra superior muestra la cantidad total de mensajes que hay en el agua en ese momento (`sea-count`), calculada sobre el set completo, no sobre una muestra.

### Sonido (Tone.js)
Cargado por CDN (`cdnjs.cloudflare.com/.../Tone.js`), inicializado recién en el primer toque de pantalla (`Tone.start()`), porque los navegadores exigen un gesto del usuario para habilitar audio:

- **Ambiente de olas**: `Tone.Noise('pink')` → `Tone.Gain` (bajo, 0.05) → `Tone.Filter` lowpass, modulado por un `Tone.LFO` lento (0.08 Hz) para que el filtro "respire" como el mar, en loop continuo.
- **Corcho al sellar**: `Tone.Synth` con un barrido de frecuencia descendente muy corto (1400 Hz → 280 Hz en 140 ms), que da la sensación de "pop".
- **Salpicadura al tirar**: `Tone.NoiseSynth` con ruido blanco y envolvente corta, pasado por un filtro bandpass.
- **Al pescar una botella**: dos notas cortas de `Tone.Synth` (triangle) en sucesión, como un pequeño brillo.
- Botón de silencio fijo (arriba a la derecha) que controla `Tone.Destination.mute` y el ícono.

### Persistencia — mar compartido
Usa la API de storage de artifacts (`window.storage`), **no** `localStorage` (no soportado en este entorno):

- Todas las botellas de usuarios se guardan bajo una sola clave compartida, `bottles-collection`, como un array JSON: `{ id, text, ts }[]`. Se lee, se hace `push`, y se vuelve a guardar entero — sin recorte de historial, crece de forma indefinida.
- `shared: true` en todas las llamadas, porque el mar tiene que ser el mismo para cualquiera que abra la app. Esto significa que los mensajes son visibles para todos los usuarios de la app, no solo para quien los escribió — vale la pena que lo tengas presente si en algún momento sumás moderación o algo tipo reporte de contenido.
- Las botellas históricas viven hardcodeadas en un array de JS (`historicalBottles`, 14 entradas), no en storage — son contenido fijo de la app, no datos de usuario.
- Al entrar al mar se trae la colección completa, se mezcla con las históricas y se reordena entera — no hay muestreo parcial.

### Qué falta / próximos pasos posibles
- Si el mar crece mucho (cientos o miles de botellas), en algún momento va a convenir paginar la carga desde storage en vez de traer la colección entera de una — hoy no hay ese límite superior resuelto.
- Expiración o "hundimiento" visual de botellas muy viejas, más como curaduría que como límite técnico.
- Moderación básica de contenido, dado que es un mar compartido y de acceso público.
- Scroll vertical o zonas distintas del mar (superficie / profundidad) si en algún momento se quiere ampliar la exploración más allá de lo horizontal.
