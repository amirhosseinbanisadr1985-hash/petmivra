# Petmivra — versión 2 (web estática para Cloudflare Pages)

**Web:** guía de alimentación, salud, viajes, comparador de costes, vista previa de comunidad y demo de preguntas frecuentes para perros y gatos.

## Estado real
- Web estática funcional: **sí**.
- Calculadora del coste mensual: **sí**, en el navegador.
- Guías breves y fuentes externas: **sí**, revisar antes de lanzamiento comercial.
- IA conectada: **no**. El asistente actual ofrece tres respuestas predefinidas.
- Foro con usuarios: **no**. Las conversaciones se muestran como ejemplos.
- Comparador de precios de tiendas y enlaces de afiliación: **no**, pendientes de acuerdos y datos autorizados.
- Registro, base de datos, analíticas, cookies de terceros: **no**.
- Herramientas interactivas locales: **sí** (no recogen datos ni realizan diagnóstico).
- Aviso legal y privacidad completos: **no**, completar antes del lanzamiento comercial.
- Disponibilidad de la marca y del dominio: **no verificada**.

## Archivos
- `index.html`: página principal.
- `herramientas.html`: calculadora de nutrientes en materia seca, coste mensual de arena y lista orientativa de viaje; funciona sin servidor.
- `styles.css`: diseño responsive.
- `app.js`: menú, filtros, calculadora, guías y demo de FAQ.
- `legal.html`: aclaración legal provisional (noindex).
- `assets/paw.svg`: icono vectorial original.
- `DEPLOY_GITHUB_CLOUDFLARE.md`: instrucciones de publicación.

## Vista previa local
Abre `index.html` en un navegador o usa `python -m http.server 8000` desde este directorio.

## Despliegue
Sube **todos** estos archivos a la raíz del repositorio GitHub. Cloudflare Pages: `Framework preset: None`, `Build command: (vacío)`, `Build output directory: /` o `.` según la interfaz.

## Próximos pasos
1. Identidad comercial, marca y revisión de contenido.
2. Crear guías originales y legal completo; establecer proceso de revisión veterinaria.
3. Contratar programa de afiliados y publicar enlaces autorizados.
4. Solo después de permisos y moderación, desarrollar cuentas, foro y asistente con base de conocimientos.

**Coste del software de esta versión: 0 €**, sujeto a las condiciones y límites vigentes de Cloudflare Pages y GitHub.
