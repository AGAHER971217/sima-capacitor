# SIMA InfoCítricos — Cascarón Capacitor (tablet)

Cascarón nativo (Capacitor 8) de la PWA SIMA InfoCítricos, para instalarlo
como APK debug en la tablet Android de Agustín y usarlo como estación de
trabajo de administrador (panel admin: decisiones, roles, verificaciones,
puntos). **No es la versión de Google Play**: no hay AAB, ni cuenta de
desarrollador, ni keystore de release en este proyecto.

- App web en vivo: https://simainfocitricos.com (v1.9.22)
- Package id (PERMANENTE, el mismo que llevará Play): `com.simainfocitricos.app`
- Versión del shell: **1.9.22** (versionCode 1922) — es solo la etiqueta del
  cascarón; con `server.url` los parches de la web llegan solos, sin
  recompilar el APK.

## Decisión: server.url (sitio en vivo), no archivos empaquetados

El plan de Play (pág. 1) dice que la app Android lleva "los mismos archivos
dentro del paquete", y la pág. 3 advierte que el service worker no funciona
igual con archivos locales. Para **este uso (tablet de admin)** se eligió
`server.url: https://simainfocitricos.com` porque:

1. Cada parche de la web (v1.9.23, v1.9.24…) llega solo a la tablet, sin
   recompilar ni reinstalar el APK.
2. El service worker (`sima-v1922`) y la caché funcionan como en el
   navegador; con archivos locales no funcionan igual.
3. El login de Google (Supabase OAuth) corre como en la web, sin deep link,
   mientras el flujo siga siendo redirección en el WebView.
4. El panel admin necesita internet de todos modos (Supabase), así que no
   se pierde nada para este uso.

Para el track de Play (Fase 2 del plan) se evaluará empaquetar los archivos,
porque ahí el modo sin conexión de campo sí importa y la tienda lo exige.
Nada de lo hecho aquí lo impide: basta quitar `server.url` y hacer
`npx cap sync android` con los archivos en `www/`.

## Versiones usadas (4 dic 2026)

| Pieza | Versión |
|---|---|
| Node.js | 24.22.1 (la VM; el plan pide 22+) |
| JDK | 21.0.13.1 (OpenJDK) |
| Capacitor core / cli / android | 8.6.3 |
| @capacitor/app | 8.1.2 |
| @capacitor/browser | 8.0.5 |
| TypeScript | 7.0.2 (dev, solo para leer capacitor.config.ts) |
| Android Gradle Plugin | 8.13.0 |
| Gradle (wrapper) | 8.14.3 |
| compileSdk / targetSdk | 36 (Android 16, lo que pide Play) |
| minSdk | 24 (Android 7.0, como dice el plan) |

## Qué se configuró en lo nativo (sin tocar la lógica de la web)

- `capacitor.config.ts`: `server.url` al sitio en vivo, `cleartext: false`,
  `allowMixedContent: false`.
- `android/app/build.gradle`: `versionCode 1922`, `versionName "1.9.22"`.
- `android/app/src/main/AndroidManifest.xml`:
  - Permisos: `INTERNET`, `CAMERA`, `ACCESS_FINE_LOCATION`,
    `ACCESS_COARSE_LOCATION`. La cámara la pide la verificación facial
    (getUserMedia) y la ubicación el sello GPS (navigator.geolocation).
    El `BridgeWebChromeClient` de Capacitor convierte el permiso del
    WebView en el diálogo de Android; sin declararlos en el manifiesto,
    el WebView lo niega en silencio.
  - Deep link `com.simainfocitricos.app://` (intent-filter VIEW + DEFAULT +
    BROWSABLE) para el retorno de OAuth. El flujo actual no lo usa
    (redirección web); queda listo para la Fase 2.
- Plugins instalados (listos, sin uso todavía en el código web):
  `@capacitor/app` (escuchar el deep link) y `@capacitor/browser`
  (abrir el OAuth en Chrome Custom Tabs). La Fase 2 los conectará
  desde el código web si hace falta.
- `www/index.html` es solo un placeholder local (página de reserva si el
  sitio no carga); el WebView nunca lo muestra cuando hay internet.

## Estructura

```
sima-capacitor/
├── capacitor.config.ts   # appId, nombre, server.url
├── package.json          # dependencias Capacitor 8
├── www/index.html        # placeholder local (no se usa con server.url)
├── android/              # proyecto nativo (gradle wrapper incluido)
│   ├── app/build.gradle  # versionCode 1922 / versionName 1.9.22
│   └── app/src/main/AndroidManifest.xml  # permisos + deep link
├── README.md             # este archivo
└── GUIA-LAPTOP.md        # cómo compilar el APK en la laptop Windows
```

## Cómo compilar

Ver `GUIA-LAPTOP.md`. Resumen: `npm install`, `npx cap sync android`,
`cd android && gradlew assembleDebug` (o abrir la carpeta `android/` en
Android Studio y Build APK). El APK queda en
`android/app/build/outputs/apk/debug/app-debug.apk`.

## Pendiente de probar en la tablet real

- [ ] Login con Google: en un WebView, Google puede rechazar el OAuth con
      "disallowed_useragent". Si pasa, la salida es la Fase 2: abrir el
      OAuth con `@capacitor/browser` (Chrome Custom Tabs) y volver con el
      deep link `com.simainfocitricos.app://` (ya configurado).
- [ ] Verificación facial: la cámara delantera de la tablet debe dar el
      permiso y face-api.js debe cargar el modelo por CDN como en la web.
- [ ] GPS: el diálogo de ubicación y el orden de puntos por distancia.
- [ ] Que el panel admin se vea y se use bien en pantalla de tablet.
- [ ] Icono y splash con el logo de SIMA (hoy trae el icono por defecto de
      Capacitor; es Fase 2 del plan).
