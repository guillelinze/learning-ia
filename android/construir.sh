#!/bin/sh
# Necesita: aapt, apksigner, zipalign, dalvik-exchange, android-sdk-platform-23 y un JDK (paquetes de Ubuntu/Debian).
set -e
cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf obra && mkdir -p obra/gen obra/clases
aapt package -f -m -0 arsc -J obra/gen -M AndroidManifest.xml -S res -A assets -I $J -F obra/a.apk
javac -nowarn -source 8 -target 8 -bootclasspath $J -d obra/clases $(find src obra/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output=obra/classes.dex obra/clases
(cd obra && aapt add a.apk classes.dex)
zipalign -f -p 4 obra/a.apk obra/b.apk
[ -f clave.jks ] || keytool -genkeypair -keystore clave.jks -storepass sinapsis -keypass sinapsis -alias sinapsis -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Learning IA"
apksigner sign --ks clave.jks --ks-pass pass:sinapsis --out LearningIA.apk obra/b.apk
rm -rf obra
