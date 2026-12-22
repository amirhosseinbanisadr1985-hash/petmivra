# Activar la comunidad Petmivra sin coste de software

**Estado actual:** El código del foro se ha publicado en GitHub. NO hay foro real hasta que configures Supabase, pruebes el control de acceso y publiques un aviso legal/política de privacidad válido. La página muestra un mensaje de preparación y desactiva los formularios hasta entonces.

## 1. Crear proyecto gratuito
1. Ir a https://supabase.com/dashboard y crear una cuenta/proyecto en el plan gratuito, sin seleccionar una opción de pago.
2. En **SQL Editor**, ejecutar completo el archivo [community.sql](supabase/community.sql) y comprobar que las dos tablas existen: `public.pet_threads` y `public.pet_replies`.
3. En **Authentication → URL Configuration**, indicar **Site URL** `https://petmivra3.pages.dev` y agregar **Redirect URLs** con `https://petmivra3.pages.dev/comunidad.html`.
4. En **Project Settings → API** (o Connect), copiar **Project URL** y **publishable key** (si aparece `anon public` en la interfaz, utilizar solo esa clave pública). No utilizar jamás `service_role` o secret keys en navegador ni GitHub.
5. Sustituir solo las dos cadenas vacías en `supabase-config.js` y hacer commit en GitHub. Cloudflare Pages redeplegará automáticamente la web.

## 2. Cómo funciona el MVP
- Inicio de sesión por enlace enviado al correo electrónico (OTP/magic link).
- Preguntas y respuestas nuevas con estado `pending`. Nadie puede aprobarse a sí mismo desde el navegador.
- Como administrador, revisar primero el texto y cambiar el campo `status` a `approved` en Supabase **Table Editor**. El contenido rechazado se marca `rejected` o se elimina desde el panel.
- Las publicaciones pendientes solo se muestran a su autor autenticado.
- No se almacenan correos en las tablas públicas ni se muestra el identificador de usuario en el diseño de la página.
- Por ahora no hay avatares, adjuntos, chat privado, IA conectada ni moderación automática.

## 3. No abrir el foro al público sin completar
- Identificación del responsable, correo de contacto, política de privacidad GDPR, plazos de conservación, canal de reportes y reglas de la comunidad (el actual archivo `legal.html` es un borrador).
- Verificar las cuotas y políticas de autenticación de Supabase; email en plan gratuito puede tener límites y requerir SMTP adecuado para lanzar al público.
- Probar acceso de usuario nuevo, inserción, moderación, lectura desde otra sesión, intentos de modificar/borrar posts mediante APIs y comportamiento al salir de sesión.
- Anti-spam: añadir CAPTCHA, limitación de frecuencia y reportes antes de un lanzamiento amplio. La interfaz actual no incorpora protección anti-abuso de servidor.
- Las preguntas de salud animal requieren moderación adicional, sin diagnóstico ni recomendaciones de medicación automáticas.
- Nunca publicar identificaciones personales o historia clínica de mascotas asociadas a personas.

## 4. Documentación técnica
- Supabase Auth: https://supabase.com/docs/reference/javascript/auth-signinwithotp
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase Auth config: https://supabase.com/docs/guides/auth/redirect-urls

**Nota de costes:** software gratuito solo dentro de las condiciones y límites vigentes del plan gratuito. El trabajo de revisión humana, el correo transaccional, los servicios avanzados y la asesoría legal no son necesariamente gratuitos.
