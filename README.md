# Monsieur Cuisine Compact · Adaptador de recetas

Aplicación web estática (HTML, CSS y JavaScript puro) para adaptar cualquier receta al robot **Monsieur Cuisine Compact SMCC 1100 A1**. El agente usa como base el manual de la máquina, aprende de las correcciones reales del usuario y guarda todo en el navegador con `localStorage`.

## Funcionalidades

- **Conversación / Adaptar:** chat conectado a una API compatible con OpenAI (OpenRouter, Google AI Studio o cualquier endpoint personalizado). El prompt del sistema se construye con el contenido de `PROMPT_AGENTE.md` y la memoria de aprendizajes del usuario.
- **Validación humana:** debajo de cada receta adaptada aparece la pregunta «¿Ha sido exitosa esta adaptación de receta?».
  - **Sí, guárdala:** guarda la receta en el apartado Recetas.
  - **No, mejorar:** permite explicar qué falló. El agente genera la versión corregida y extrae una regla general que se añade automáticamente a la memoria.
- **Recetas guardadas:** búsqueda instantánea, filtros por método, accesorio y origen, vista detalle, edición de notas, eliminación y reapertura en el chat (guardando como nueva o actualizando la existente).
- **Aprendizajes:** consulta, edición, eliminación y creación manual de reglas, además de exportación e importación de copias de seguridad en JSON.
- **Avisos de límites:** la interfaz detecta y avisa si se superan 1,5 L, 350 g / 500 g de harina o si se combina más de 37 °C con una velocidad superior al Nivel 3.
- **Diseño responsive:** cómodo en móvil y escritorio.
- **100 % cliente:** no hay backend ni dependencias. Se puede alojar directamente en GitHub Pages.

## Estructura del proyecto

```text
index.html      Interfaz y estructura de las vistas
styles.css      Estilos responsive
app.js          Lógica, API, persistencia, filtros y memoria
PROMPT_AGENTE.md  Prompt base del agente
INSTRUCCIONES_OPENCODE.md  Instrucciones de construcción
README.md       Este documento
```

## Ejecutar en local

No necesita instalación ni compilación. Puedes hacer cualquiera de estas opciones:

1. Abrir `index.html` directamente en el navegador.
2. Servir la carpeta con un servidor estático, por ejemplo:

```bash
npx serve .
```

o

```bash
python -m http.server 5500
```

Después abre `http://localhost:5500`.

> Para que la API funcione desde el navegador, el proveedor debe permitir CORS. OpenRouter y el endpoint compatible con OpenAI de Google AI Studio lo permiten.

## Configurar una API gratuita

Pulsa **Ajustes API** y elige un preset:

### OpenRouter (recomendado)

1. Crea una cuenta en <https://openrouter.ai/>.
2. Genera una API Key en <https://openrouter.ai/keys>.
3. En la app elige el preset **OpenRouter**:
   - Endpoint: `https://openrouter.ai/api/v1/chat/completions`
   - Modelo: `openrouter/free`
4. Pega tu clave y pulsa **Probar conexión**.

`openrouter/free` enruta cada petición a un modelo gratuito disponible. Los modelos `:free` tienen límites de uso (habitualmente 20 peticiones por minuto y 50 al día sin compras previas).

### Google AI Studio (Gemini)

1. Entra en <https://aistudio.google.com/> y crea una API Key.
2. En la app elige el preset **Google AI Studio**:
   - Endpoint: `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`
   - Modelo: `gemini-3.5-flash-lite` (puedes cambiarlo por otro modelo disponible en tu cuenta).
3. Pega tu clave y pulsa **Probar conexión**.

### API personalizada

Elige **Personalizado** e introduce cualquier endpoint compatible con el formato de OpenAI `chat/completions`, junto con su API Key y el nombre exacto del modelo.

La API Key se guarda únicamente en el `localStorage` de tu navegador. No se envía a ningún servidor propio y no se incluye en las exportaciones JSON.

## Publicar en GitHub Pages

La aplicación ya está publicada en:

<https://alejandra2104.github.io/MonsieurCuisineCompact/>

El repositorio de destino es:

<https://github.com/Alejandra2104/MonsieurCuisineCompact>

La publicación está configurada desde la rama `main` y la carpeta `/ (root)`. Cada `git push` a `main` actualiza el sitio automáticamente.

### Opción A: desde la web de GitHub

1. Sube `index.html`, `styles.css`, `app.js` y `README.md` a la rama `main`.
2. Entra en **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**.
4. Elige la rama `main` y la carpeta `/ (root)`.
5. Guarda y espera uno o dos minutos.

La app quedará disponible en:

<https://alejandra2104.github.io/MonsieurCuisineCompact/>

### Opción B: desde la terminal

```bash
git init
git add .
git commit -m "Añadir adaptador Monsieur Cuisine Compact"
git branch -M main
git remote add origin https://github.com/Alejandra2104/MonsieurCuisineCompact.git
git push -u origin main
```

Después activa Pages en **Settings → Pages** con la rama `main` y la carpeta `/ (root)`.

### Actualizar la app

Cada vez que hagas `git push` a `main`, GitHub Pages reconstruirá el sitio automáticamente.

## Copias de seguridad

En **Aprendizajes → Exportar JSON** se descarga un archivo con todas las recetas y reglas. No incluye la API Key. En otro navegador o dispositivo puedes usar **Importar JSON** para fusionar los datos.

## Notas sobre la máquina

- Capacidad máxima del vaso mezclador: **1,5 L**.
- Amasado: máximo **350 g de harina** para masas firmes y **500 g** para masas fluidas; máximo **1:30 min** y enfriamiento posterior de unos **30 minutos**.
- Por encima de **37 °C**, la velocidad máxima permitida es **Nivel 3**.
- La función **Turbo** no debe usarse con ingredientes calientes.
- La tapa debe estar bien cerrada y el vaso medidor colocado durante la cocción o el batido.

## Licencia

Proyecto personal de uso libre. El manual y las marcas mencionadas pertenecen a sus respectivos propietarios.
