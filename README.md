# Botella al Mar

Webapp de mensajes en botella. Escribís algo que no le decís a nadie, lo tirás a un mar digital compartido, y podés pescar botellas que tiraron otros — o botellas "históricas" con mensajes de ficción ambientados en distintas épocas.

> **Deploy en GitHub Pages / cualquier hosting estático**: todos los archivos van sueltos en la raíz, no hay subcarpetas — subís tal cual `index.html`, `style.css` y los `.js` juntos, y ya funciona. Lo único que falta para que el mar sea realmente compartido entre visitantes es pegar tu URL de Firebase en `storage.js` — ver la sección **Persistencia** más abajo, son 5 minutos.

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
Esta es la **v2.1**: mismo mar infinito de la v2.0, ahora con código separado en HTML/CSS/JS modular, y tres capas nuevas de vida real — mortalidad de botellas, clima/luna reales, y temporada de tormenta anual. El número de versión aparece como detalle discreto en la pantalla de bienvenida.

### Sistema de diseño
- **Paleta**: abismo casi negro (`#050b12`) → noche (`#0b1e2c`) → teal profundo (`#0f2f32`), con acentos en dorado luna (`#c9a15c`) y teal mar (`#3fa7a0`), más un glow bioluminiscente (`#8fd8cf`) reservado para la escena de sellado y las criaturas nocturnas del mar. El pergamino usa tonos papel envejecido (`#ece0c2` / `#dcc99f`). Nuevo: un violeta de tormenta (`#8a6ad8`) reservado para los estados de clima agitado.
- **Tipografía**: Cormorant Garamond para el cuerpo/UI general, Caveat para todo texto "manuscrito" (lo que se escribe y lo que se lee), JetBrains Mono para labels y botones — la misma terna de registros que ya usás en nmft.ar.
- **Movimiento**: la escena de sellado sigue concentrando todo el presupuesto de animación "grande" del proyecto. El mar tiene su propio sistema de oleaje continuo, ahora modulado en tiempo real por variables CSS (`--wave-amp`, `--wave-speed`) que suben con tormenta real o luna llena.
- **Sonido**: capa ambiente de olas (ruido rosa filtrado, con un LFO que le da esa respiración lenta), más efectos puntuales (corcho, salpicadura, pesca), y ahora una capa de viento que sube de volumen con el clima real. Botón de silencio fijo arriba a la derecha.

## Estructura del proyecto (HTML / CSS / JS separados, todo plano en la raíz)

La app dejó de ser un único archivo y pasó a varios, con responsabilidades separadas. Están todos **sueltos en la raíz** (sin subcarpetas `css/` ni `js/`) a propósito, para que subirlos a GitHub Pages sea así de directo — arrastrar el contenido de la carpeta al repo, sin preocuparse por estructura de carpetas:

```
botella-al-mar/          (repo)
├── index.html            # estructura y carga de módulos
├── style.css              # todo el sistema visual
├── data.js                 # contenido estático: botellas históricas, catálogo de decoración
├── mortality.js             # reglas de hundimiento y desaparición de botellas
├── weather.js                # clima real (Open-Meteo) + fase lunar (fórmula local) + ventana de solsticio
├── audio.js                   # toda la capa Tone.js (olas, corcho, salpicadura, pesca, viento)
├── storage.js                  # lectura/escritura del mar compartido (Firebase) + poda de botellas vencidas
├── seal.js                      # pantalla de escritura + escena de sellado
├── sea.js                        # mundo scrolleable infinito, oleaje, aplicación de clima/luna/temporada
└── main.js                        # arma todo: navegación, estrellas, sonido, modal de lectura
```

Los módulos JS usan `import`/`export` nativos (`<script type="module">` en `index.html`), sin bundler — los `import` entre archivos (`./data.js`, `./mortality.js`, etc.) son relativos entre sí, así que funcionan igual estando todos sueltos en la misma carpeta. Esto significa que **para probarla localmente hay que servirla por HTTP** (un `npx serve`, o Live Server de VS Code) — abrir `index.html` con doble clic desde el filesystem no va a cargar los módulos, porque los navegadores bloquean `import` sobre `file://` por seguridad. GitHub Pages y cualquier hosting normal (como nmft.ar) sirven por HTTP de entrada, así que ahí no hace falta nada especial.

### Por qué esta separación
- `data.js` es contenido puro (texto y SVG), separado de la lógica — así sumar una botella histórica nueva o un tipo de criatura no toca ningún archivo de comportamiento.
- `mortality.js` y `weather.js` son reglas de negocio sin DOM — se pueden testear o ajustar sin tocar `sea.js`.
- `sea.js` quedó como el módulo más grande porque es donde confluye todo (mundo scrolleable + oleaje + aplicación visual de clima/mortalidad), pero ya no carga con el peso de la escena de sellado ni del audio, que viven aparte.
- `main.js` es liviano a propósito: solo cablea (`wiring`) los módulos entre sí y maneja la navegación. Si en algún momento se suma una quinta pantalla, el patrón ya está.

## Las tres funcionalidades nuevas

### 1. Mortalidad de las botellas
Implementada en `js/mortality.js` y aplicada visualmente en `js/sea.js`.

- Cada botella de usuario tiene una edad (`ts` guardado al tirarla). Hasta los **4 días** está "fresca": cerca de la superficie, brillo completo.
- Entre el día 4 y el día 25 (`MORTALITY.vanishDays`) se va hundiendo de forma progresiva: `getDepthStage(ageDays)` devuelve un factor `t` de 0 a 1 que se traduce en más profundidad (`topOffsetPct`), menos opacidad, más blur — la botella literalmente se ve más lejos y más apagada cuanto más vieja.
- En el último tramo (`t > 0.72`) parpadea sutilmente (`.dying`, un `filter: brightness` oscilante) como aviso de que está por perderse.
- Al llegar a los 25 días, `storage.js` la poda directamente del storage compartido la próxima vez que alguien entra al mar — desaparece para siempre, no solo visualmente.
- Las botellas históricas son inmortales a propósito (son la memoria fija del mar, no deberían poder perderse).
- El contador de arriba (`sea-count`) avisa cuántas se hundieron para siempre desde la última visita, para que la pérdida se note y no pase desapercibida.

### 2. Clima y luna reales
Implementado en `js/weather.js`, aplicado en `js/sea.js`.

- **Clima**: pide la ubicación del usuario (`navigator.geolocation`, con fallback a Villa Ciudad Parque/Calamuchita si no la comparte) y consulta **Open-Meteo** (gratis, sin API key) para el código de clima actual y la velocidad del viento. Códigos de tormenta/lluvia fuerte (WMO 65, 67, 82, 95, 96, 99) o viento sobre 38 km/h activan el modo tormenta.
- **Luna**: no depende de ningún servicio — se calcula localmente con una fórmula astronómica estándar (ciclo sinódico de 29.53058867 días desde una luna nueva de referencia conocida), el mismo criterio que ya usás en Bitácora Serrana. Devuelve fase, iluminación y si es luna llena o nueva.
- **Efectos reales, no decorativos**: con tormenta, sube `--wave-amp` y `--wave-speed` (el mar se agita de verdad, más rápido y más alto), aparece una capa de lluvia (`#rain-layer`, gotas CSS generadas por JS) y sube el volumen de una capa de viento en Tone.js. Con luna llena, sube igual la amplitud de ola (marea más fuerte) y el glow de la luna en el cielo se intensifica según su iluminación real.
- Un texto discreto en la barra superior del mar (`sea-conditions`) resume las condiciones actuales en palabras ("temporal en la costa · luna llena · marea alta").

### 3. Temporada de tormenta anual (ritual de solsticio)
También en `js/weather.js` (`isStormSeasonWindow`) y aplicado en `js/sea.js`.

- Una ventana de ±3 días alrededor de cada solsticio (21 de junio y 21 de diciembre) activa el "modo temporada": el cielo se oscurece más, la lluvia es más intensa, el oleaje sube todavía más que en una tormenta común, y aparece un banner arriba de todo avisando que el mar se está revolviendo.
- Durante esa ventana, la poda de mortalidad se vuelve más agresiva a propósito (`MORTALITY.ritualVanishDays`, 10 días en vez de 25): es el mar soltando lo más viejo de una vez al año, un ritual real y no solo un límite técnico silencioso.
- Para poder probar esto sin esperar al solsticio o a que llueva de verdad, hay overrides de debug: definir antes de cargar la app
  ```html
  <script>window.BOTELLA_DEBUG = { forceStorm:true, forceFullMoon:true, forceStormSeason:true };</script>
  ```
  fuerza cualquiera de las tres condiciones de forma independiente, sin tocar el código de `weather.js`.

---

## Desarrollo técnico

La carpeta `botella-al-mar/` (ver estructura completa más arriba) sigue sin build tools ni bundler — `import`/`export` nativos de ES modules — pero ya no es un único archivo. Dependencias externas: Google Fonts y Tone.js, ambas por CDN, más Open-Meteo consumida directamente desde el navegador del usuario (sin key, sin backend propio).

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

### Persistencia — mar compartido (Firebase, sin backend propio)
GitHub Pages es hosting 100% estático: no corre PHP ni ningún servidor propio. Por eso `storage.js` usa **Firebase Realtime Database**, que se consume directo con `fetch()` a su API REST — sin SDK, sin instalar nada, gratis sin tarjeta.

`storage.js` prueba tres backends en este orden, y usa el primero disponible:
1. **Firebase** (si está configurada la URL) — compartido de verdad, para producción.
2. **`window.storage`** — solo existe dentro del entorno de artifacts de Claude, es lo que se usó mientras se probaba acá.
3. **`localStorage`** — fallback final: cada botella queda guardada solo en tu propio navegador, no se comparte con otros visitantes. Es lo que está activo *ahora mismo* en GitHub Pages, hasta que actives Firebase.

**Cómo activar el mar compartido de verdad (5 minutos, sin tarjeta):**
1. Andá a [console.firebase.google.com](https://console.firebase.google.com) → "Agregar proyecto" (el nombre no importa).
2. En el menú lateral: **Build → Realtime Database → "Crear base de datos"**. Elegí la ubicación más cercana y arrancá en **"modo de prueba"** (acceso público, sin login — es lo mismo que ya venías aceptando con `shared:true`).
3. Copiá la URL que aparece arriba de los datos, algo como `https://tu-proyecto-default-rtdb.firebaseio.com`.
4. Abrí `storage.js`, buscá la línea `const FIREBASE_DB_URL = '';` cerca del principio, y pegala ahí adentro de las comillas.
5. Subís ese archivo actualizado a GitHub y listo — el mar pasa a ser compartido entre todos los que entren.

Igual que con `window.storage`, esto significa que los mensajes son visibles para cualquiera que abra la app, sin moderación — lo mismo que ya sabías del diseño original, solo que ahora corre en infraestructura real.

- Cada botella se guarda como un registro con `text` y `ts` (fecha). Firebase le asigna una key propia al crearla (`push key`), que es la que se usa después para borrarla puntualmente cuando muere.
- Al pedir la colección, `getAliveUserBottles()` poda (y borra de Firebase) las que ya superaron el umbral de mortalidad — la desaparición es real, no solo visual.
- Las botellas históricas viven hardcodeadas en `data.js` (14 entradas), no en ningún backend — son contenido fijo de la app, no datos de usuario, y son inmortales.

### Qué falta / próximos pasos posibles
- Mientras no configures `FIREBASE_DB_URL`, el mar de GitHub Pages es local a cada navegador (no compartido) — apenas la pegues, pasa a ser compartido de verdad sin tocar nada más del código.
- El modo de prueba de Firebase (paso 2 de la activación) deja la base 100% pública y sin reglas — andá bien si es lo que buscás para este proyecto, pero si en algún momento querés algo de límite (por ejemplo, que no se pueda borrar desde afuera), Firebase permite reglas simples de solo-lectura/escritura sin necesitar login.
- Si el mar crece mucho (cientos o miles de botellas), en algún momento va a convenir paginar la carga en vez de traer la colección entera de una — hoy no hay ese límite superior resuelto.
- Moderación básica de contenido, dado que es un mar compartido y de acceso público.
- Scroll vertical o zonas distintas del mar (superficie / profundidad) si en algún momento se quiere ampliar la exploración más allá de lo horizontal.
- El pedido de geolocalización para el clima hoy es silencioso (si el usuario lo rechaza, cae al fallback de Calamuchita sin avisar) — podría valer un mensaje breve explicando por qué la app la pide.
- Clima y luna se calculan una sola vez por sesión al entrar al mar; si alguien se queda mucho tiempo scrolleando, podría refrescarse cada tantos minutos para que un temporal real "pase" en vivo dentro de la app.
