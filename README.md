# Atary

Diario personal de comidas, picoteos e hidratación. Esta versión agrega la vista rápida del historial, períodos y filtros en Progreso, y el análisis de motivos, sabores, horarios y contexto.

## Descargar Atary

[Descargar el APK para Android ARM64](https://github.com/ginovalentinotomassipalios-dot/atary/releases/latest/download/Atary.apk). No hace falta iniciar sesión en GitHub. Los registros se guardan en el dispositivo, no en el repositorio.

## Proyecto

- React Native y Expo, con SQLite local en Android.
- Desde una consola con Node.js 22.13+, 24.3+ o 26 y el SDK de Android configurado: npm ci, luego npx expo run:android.
- Vista web local: npm run web:build y npm run web:serve. Abrir http://127.0.0.1:4178/. La copia web usa almacenamiento del navegador, no la base de Android, y no ejecuta avisos de Android.
- Para compilar de nuevo en Windows, conviene usar una ruta corta. Si CMake falla por la longitud de las rutas, limitar la ruta de objetos y usar un directorio de compilación nativa corto en la configuración local.

El repo no contiene bases de datos personales, certificados de firma, APKs ni dependencias instaladas. El APK firmado se distribuye con cada versión en GitHub Releases, no en el historial de Git.
