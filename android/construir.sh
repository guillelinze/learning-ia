#!/bin/sh
# Necesita: aapt, apksigner, zipalign, dalvik-exchange, android-sdk-platform-23 y un JDK (paquetes de Ubuntu/Debian).
set -e
: "${CLAVE_PASS:?Pon en CLAVE_PASS la contraseña de tu clave de firma}"; export CLAVE_PASS
cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf obra && mkdir -p obra/gen obra/clases obra/hueco/android/webkit
# clase de Android 8 que el SDK 23 no trae: solo para compilar, no se empaqueta
echo 'package android.webkit; public abstract class RenderProcessGoneDetail {}' > obra/hueco/android/webkit/RenderProcessGoneDetail.java
aapt package -f -m -0 arsc -J obra/gen -M AndroidManifest.xml -S res -A assets -I $J -F obra/a.apk
javac -nowarn -source 8 -target 8 -bootclasspath $J -d obra/clases $(find src obra/gen obra/hueco -name '*.java')
rm -r obra/clases/android
dalvik-exchange --dex --min-sdk-version=26 --output=obra/classes.dex obra/clases
(cd obra && aapt add a.apk classes.dex && mkdir -p lib && cp -r ../lib/. lib/ && aapt add a.apk $(find lib -name '*.so'))
python3 parche.py obra/a.apk
zipalign -f -p 4 obra/a.apk obra/b.apk
[ -f clave.jks ] || keytool -genkeypair -keystore clave.jks -storepass "$CLAVE_PASS" -keypass "$CLAVE_PASS" -alias sinapsis -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Learning IA"
apksigner sign --ks clave.jks --ks-pass "env:CLAVE_PASS" --out LearningIA.apk obra/b.apk
rm -rf obra
