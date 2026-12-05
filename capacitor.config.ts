import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.simainfocitricos.app',
  appName: 'SIMA InfoCítricos',
  webDir: 'www',
  // DECISIÓN (4 dic 2026, cascarón para tablet de Agustín):
  // El shell carga el sitio EN VIVO en vez de empaquetar los archivos.
  // - Cada parche de la web (v1.9.23, ...) llega solo, sin recompilar ni
  //   reinstalar el APK en la tablet.
  // - El service worker (sima-v1923) funciona como en el navegador; con
  //   archivos locales empaquetados no funciona igual (ver plan, pág. 3).
  // - El login de Google (Supabase OAuth) corre como en la web, sin deep
  //   link, mientras el flujo siga siendo redirección en el WebView.
  // - El panel admin necesita internet de todos modos (Supabase), así que
  //   no se pierde nada para este uso. El modo sin conexión de campo
  //   (cola offline) es tema de la Fase 2 del plan de Play, donde se
  //   evaluará empaquetar los archivos.
  server: {
    url: 'https://simainfocitricos.com',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
