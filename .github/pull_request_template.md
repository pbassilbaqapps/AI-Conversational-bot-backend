<!--
Plantilla de la descripción de un PR. Rellena todas las secciones; si una no aplica, escribe "No aplica".
Título: "FEAT: <título>" si es algo nuevo, "MOD: <título>" si cambia algo que ya existe, "FIX: <título>" si arregla algo. El <título> es corto y en español (ej. "FIX: Mensajes de error generales").
-->

## Resumen
<!-- 1 a 3 líneas: qué cambia y por qué, en lenguaje claro. -->

## Qué cambió
<!-- Lista corta, agrupada por tema. Menciona servicios, agentes, eventos del socket o endpoints tocados, con sus rutas. -->
-

## Cómo probarlo
<!-- Pasos concretos: evento del socket o endpoint → datos enviados → resultado esperado. -->
1.

## Comprobaciones
- [ ] `npx tsc --noEmit` sin errores
- [ ] `npm run build` sin errores
- [ ] Probado en local con Redis y el servidor MCP levantados

## Datos y credenciales
- [ ] No se subió ninguna credencial, API key ni `.env`
- [ ] Cambia variables de entorno o `docker-compose.yml` (si es así, explica cómo abajo)

## Documentación
- [ ] `README.md`, `AGENTS.md` y `docs/` quedaron actualizados si lo que cambió está descrito ahí

## Notas para quien revisa
<!-- Riesgos, pendientes y decisiones que conviene conocer. -->
