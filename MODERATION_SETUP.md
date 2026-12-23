# Petmivra — habilitar panel privado de moderación (sin plan de pago)

El panel web está disponible en `https://petmivra3.pages.dev/moderacion.html`, pero **no debe funcionar hasta aplicar las políticas SQL y asignar un moderador**. El enlace por sí solo no concede permisos.

## Paso 1 — políticas y tabla de moderadores
Abre el proyecto Supabase → **SQL Editor**, comprueba que en la parte superior se haya seleccionado **Database** (no Logs), abre el archivo completo [supabase/moderation.sql](supabase/moderation.sql) en GitHub, copia el **contenido SQL** (no la URL) y pulsa **Run**.

Resultado esperado: `Success. No rows returned`.

Este cambio:
- crea `pet_moderators` con ID de usuario, sin correos;
- permite que todos lean las publicaciones aprobadas;
- permite que los autores lean sus propios borradores pendientes;
- permite a moderadores revisar pendientes;
- solo permite a moderadores cambiar la columna `status`, nunca `body` ni `author_id`;
- conserva las publicaciones existentes.

## Paso 2 — nombrar al primer moderador
**Solo desde SQL Editor privado**, introduce una sentencia de una sola vez (nunca en un archivo público GitHub), reemplazando el texto `TU_EMAIL_VERIFICADO` por el correo con el que ya entraste en Petmivra:

```sql
insert into public.pet_moderators (user_id)
select id from auth.users
where lower(email) = lower('TU_EMAIL_VERIFICADO')
on conflict (user_id) do nothing;
```

Si no aparece ningún error pero se insertan 0 filas, comprueba el correo en **Authentication → Users**.

## Paso 3 — probar
1. Inicia sesión en `https://petmivra3.pages.dev/comunidad.html` con el correo autorizado.
2. Abre `https://petmivra3.pages.dev/moderacion.html`.
3. Confirma el mensaje «Moderador autorizado» y que aparezcan las listas de preguntas y respuestas pendientes.
4. Crea una publicación de prueba y confirma que aparece pendiente. Apruébala desde el panel, actualiza Comunidad y verifica que se publica.
5. Con otro usuario SIN permisos de moderador, confirma que la página muestra «Acceso denegado». Nunca se deben mostrar ni permitir aprobar mensajes pendientes de terceros.

## Seguridad y alcance
- No uses `service_role` ni `sb_secret_` en GitHub, Cloudflare Pages o en código JavaScript.
- No compartas accesos administrativos ni uses el correo como indicador de permisos en el navegador; se verifican en políticas PostgreSQL.
- Moderación manual sin edición desde el panel: si una publicación contiene datos privados, recházala y pide una nueva versión anonimizada. El propietario puede gestionar registros desde el panel privado de Supabase.
- El sistema no tiene todavía denuncias, limitación anti-spam robusta, registros de auditoría de moderación ni términos legales definitivos. **No anunciar un lanzamiento público amplio** antes de completarlos.
- Los emails por defecto de Supabase tienen límites de entrega; validar el uso real en el plan gratuito.

**Software y este despliegue: 0 € si sigues dentro de los límites gratuitos.** Esto no incluye trabajo humano, supervisión veterinaria o asesoría legal.
