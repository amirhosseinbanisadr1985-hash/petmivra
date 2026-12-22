# Publicar Petmivra gratis con GitHub y Cloudflare Pages

## Datos de la cuenta GitHub (recuperados de conversaciones previas)
- Perfil: https://github.com/amirhosseinbanisadr1985-hash/
- Nombre de repositorio nuevo sugerido: `petmivra`
- URL prevista del repositorio **solo después de que tú lo crees**: https://github.com/amirhosseinbanisadr1985-hash/petmivra

## Parte A — crear repositorio en GitHub
1. Entra a https://github.com/new e inicia sesión.
2. Owner: `amirhosseinbanisadr1985-hash`. Repository name: `petmivra`.
3. Visibilidad: `Public` para simplificar; **no subir contraseñas ni tokens**.
4. Pulsa **Create repository**.
5. En el repositorio, elige **Add file > Upload files**. Sube el contenido **descomprimido** de este ZIP (index.html debe estar en la raíz); confirma los cambios en `main`.
   - Alternativa con Git local: `git init`, `git add .`, `git commit -m "Initial Petmivra website"`, `git branch -M main`, `git remote add origin https://github.com/amirhosseinbanisadr1985-hash/petmivra.git`, `git push -u origin main` (requiere autenticación GitHub configurada).

## Parte B — Cloudflare Pages con despliegue continuo
1. En https://dash.cloudflare.com/ abre **Workers & Pages > Create application > Pages**.
2. **NO** selecciones "Drag and drop your files" si quieres conectar GitHub. Selecciona **Import an existing Git repository > Get started**.
3. Autoriza la aplicación oficial de Cloudflare para GitHub. Limita acceso al repositorio `petmivra` si la interfaz ofrece esa opción.
4. Selecciona `amirhosseinbanisadr1985-hash/petmivra`.
5. Project name: `petmivra` (si estuviera libre). Production branch: `main`.
6. Framework preset: **None**. Build command: **vacío**. Build output directory: **/** o **.** (raíz), según las opciones ofrecidas por tu panel.
7. Guarda y pulsa **Save and Deploy / Deploy**.
8. Revisa la dirección proporcionada por Cloudflare, normalmente `https://petmivra.pages.dev` **solo si está disponible**.
9. Actualiza cualquier archivo en `main` y Cloudflare debería implementar el cambio automáticamente.

**Importante:** Si creas primero un proyecto Pages mediante Direct Upload, no asumas que después podrás convertirlo al modo Git; inicia un proyecto de integración Git desde el principio.

Referencias oficiales:
- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://developers.cloudflare.com/pages/configuration/build-configuration/

## Verificación
- El sitio debe abrir la página principal, no un error 404.
- Prueba los botones de filtros, la calculadora y el demo del asistente.
- Confirma que el despliegue aparece como **Success** en Cloudflare.

El asistente de ChatGPT creó este paquete, pero **no creó ni vinculó realmente el repositorio GitHub ni desplegó Cloudflare**; esas acciones requieren autenticación en tus cuentas.
