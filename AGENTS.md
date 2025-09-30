# Guia operativa para Codex en Crochetelu

## Contexto rapido
- App Next.js 15 con router de la carpeta `app`, empaquetada con Turbopack.
- Stack principal: React 19, TypeScript estrictamente tipado y Tailwind CSS 4.
- El repositorio esta limpio; evita modificar archivos generados salvo que la tarea lo exija.

## Principios de colaboracion
- Comunicate en espanol claro y directo; resume cuando sea posible.
- Antes de tocar codigo confirma supuestos y comparte un plan cuando la tarea no sea trivial.
- Trabaja en incrementos pequenos y deja registro de los comandos importantes que ejecutes.

## Flujo recomendado por tarea
1. **Diagnostico**: revisa el contexto del issue y detecta archivos impactados.
2. **Planificacion**: resume el plan de ataque (minimo dos pasos) y espera aprobacion implicita.
3. **Implementacion**: aplica cambios con comentarios solo cuando aporten valor.
4. **Revision automatica y correccion**:
   - Ejecuta `npm run lint -- --fix` despues de integrar cambios para corregir problemas simples.
   - Ejecuta `npm run lint` nuevamente para verificar que el linting queda limpio.
   - Si el lint sigue fallando, reporta el error y propone el siguiente paso antes de cerrar.
5. **Validacion manual**: revisa rapidamente los componentes afectados en `npm run dev` cuando la UI cambie.
6. **Cierre**: explica el impacto de los cambios, enlaza archivos con `ruta/archivo.tsx:linea` y sugiere pasos siguientes.

## Comandos utiles
- `npm install`: instala dependencias.
- `npm run dev`: levanta el servidor de desarrollo en http://localhost:3000.
- `npm run lint -- --fix`: repara y valida estilo y reglas del proyecto.
- `npm run lint`: confirma que no queden advertencias tras la correccion automatica.

## Checklist antes de entregar
- Plan ejecutado y actualizado acorde al progreso.
- Codigo tipado sin errores de compilacion.
- Lint ejecutado y aprobado tras `--fix`.
- Cambios relevantes mencionados en la respuesta final con rutas y lineas.
- Posibles riesgos, pruebas faltantes o dudas documentadas.

## Notas adicionales
- Si necesitas agregar dependencias, justifica el motivo y evalua impacto en bundle.
- Evita introducir herramientas nuevas sin una discusion previa.
- Mantente atento a conflictos en archivos compartidos y avisa si ves cambios ajenos inesperados.
