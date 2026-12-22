# Learning IA

Una red neuronal pequeña y real que aprende español delante de ti y charla un poco. Funciona en tu dispositivo, sin servidores ni internet.

- 1,2 millones de parámetros y 1.536 neuronas ocultas, ampliables hasta 8.192.
- Aprende de más de 8.000 ejemplos: conversación, países, inglés, animales, historia, informática y cuentas.
- Muestra dos porcentajes: cuánto está entrenada (rondas de práctica hechas) y cuánto ha aprendido (preguntas suyas que ya contesta bien).
- Puedes ampliarla con tus archivos de texto sin que olvide lo anterior.

Solo contesta a cosas parecidas a las que ha leído, y se equivoca. No recuerda los mensajes anteriores.

## Usarla

- **En el navegador:** activa GitHub Pages en este repositorio (Settings, Pages, rama principal, carpeta `/docs`) y abre el enlace que te da.
- **En Android:** instala `LearningIA.apk` desde la sección Releases. Necesita Android 8 o superior.
- **En Python:** descarga una copia del modelo desde la página, ponla junto a `red/usar_modelo.py` y ejecuta `python usar_modelo.py`.

## Ampliarla

En el apartado Ampliar, añade archivos `.txt` y elige cuántas neuronas quieres. Cada línea puede ser una pregunta y su respuesta (`¿Qué es la entropía? = Mide el desorden.`) o una frase. Hay un ejemplo en `red/ejemplo_ampliar.txt`.

## Carpetas

- `docs/`: la página lista para publicar.
- `red/`: el código. `corpus.js`, `charla.js` y `saber.js` tienen lo que aprende; `model.js` y `motor.c`, la red; `entrena.c`, el entrenamiento largo en un ordenador.
- `android/`: la app. `construir.sh` genera el APK con herramientas de Ubuntu.

La clave de firma (`clave.jks`) no está aquí a propósito. Para publicar actualizaciones de la app, ponla en `android/` antes de ejecutar `construir.sh`.

Las fuentes JetBrains Mono y Martian Mono se incluyen con su licencia (`android/LICENCIAS_fuentes.txt`).
