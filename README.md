# Atary

Diario personal de comidas, picoteos e hidratación. Esta versión agrega la vista rápida del historial, períodos y filtros en Progreso, y el análisis de motivos, sabores, horarios y contexto.

## APK de prueba

En **Releases → v0.2.0** está el APK de **Atary Prueba** para Android ARM64. Usa un identificador separado: no reemplaza la app anterior ni importa sus registros. De forma opcional, en Progreso se pueden mostrar ejemplos ficticios para probar los gráficos.

## Proyecto

- React Native y Expo, con SQLite local en Android.
- Desde una consola con Node.js 22.13+, 24.3+ o 26 y el SDK de Android configurado: npm ci, luego npx expo run:android.
- Vista web local: npm run web:build y npm run web:serve. Abrir http://127.0.0.1:4178/. La copia web usa almacenamiento del navegador, no la base de Android, y no ejecuta avisos de Android.
- Para compilar de nuevo en Windows, conviene usar una ruta corta. Si CMake falla por la longitud de las rutas, limitar la ruta de objetos y usar un directorio de compilación nativa corto en la configuración local.

El repo no contiene bases de datos personales, certificados de firma, APKs ni dependencias instaladas. El APK firmado se distribuye como adjunto de la versión de prueba, no en el historial de Git.
