Lee los archivos de esta carpeta (`PROMPT_AGENTE.md` y `Manual Completo Monsieur Cuisine compact SMCC 1100 A1.pdf`) y construye una aplicación web estática 100% funcional y lista para desplegar en **GitHub Pages** (HTML, CSS y JavaScript puro en `index.html`, `styles.css` y `app.js`, sin necesidad de servidor backend).

### 1. Arquitectura de la aplicación (GitHub Pages / Client-Side)
- Como GitHub Pages solo sirve archivos estáticos, implementa la conexión directa desde el navegador (`fetch`) a una API compatible con OpenAI / OpenRouter / Gemini (configurable por el usuario en un modal de "Ajustes API" guardado en `localStorage`, con campos para `Endpoint URL`, `API Key` y `Model Name`, incluyendo presets gratuitos como OpenRouter / Google AI Studio).
- El sistema debe inyectar automáticamente como `system` prompt el contenido exacto de `PROMPT_AGENTE.md`, añadiendo dinámicamente al final un bloque `## MEMORIA_DE_APRENDIZAJES_DEL_USUARIO` con todas las reglas/mejoras que el usuario haya guardado en iteraciones anteriores.
- Toda la persistencia principal debe realizarse de forma automática en `localStorage` para que los datos sobrevivan al recargar o cerrar el navegador.

### 2. Navegación y vistas principales
1. **Vista "Conversación / Adaptar":**
   - Chat con el agente donde el usuario introduce una receta o ingredientes y cantidades, y el agente responde ciñéndose estrictamente a `PROMPT_AGENTE.md` y a las reglas aprendidas.
   - Debajo de cada respuesta de receta adaptada del agente, muestra un bloque interactivo fijo de validación humana:
     **«¿Ha sido exitosa esta adaptación de receta?»** con dos botones:
     - **Botón [Sí, guárdala]:** Guarda automáticamente la receta adaptada (título, ingredientes/cantidades, parámetros de máquina, pasos, advertencias, etiquetas/método, fecha y si tuvo iteraciones) en `localStorage` dentro del apartado **Recetas** y muestra confirmación de que ya está guardada allí.
     - **Botón [No, mejorar]:** Despliega un campo de texto rápido (*"¿Qué falló o cómo se puede mejorar en la máquina?"*). Al enviarlo:
       1. El agente procesa el feedback, genera la **versión corregida de la receta** y extrae una **regla general de aprendizaje** en formato estructurado.
       2. Esa nueva regla se guarda automáticamente en `localStorage` dentro de `MEMORIA_DE_APRENDIZAJES_DEL_USUARIO` para que todas las futuras recetas ya la tengan en cuenta.
       3. Vuelve a mostrar la pregunta *«¿Ha sido exitosa esta adaptación de receta?»* para permitir iterar hasta que quede perfecta y guardarla.

2. **Vista "Recetas" (apartado principal de recetas guardadas):**
   - Muestra todas las recetas guardadas en `localStorage` (clave dedicada, p. ej. `mc_compact_recetas_v1`), cargadas automáticamente al abrir la app.
   - Cada tarjeta debe mostrar título, fecha de guardado, etiquetas/resumen de parámetros clave (tandas, accesorios, tiempos/niveles/temperaturas) y acciones rápidas.
   - **Filtros y búsqueda:**
     - Buscador instantáneo por título, ingrediente o palabra clave.
     - Filtros rápidos por **Método / función** (*Cocción al vapor*, *Amasado*, *Triturar / Batir*, *Cocción / Calor*, *En tandas*), **Accesorio principal** (*Cuchillas (5)*, *Vaporera (4)*, *Batidor (19)*) y **Estado / origen** (*Guardadas*, *Con mejoras iteradas*).
     - Botón para limpiar filtros y contador de resultados visibles.
   - **Vista detalle y reapertura en el chat:**
     - Al abrir o seleccionar una receta se muestran sus ingredientes/cantidades, parámetros, pasos, advertencias, notas y opciones para editar notas o eliminarla.
     - Incluir un botón **"Reabrir en chat"** en cada tarjeta y en la vista detalle: al pulsarlo, cambia a la vista de conversación y carga automáticamente esa receta completa en el contexto/borrador para pedir ajustes (por ejemplo, cambiar cantidades, tandas o pasos), permitiendo al volver a validarla guardarla como **nueva receta** o **actualizar la existente**.

3. **Vista o panel "Aprendizajes":**
   - Permite consultar, editar o eliminar las reglas aprendidas de las iteraciones del usuario.
   - Incluye botones secundarios de **Exportar / Importar JSON** para hacer copia de seguridad o mover recetas y aprendizajes entre navegadores o dispositivos.

### 3. Requisitos técnicos y de calidad
- Diseño limpio, moderno y responsive (cómodo en móvil y escritorio), con avisos visuales claros si se superan límites de la máquina (1,5 L, 350 g / 500 g de harina, >37 °C máx. nivel 3).
- Crea también un `README.md` explicando cómo subir el proyecto a GitHub, activar GitHub Pages y configurar una API Key gratuita.
- Verifica que no haya errores de sintaxis ni dependencias rotas antes de terminar.