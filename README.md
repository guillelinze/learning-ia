# Learning IA

![Portada de Learning IA](portada.jpg)

Una red neuronal pequeña y real que aprende español delante de ti y charla un poco. Funciona en tu dispositivo, sin servidores ni internet.

- Escribe textos de varias frases (unas 60 o 70 palabras) si le dices «háblame de», «explícame» o «cuéntame algo sobre» un tema que conoce.
- La versión ya entrenada tiene 2,8 millones de parámetros, 3.072 neuronas y más de 7.700 palabras. La que aprende desde cero en tu dispositivo empieza con 1,2 millones y 1.536 neuronas, ampliables hasta 8.192.
- Aprende de miles de ejemplos: conversación, países, inglés, animales, historia, informática y cuentas.
- Muestra dos porcentajes: cuánto está entrenada (rondas de práctica hechas) y cuánto ha aprendido (preguntas suyas que ya contesta bien).
- Puedes ampliarla con tus archivos de texto sin que olvide lo anterior.

Solo contesta a cosas parecidas a las que ha leído, y se equivoca. No recuerda los mensajes anteriores.

## Qué se puede ver y probar

- **Mi red:** partículas y cables que se encienden con las activaciones y la atención reales de la red, en las escenas Palabras, Atención, Red, Aprender y un mapa de las palabras.
- **Conducir:** coches que aprenden a dar la vuelta a un circuito sin ejemplos. Los que llegan más lejos se duplican con pequeños cambios al azar. Hay varios circuitos y coches, lluvia, noche y carreras. También hay un modo para aparcar.
- **Criaturas:** aprenden a moverse por el mismo método.
- **Números:** una red pequeña aprende a leer cifras escritas a mano y prueba con las que dibujas tú.
- **Más:** monitor del móvil, historial y récords, capturas, sonido de las neuronas y una guía.

## Modo avanzado (solo en la app de Android)

Además de la red propia, la app puede ejecutar un modelo de lenguaje abierto dentro del móvil, con [llama.cpp](https://github.com/ggml-org/llama.cpp) y sin internet. Ese modelo no lo entrena esta app: se descarga una vez con el navegador y se carga desde el botón «Avanzado».

- Recomendado: [Qwen3.5 2B](https://huggingface.co/bartowski/Qwen_Qwen3.5-2B-GGUF), archivo Q4_K_M, 1,4 GB. Conviene tener 6 GB de RAM o más. Si el modelo no cabe en la memoria libre, la app avisa antes de abrirlo.
- Ligero: [Qwen3.5 0.8B](https://huggingface.co/bartowski/Qwen_Qwen3.5-0.8B-GGUF), archivo Q4_K_M, 0,6 GB.
- Los dos son de Alibaba, con licencia Apache 2.0. Puede servir cualquier otro archivo `.gguf` de chat compatible.

La app no tiene permiso de internet y ella no envía las conversaciones a ningún sitio. Para hablar por voz usa el reconocimiento de voz del propio móvil, que según el teléfono puede necesitar conexión. Necesita un procesador ARM de 64 bits.

### Qwen por dentro

Mientras el modelo contesta, la app dibuja lo que pasa dentro con sus datos reales, leídos del cálculo en cada palabra: la activación de las neuronas de cada capa (en 64 grupos por capa, con la más fuerte de cada grupo), la atención entre las últimas ocho palabras y la probabilidad de las palabras candidatas. Hay cuatro vistas: Red, Atención, Palabras y Escribir. En Qwen 3.5 la atención sale de las capas que usan atención completa, que son una de cada cuatro. Pausar el dibujo hace que el modelo escriba algo más rápido.

## Entrenar en segundo plano (solo en la app de Android)

La red puede seguir entrenando mientras usas otras apps o con la pantalla apagada. Trabaja un rato y descansa el resto, para usar como mucho el 10, el 20 o el 50 % de un núcleo del procesador. Android muestra una notificación fija con el progreso y un botón para parar. Se detiene sola con menos del 15 % de batería sin cargar, o si el móvil se calienta. Si cierras la app desde la lista de recientes, el entrenamiento se para y se conserva lo último guardado.

## Usarla

- **En el navegador:** activa GitHub Pages en este repositorio (Settings, Pages, rama principal, carpeta `/docs`) y abre el enlace que te da.
- **En Android:** [descarga `LearningIA.apk`](https://github.com/guillelinze/learning-ia/raw/main/LearningIA.apk) (versión 4.0, 13 MB) y ábrelo. Necesita Android 8 o superior.
- **En Python:** descarga una copia del modelo desde la página, ponla junto a `red/usar_modelo.py` y ejecuta `python usar_modelo.py`.

## Ampliarla

En el apartado Ampliar, añade archivos `.txt` y elige cuántas neuronas quieres. Cada línea puede ser una pregunta y su respuesta (`¿Qué es la entropía? = Mide el desorden.`) o una frase. Las respuestas pueden tener hasta unas 85 palabras. Hay un ejemplo corto en `red/ejemplo_ampliar.txt` y uno muy grande, el que usa la versión ya entrenada, en `red/LearningIA_ampliacion.txt`.

## Carpetas

- `docs/`: la página lista para publicar.
- `red/`: el código. `corpus.js`, `charla.js` y `saber.js` tienen lo que aprende; `model.js` y `motor.c`, la red; `entrena.c`, el entrenamiento largo en un ordenador.
- `motor/`: el programa que ejecuta el modelo del modo avanzado y cómo compilarlo.
- `android/`: la app. `construir.sh` genera el APK con herramientas de Ubuntu.

La clave de firma (`clave.jks`) no está aquí a propósito. Para publicar actualizaciones de la app, ponla en `android/`, guarda su contraseña en la variable `CLAVE_PASS` y ejecuta `construir.sh`.

Las fuentes JetBrains Mono y Martian Mono se incluyen con su licencia (`android/LICENCIAS_fuentes.txt`). llama.cpp tiene licencia MIT (`android/LICENCIAS_llama.txt`). Las cifras escritas a mano salen de MNIST, de Yann LeCun, Corinna Cortes y Christopher Burges.
