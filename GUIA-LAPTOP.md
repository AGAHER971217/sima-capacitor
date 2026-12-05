# Guía: compilar el APK de SIMA en la laptop Windows

Para Agustín. La laptop ya tiene Node, JDK y Android Studio instalados.
El proyecto es el cascarón Capacitor de SIMA (appId
`com.simainfocitricos.app`, versión 1.9.23). El APK es **debug**, solo para
instalarlo en la tablet; no es el de Google Play.

## 1. Copiar el proyecto a la laptop

1. Descarga el ZIP del proyecto (`sima-capacitor-proyecto.zip`, enlace en el
   reporte) y descomprímelo en `C:\Users\Jorge\sima-capacitor`
   (cualquier carpeta vale, pero que la ruta NO tenga espacios ni acentos).
2. Abre una terminal en esa carpeta (en el Explorador: clic en la barra de
   dirección, escribe `cmd` y Enter; o PowerShell con clic derecho).

## 2. Instalar dependencias y sincronizar

```bat
npm install
npx cap sync android
```

- `npm install` descarga las dependencias de Capacitor (~1 min).
- `npx cap sync android` copia la configuración al proyecto Android.
  Debe terminar con `Sync finished`. Si pide algo del SDK, sigue al paso 3.

## 3. Compilar el APK (dos formas, una basta)

### Forma A — por terminal (la rápida)

```bat
cd android
gradlew.bat assembleDebug
```

- La primera vez descarga Gradle 8.14.3 y las dependencias: tarda varios
  minutos y necesita internet. No lo canceles.
- Si `gradlew` se queja de que no encuentra el SDK, crea el archivo
  `android\local.properties` con esta línea (ruta típica de Android Studio;
  ajústala si tu SDK está en otro lado):

  ```
  sdk.dir=C\:\\Users\\Jorge\\AppData\\Local\\Android\\Sdk
  ```

  (Ojo: en ese archivo las barras van dobles `\\`.)
- El APK queda en:
  `android\app\build\outputs\apk\debug\app-debug.apk`

### Forma B — con Android Studio

1. Abre Android Studio → **Open** → elige la carpeta `android` dentro del
   proyecto (`C:\Users\Jorge\sima-capacitor\android`).
2. Espera a que termine el **Gradle sync** (barra de abajo). Si pide
   instalar algo (SDK 36 / build-tools 36.0.0), acéptalo.
3. Menú **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
4. Al terminar, haz clic en **locate** en el aviso. Es el mismo archivo
   `app-debug.apk` de la Forma A.

## 4. Verificar el APK (opcional, 1 minuto)

En Android Studio: **Build → Analyze APK** → elige el `app-debug.apk`.
Debe decir: package `com.simainfocitricos.app`, version 1.9.23.

## 5. Instalarlo en la tablet

### Por USB (recomendado)

1. En la tablet: Ajustes → Acerca de → toca 7 veces **Número de compilación**
   para activar Opciones de desarrollador; ahí activa **Depuración USB**.
2. Conecta la tablet a la laptop por USB (permitir la depuración cuando lo
   pida la tablet).
3. En la terminal, desde la carpeta del proyecto:

   ```bat
   adb install android\app\build\outputs\apk\debug\app-debug.apk
   ```

   (`adb` viene con Android Studio, en `platform-tools`. Si la terminal no
   lo encuentra, usa la terminal que trae Android Studio o agrega esa
   carpeta al PATH.)

### Sin USB

1. Copia el `app-debug.apk` a la tablet (por cable, Drive o WhatsApp).
2. En la tablet, ábrelo desde el administrador de archivos.
3. Cuando pida permiso, activa **Permitir instalar apps desconocidas**
   (o "Instalar apps desconocidas") para esa app y vuelve a tocar Instalar.

## 6. Primera apertura en la tablet

1. Abre **SIMA InfoCítricos** (icono por defecto de Capacitor por ahora).
2. Debe abrir `simainfocitricos.com` dentro de la app. Si pide cámara o
   ubicación, acéptalas: la verificación facial y el GPS las necesitan.
3. Entra con tu cuenta de Google como en la web. Si Google rechaza el
   inicio de sesión dentro de la app, avísame: eso se resuelve en la
   Fase 2 (abrir el login en Chrome y volver con deep link).
4. Entra al panel admin con contraseña + cara, como siempre.

## 7. Si algo falla

| Síntoma | Qué hacer |
|---|---|
| `gradlew` no encuentra el SDK | Crea `android\local.properties` con `sdk.dir` (paso 3A) o abre el proyecto en Android Studio primero. |
| Android Studio pide «Use JVM 21» | Gradle 8.14.3 no acepta la JVM 25 del IDE: elige **Use JVM 21** (el proyecto se hizo con JDK 21). |
| `No matching variant of project :capacitor-browser was found` | El plugin @capacitor/browser solo publica la variante release. En `android/app/build.gradle`, dentro de `buildTypes {`, agrega antes de `release {`: `debug { matchingFallbacks = ['release'] }`. Luego Sync y recompila. (Ya viene aplicado en el proyecto desde el 4 dic 22:52.) |
| Gradle sync pide instalar SDK 36 | En Android Studio: SDK Manager → pestaña SDK Platforms → marca **Android 16 (API 36)** → Apply. En SDK Tools marca **Android SDK Build-Tools 36**. |
| `npm install` falla | Verifica `node --version` (debe ser 22 o más) y que haya internet. |
| La app abre en blanco | Sin internet la app no carga (usa el sitio en vivo). Con WiFi debe abrir simainfocitricos.com. |
| No pide la cámara / la cara no pasa | Ajustes de la tablet → Apps → SIMA InfoCítricos → Permisos → Cámara → Permitir. |

## Nota importante

Con este cascarón, los parches de la web (v1.9.23, v1.9.24…) llegan solos
a la tablet: **no hay que recompilar el APK** cuando cambia la web. Solo
se recompila si cambia algo del cascarón mismo (permisos, versión,
icono). El número 1.9.23 del APK es solo la etiqueta del cascarón.
