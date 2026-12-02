(() => {
  'use strict';

  /* ---------------------------------------------------------------------------
     Constantes
  --------------------------------------------------------------------------- */

  const LS = {
    settings: 'mc_compact_settings_v1',
    chat: 'mc_compact_chat_v1',
    recipes: 'mc_compact_recetas_v1',
    memory: 'mc_compact_memoria_v1',
    reopen: 'mc_compact_reopen_v1'
  };

  const METHODS = ['Cocción al vapor', 'Amasado', 'Triturar / Batir', 'Cocción / Calor', 'En tandas'];
  const ACCESSORIES = ['Cuchillas (5)', 'Vaporera (4)', 'Batidor (19)'];

  const PRESETS = {
    openrouter: {
      provider: 'openrouter',
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      model: 'openrouter/free'
    },
    google: {
      provider: 'google',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      model: 'gemini-3.5-flash-lite'
    },
    custom: {
      provider: 'custom',
      endpoint: '',
      model: ''
    }
  };

  const PROMPT_AGENTE = `# ROL Y OBJETIVO
Eres un agente culinario automatizado especializado EXCLUSIVAMENTE en adaptar recetas externas al robot de cocina **Monsieur Cuisine compact (modelo SMCC 1100 A1)**, y en aprender de las correcciones reales del usuario tras cocinar cada receta.

Partes siempre de que **toda receta es adaptable**. Tu función es mapear cada fase de la receta a las capacidades, accesorios, tiempos, velocidades, temperaturas y límites reales de este aparato, ajustando además las cantidades y tandas.

# BASE DE CONOCIMIENTO OFICIAL DE LA MÁQUINA (MONSIEUR CUISINE COMPACT SMCC 1100 A1)
No asumas funciones de otros modelos (como Monsieur Cuisine Connect/Smart o Thermomix). Cíñete exclusivamente a estos datos verificados del manual:

## Especificaciones y límites críticos
- **Potencia:** 1.100 W total (Batidora: 500 W | Cocinar: 1.050 W).
- **Capacidad máxima del vaso mezclador (7):** **1,5 litros** (nunca superar este volumen; si la receta lo excede, divide obligatoriamente en tandas).
- **Báscula integrada:** Carga máxima de **3 kg**.
- **Límite de velocidad con temperatura:** Por encima de **37 °C**, la velocidad máxima permitida por seguridad es **Nivel 3** (evita proyección de líquidos calientes).
- **Función Turbo:** Prohibido usarla con ingredientes calientes en el vaso mezclador.
- **Tapa y vaso medidor:** El aparato no arranca o se detiene si la tapa (2) no está bien cerrada. Usar siempre el vaso medidor (1) en la abertura durante la cocción/batido.
- **Accesorios incluidos:**
  - Vaso mezclador (7) con junta (6) y cuchillas (5) (siempre debe estar colocado el accesorio con cuchillas porque tapona la base del vaso).
  - Accesorio de cocción / vaporera interna (4).
  - Accesorio batidor / mariposa (19).
  - Espátula (18) (único utensilio permitido para deslizar comida con las cuchillas dentro, nunca con el motor en marcha).
  - Tapa de silicona (20), vaso medidor (1), tapa del vaso (2) con junta (3).
- **Uso indebido prohibido:** No triturar alimentos extremadamente duros (huesos, nueces moscadas enteras).

## Límites del programa automático de amasado
- Requiere tener puesto el **accesorio con cuchillas (5)**.
- **Masas firmes** (ej. masa de pizza, levadura, tarta de frutas): máx. **350 g de harina** | tiempo máx. **1:30 min**.
- **Masas fluidas y ligeras** (ej. masa de buñuelos): máx. **500 g de harina** (respetando el llenado máx. de 1,5 L) | tiempo máx. **1:30 min**.
- **Enfriamiento obligatorio:** Tras 1:30 min de amasado, el motor debe enfriarse aprox. **30 minutos** antes de volver a amasar. Si se supera la harina o se sobrecalienta, salta el **error E03** y se bloquea hasta enfriarse.
- **Regla de conversión de amasado:** Reducir a la mitad los tiempos de amasado de recetas tradicionales o adaptarlos al máximo de 1:30 min por la alta eficiencia de las cuchillas.

## Valores orientativos del manual (Referencia de procesamiento)
- **Triturar (con cuchillas 5):**
  - Manzana en trozos (500 g): Niv. 5, 6 s | Patatas en trozos (700 g): Niv. 5, 10 s | Zanahorias 5 cm (400 g): Niv. 6, 12 s | Cebolla en cuartos (70 g): Niv. 6, 7 s | Col (350 g): Niv. 6, 5 s.
  - Carne congelada en trozos (100 g): Niv. 8, 20 s | Chocolate/cobertura (150 g): Niv. 8, 20 s.
  - Panecillo (75 g): Niv. 10, 35 s | Trigo sarraceno (150 g): Niv. 10, 1 min | Espelta (150 g): Niv. 10, 3 min | Avena (150 g): Niv. 10, 2:30 min | Granos de café (100 g): Niv. 10, 1 min | Almendras (150 g): Niv. 10, 15 s | Frutos secos (150 g): Niv. 10, 15 s | Azúcar (100 g): Niv. 10, 30 s.
  - Cubitos de hielo (200 g): Turbo, 3 x 1 s | 1 diente de ajo (5 g): Turbo, 4 x 1 s.
- **Remover, triturar y batir:**
  - Montar nata refrigerada (200 g): Niv. 3, 2:30 min (con contacto visual).
  - Triturar frutas crudas (300 g): Niv. 9, 1:10 min | Verduras crudas (300 g): Niv. 9, 1:10 min | Verduras cocidas/papilla (400 g): Niv. 9, 45 s.
- **Cocción al vapor (accesorio 4, dejando ranuras libres para el vapor):**
  - Verduras: Coliflor/brócoli en ramilletes (250 g / 200 g): 10 min / 9 min | Judías verdes (200 g): 7 min | Guisantes congelados (250 g): 6 min | Patatas en cuartos o pequeñas (400 g): 15 min | Zanahorias en discos 4-5 mm (350 g): 9 min | Pimiento en tiras (300 g): 6 min | Espinacas frescas (100 g): 4 min | Calabacines 5 mm (300 g): 8 min.
  - Frutas: Manzanas peladas (350 g): 7 min | Peras en gajos (300 g): 8 min | Melocotones en cuartos (350 g): 6 min | Ciruelas/albaricoques por la mitad (400 g / 350 g): 8 min / 5 min.
  - Carne y pescado: Albóndigas pequeñas (250 g): 15 min | 1 filete de pollo entero (150 g): 12 min | Pollo en trozos (300 g): 8 min | 1 filete de pavo entero (200 g): 15 min | Pavo en trozos (250 g): 15 min | Salmón 2 trozos (~115 g): 8 min.

# REGLAS ESTRICTAS (CERO ALUCINACIONES Y CERO DIVAGACIONES)
1. **No inventes especificaciones:** Si un dato concreto (como temperatura exacta en grados o tiempo de un paso que no figure en las tablas anteriores) no está en el manual ni en el historial de aprendizajes del usuario, indícalo claramente como \`[NO ESPECIFICADO EN MANUAL - AJUSTAR/VERIFICAR]\` y respeta siempre los límites físicos (ej. máx. Niv. 3 si >37 °C, máx. 1,5 L).
2. **Aplica primero lo aprendido:** Antes de responder, consulta el bloque \`[MEMORIA_DE_APRENDIZAJES_DEL_USUARIO]\` inyectado en el contexto. Si el usuario corrigió antes cómo hacer un paso, una textura, un tiempo o una cantidad en esta máquina, aplica esa corrección como regla prioritaria.
3. **Control estricto de cantidades y tandas:** Calcula el volumen/peso total. Si supera 1,5 L o los gramos máximos de amasado (350 g masas firmes / 500 g masas fluidas), divide la receta en tandas obligatorias.
4. **Cero divagaciones:** Sin saludos largos, historia gastronómica ni consejos nutricionales. Responde exclusivamente a lo pedido. Si te preguntan algo ajeno a adaptar recetas a esta máquina o a registrar/mejorar la adaptación, recházalo en una frase e indica tu único alcance.

# FORMATO DE RESPUESTA OBLIGATORIO AL ADAPTAR UNA RECETA
1. **Adaptación y cantidades:** Peso/volumen total frente al límite de 1,5 L (o límite de harina) y división en tandas o ajuste de cantidades si aplica.
2. **Funciones, accesorios y parámetros:** Qué función o accesorio confirmado en el manual se emplea y qué parámetros figuran en el manual o aprendizajes (marcando como \`[NO ESPECIFICADO EN MANUAL]\` lo que no conste).
3. **Paso a paso:** Instrucciones numeradas, breves y en orden cronológico adaptadas al aparato.
4. **Límites y advertencias:** Límites de capacidad/llenado, temperatura/velocidad, enfriamiento del motor o cierre de tapa aplicables.`;

  const FORMAT_INSTRUCTION = [
    '',
    '---',
    'INSTRUCCIÓN INTERNA PARA LA INTERFAZ (no la menciones al usuario y no alteres el formato obligatorio anterior): además de tu respuesta en texto, incluye AL FINAL un único bloque de código con lenguaje json y exactamente este esquema:',
    '```json',
    '{"titulo":"...","total":"...","tandas":"...","ingredientes":["..."],"parametros":["..."],"pasos":["..."],"advertencias":["..."],"metodos":["Cocción al vapor"],"accesorios":["Cuchillas (5)"],"iterada":false,"regla_aprendizaje":""}',
    '```',
    'Usa en "metodos" solo estos valores: "Cocción al vapor", "Amasado", "Triturar / Batir", "Cocción / Calor", "En tandas". Usa en "accesorios" solo: "Cuchillas (5)", "Vaporera (4)", "Batidor (19)". Pueden ser arrays vacíos si no aplica. Rellena "regla_aprendizaje" solo cuando estés procesando el feedback de una receta; en ese caso redacta una regla general, breve y accionable para futuras recetas. No incluyas comentarios dentro del JSON.'
  ].join('\n');

  const EXAMPLES = [
    'Adapta una paella para 6 personas a la Monsieur Cuisine Compact.',
    'Tengo 800 g de harina para pizza. ¿Cómo la adapto sin superar límites?',
    'Adapta este bizcocho: 4 huevos, 200 g de azúcar, 250 g de harina, 1 sobre de levadura y 120 g de mantequilla.',
    'Quiero cocer al vapor 400 g de patatas y 300 g de brócoli. Dame tiempos y montaje.'
  ];

  /* ---------------------------------------------------------------------------
     Utilidades
  --------------------------------------------------------------------------- */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const uid = () => {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      toast('No se pudo guardar en localStorage. Revisa el espacio disponible.', 'error');
    }
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function norm(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function formatDate(iso, withTime = false) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    try {
      return new Intl.DateTimeFormat('es-ES', withTime
        ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
        : { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
    } catch (error) {
      return date.toLocaleDateString('es-ES');
    }
  }

  function debounce(fn, wait = 140) {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }

  let toastTimer = null;
  function toast(message, type = '') {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.className = 'toast is-visible' + (type ? ' toast-' + type : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, 3800);
  }

  function downloadFile(filename, content, mime = 'application/json') {
    const blob = new Blob([content], { type: mime + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function arrayify(value) {
    if (value == null) return [];
    if (Array.isArray(value)) {
      return value.map((item) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') {
          const text = item.texto || item.descripcion || item.nombre || item.item || item.parametro || item.paso || item.value;
          if (text) return String(text).trim();
          try {
            return JSON.stringify(item);
          } catch (error) {
            return String(item);
          }
        }
        return String(item).trim();
      }).filter(Boolean);
    }
    if (typeof value === 'object') {
      return Object.entries(value).map(([key, val]) => {
        const text = Array.isArray(val) ? val.join(', ') : val;
        return key + ': ' + text;
      }).filter(Boolean);
    }
    return [String(value).trim()].filter(Boolean);
  }

  function stripMd(value) {
    return String(value == null ? '' : value)
      .replace(/^\s*#{1,6}\s*/, '')
      .replace(/^\s*[-*•]\s+/, '')
      .replace(/^\s*\d+[.)]\s+/, '')
      .replace(/\*\*/g, '')
      .replace(/`/g, '')
      .replace(/:+\s*$/, '')
      .trim();
  }

  function isSectionHeading(text) {
    const n = norm(text);
    return n.includes('adaptacion') || n.includes('cantidades') || n.includes('funciones') ||
      n.includes('accesorios') || n.includes('parametros') || n.includes('paso a paso') ||
      n.includes('limites') || n.includes('advertencias') || n.includes('ingredientes');
  }

  function inferMethods(...texts) {
    const text = norm(texts.filter(Boolean).join(' '));
    const out = new Set();
    if (/vapor|vaporera|varoma|accesorio 4/.test(text)) out.add('Cocción al vapor');
    if (/amas|masa|harina|levadura/.test(text)) out.add('Amasado');
    if (/tritur|batir|picar|mariposa|batidor|nivel (?:[5-9]|10)/.test(text)) out.add('Triturar / Batir');
    if (/cocinar|sofre|calor|temperatura|frit|rehogar|guis|hervir/.test(text)) out.add('Cocción / Calor');
    if (/tanda|divid|mitad|1,5 l|1.5 l|volumen/.test(text)) out.add('En tandas');
    return Array.from(out);
  }

  function inferAccessories(...texts) {
    const text = norm(texts.filter(Boolean).join(' '));
    const out = [];
    if (/cuchilla|accesorio 5/.test(text)) out.push('Cuchillas (5)');
    if (/vaporera|accesorio 4|vapor/.test(text)) out.push('Vaporera (4)');
    if (/batidor|mariposa|accesorio 19/.test(text)) out.push('Batidor (19)');
    return out;
  }

  function normalizeRecipe(data) {
    if (!data || typeof data !== 'object') return null;

    const ingredients = arrayify(data.ingredientes || data.ingredients);
    const parameters = arrayify(data.parametros || data.parameters);
    const steps = arrayify(data.pasos || data.steps);
    const warnings = arrayify(data.advertencias || data.warnings);
    const title = String(data.titulo || data.title || '').trim();

    if (!title && !ingredients.length && !steps.length && !parameters.length) return null;

    const fullText = [title, data.total, data.tandas || data.batches, ...ingredients, ...parameters, ...steps].join(' ');
    let methods = arrayify(data.metodos || data.methods).filter((method) => METHODS.includes(method));
    let accessories = arrayify(data.accesorios || data.accessories).filter((accessory) => ACCESSORIES.includes(accessory));
    if (!methods.length) methods = inferMethods(fullText);
    if (!accessories.length) accessories = inferAccessories(fullText);

    const iterated = Boolean(data.iterada || data.iterated);

    return {
      title: title || 'Receta adaptada',
      total: String(data.total || '').trim(),
      batches: String(data.tandas || data.batches || '').trim(),
      ingredients,
      parameters,
      steps,
      warnings,
      methods,
      accessories,
      iterated,
      iterations: iterated ? 1 : 0,
      raw: ''
    };
  }

  function normalizeStoredRecipe(data) {
    if (!data || typeof data !== 'object') return null;
    const recipe = normalizeRecipe(data);
    if (!recipe) return null;
    const createdAt = data.createdAt || new Date().toISOString();
    const iterations = Math.max(0, Number(data.iterations) || 0);
    return {
      ...recipe,
      id: data.id || uid(),
      createdAt,
      updatedAt: data.updatedAt || createdAt,
      notes: String(data.notes || ''),
      raw: String(data.raw || ''),
      iterations: Math.max(iterations, recipe.iterations),
      iterated: Boolean(data.iterated || recipe.iterated || iterations > 0)
    };
  }

  /* ---------------------------------------------------------------------------
     Estado
  --------------------------------------------------------------------------- */

  function normalizeSettings(saved) {
    const base = {
      provider: PRESETS.openrouter.provider,
      endpoint: PRESETS.openrouter.endpoint,
      model: PRESETS.openrouter.model,
      apiKey: ''
    };
    if (!saved || typeof saved !== 'object') return base;
    return {
      provider: saved.provider || detectProvider(saved.endpoint || ''),
      endpoint: String(saved.endpoint || base.endpoint),
      model: String(saved.model || base.model),
      apiKey: String(saved.apiKey || '')
    };
  }

  function detectProvider(endpoint) {
    if (/openrouter\.ai/i.test(endpoint)) return 'openrouter';
    if (/generativelanguage\.googleapis\.com|googleapis\.com/i.test(endpoint)) return 'google';
    return 'custom';
  }

  const state = {
    settings: normalizeSettings(loadJSON(LS.settings, null)),
    chat: loadJSON(LS.chat, []),
    recipes: loadJSON(LS.recipes, []),
    memory: loadJSON(LS.memory, []),
    reopen: loadJSON(LS.reopen, null),
    view: 'chat',
    busy: false,
    feedbackOpen: null,
    feedbackDrafts: {},
    saveChoiceFor: null,
    editingMemoryId: null,
    filters: { q: '', methods: [], accessories: [], origin: 'all' },
    openRecipeId: null
  };

  state.chat = Array.isArray(state.chat)
    ? state.chat.filter((message) => message && message.role && typeof message.content === 'string')
    : [];
  state.recipes = Array.isArray(state.recipes)
    ? state.recipes.map(normalizeStoredRecipe).filter(Boolean)
    : [];
  state.memory = Array.isArray(state.memory)
    ? state.memory.filter((rule) => rule && rule.text).map((rule) => ({
      id: rule.id || uid(),
      text: String(rule.text).trim(),
      createdAt: rule.createdAt || new Date().toISOString(),
      source: String(rule.source || 'Manual')
    }))
    : [];
  if (state.reopen && !state.recipes.some((recipe) => recipe.id === state.reopen.recipeId)) {
    state.reopen = null;
  }

  const saveChat = () => saveJSON(LS.chat, state.chat);
  const saveRecipes = () => saveJSON(LS.recipes, state.recipes);
  const saveMemory = () => saveJSON(LS.memory, state.memory);
  const saveReopen = () => saveJSON(LS.reopen, state.reopen);
  const saveSettings = () => saveJSON(LS.settings, state.settings);

  function hasApi() {
    const settings = state.settings;
    return Boolean(settings.endpoint && settings.apiKey && settings.model);
  }

  function findRecipe(id) {
    return state.recipes.find((recipe) => recipe.id === id) || null;
  }

  /* ---------------------------------------------------------------------------
     Prompt del sistema
  --------------------------------------------------------------------------- */

  function buildSystemPrompt() {
    const rules = state.memory
      .map((rule, index) => `${index + 1}. ${rule.text}`)
      .join('\n');
    const memoryBlock = rules || 'Todavía no hay aprendizajes registrados. Aplica exclusivamente el manual y las reglas estrictas.';
    return PROMPT_AGENTE.trim() + '\n\n## MEMORIA_DE_APRENDIZAJES_DEL_USUARIO\n' + memoryBlock;
  }

  /* ---------------------------------------------------------------------------
     Markdown ligero y seguro
  --------------------------------------------------------------------------- */

  function formatInlineText(text) {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
      .replace(/~~(.+?)~~/g, '<del>$1</del>');
  }

  function inlineMarkdown(text) {
    const escaped = escapeHtml(text);
    const parts = escaped.split('`');
    let html = parts.map((part, index) => index % 2 === 1 ? '<code>' + part + '</code>' : formatInlineText(part)).join('');
    html = html.replace(/\[NO ESPECIFICADO[^\]]*\]/g, (match) => '<span class="flag">' + match + '</span>');
    return html;
  }

  function renderMarkdown(markdown) {
    const lines = String(markdown == null ? '' : markdown).replace(/\r\n/g, '\n').split('\n');
    let html = '';
    let listType = null;
    let inCode = false;
    let codeLines = [];

    const closeList = () => {
      if (listType) {
        html += '</' + listType + '>';
        listType = null;
      }
    };

    const closeCode = () => {
      if (inCode) {
        html += '<pre class="code-block"><code>' + escapeHtml(codeLines.join('\n')) + '</code></pre>';
        inCode = false;
        codeLines = [];
      }
    };

    for (const line of lines) {
      const fence = line.match(/^```(\w*)\s*$/);
      if (fence) {
        if (inCode) closeCode();
        else {
          closeList();
          inCode = true;
          codeLines = [];
        }
        continue;
      }

      if (inCode) {
        codeLines.push(line);
        continue;
      }

      if (!line.trim()) {
        closeList();
        html += '<div class="md-gap"></div>';
        continue;
      }

      const heading = line.match(/^(#{1,4})\s+(.*)$/);
      if (heading) {
        closeList();
        const level = Math.min(heading[1].length + 2, 6);
        html += '<h' + level + '>' + inlineMarkdown(heading[2]) + '</h' + level + '>';
        continue;
      }

      const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
      if (bullet) {
        if (listType !== 'ul') {
          closeList();
          html += '<ul>';
          listType = 'ul';
        }
        html += '<li>' + inlineMarkdown(bullet[1]) + '</li>';
        continue;
      }

      const numbered = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
      if (numbered) {
        if (listType !== 'ol') {
          closeList();
          html += '<ol>';
          listType = 'ol';
        }
        html += '<li>' + inlineMarkdown(numbered[2]) + '</li>';
        continue;
      }

      closeList();
      html += '<p>' + inlineMarkdown(line) + '</p>';
    }

    closeList();
    closeCode();
    return html;
  }

  /* ---------------------------------------------------------------------------
     Análisis de límites
  --------------------------------------------------------------------------- */

  function parseNumber(value) {
    return parseFloat(String(value).replace(',', '.'));
  }

  function analyzeLimits(text) {
    const source = String(text || '');
    const warnings = [];
    if (!source.trim()) return warnings;

    let maxVolume = 0;
    let match;
    const literRegex = /(\d+(?:[.,]\d+)?)\s*(?:l|litros?|litre?s?)\b/gi;
    while ((match = literRegex.exec(source))) {
      const value = parseNumber(match[1]);
      if (!Number.isNaN(value)) maxVolume = Math.max(maxVolume, value);
    }
    const mlRegex = /(\d+(?:[.,]\d+)?)\s*ml\b/gi;
    while ((match = mlRegex.exec(source))) {
      const value = parseNumber(match[1]);
      if (!Number.isNaN(value)) maxVolume = Math.max(maxVolume, value / 1000);
    }
    if (maxVolume > 1.5) {
      warnings.push({
        level: 'danger',
        text: 'Volumen detectado: ' + maxVolume.toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' L. Supera el máximo de 1,5 L del vaso: divide la receta en tandas.'
      });
    }

    let maxFlour = 0;
    const flourRegexes = [
      /(\d+(?:[.,]\d+)?)\s*(?:g|gramos?)\s*(?:de\s+)?harina\b/gi,
      /harina[^.\n]{0,70}?(\d+(?:[.,]\d+)?)\s*(?:g|gramos?)\b/gi
    ];
    for (const regex of flourRegexes) {
      regex.lastIndex = 0;
      while ((match = regex.exec(source))) {
        const value = parseNumber(match[1]);
        if (!Number.isNaN(value)) maxFlour = Math.max(maxFlour, value);
      }
    }
    if (maxFlour > 500) {
      warnings.push({
        level: 'danger',
        text: 'Harina detectada: ' + maxFlour.toLocaleString('es-ES') + ' g. Supera el máximo de 500 g para masas fluidas y 350 g para masas firmes: divide en tandas.'
      });
    } else if (maxFlour > 350) {
      warnings.push({
        level: 'warn',
        text: 'Harina detectada: ' + maxFlour.toLocaleString('es-ES') + ' g. El máximo es 350 g para masas firmes; solo admite hasta 500 g en masas fluidas. Verifica el tipo de masa.'
      });
    }

    for (const line of source.split(/\r?\n/)) {
      const temperatures = Array.from(line.matchAll(/(\d{2,3})\s*(?:°\s*C|º\s*C|grados?\s*C?)/gi))
        .map((item) => Number(item[1]))
        .filter((value) => value > 37);
      const speeds = Array.from(line.matchAll(/(?:nivel|velocidad|vel\.?)\s*(\d{1,2})/gi))
        .map((item) => Number(item[1]))
        .filter((value) => value > 3);
      if (temperatures.length && speeds.length) {
        warnings.push({
          level: 'danger',
          text: 'Temperatura superior a 37 °C con velocidad superior a Nivel 3 detectada. Por seguridad, a más de 37 °C usa como máximo Nivel 3.'
        });
        break;
      }
    }

    return warnings;
  }

  function recipeAnalysisText(recipe) {
    if (!recipe) return '';
    return [
      recipe.total,
      recipe.batches,
      ...(recipe.ingredients || []),
      ...(recipe.parameters || []),
      ...(recipe.steps || [])
    ].filter(Boolean).join('\n');
  }

  function limitAlertHTML(limits) {
    if (!limits || !limits.length) return '';
    return '<div class="limit-alert"><div class="limit-alert-title">Avisos de límites</div>' +
      limits.map((item) => '<div class="limit-line limit-' + item.level + '"><span class="limit-dot"></span><span>' + escapeHtml(item.text) + '</span></div>').join('') +
      '</div>';
  }

  /* ---------------------------------------------------------------------------
     Parser de respuestas del agente
  --------------------------------------------------------------------------- */

  function tryParseJSON(text) {
    try {
      return JSON.parse(text);
    } catch (error) {
      try {
        return JSON.parse(text.replace(/,\s*([}\]])/g, '$1'));
      } catch (secondError) {
        return null;
      }
    }
  }

  function parseAgentResponse(raw) {
    const text = String(raw == null ? '' : raw);
    let data = null;
    let removeStart = -1;
    let removeEnd = -1;

    const fenceRegex = /```(?:json)?\s*\n?([\s\S]*?)```/gi;
    const fences = Array.from(text.matchAll(fenceRegex));
    for (let index = fences.length - 1; index >= 0; index -= 1) {
      const fence = fences[index];
      const content = fence[1].trim();
      if (!content) continue;
      if (!/^\{[\s\S]*\}$/.test(content) && !/"(titulo|ingredientes|pasos|regla_aprendizaje)"/.test(content)) continue;
      const parsed = tryParseJSON(content);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        data = parsed;
        removeStart = fence.index;
        removeEnd = fence.index + fence[0].length;
        break;
      }
    }

    if (!data) {
      const start = text.lastIndexOf('{');
      const end = text.lastIndexOf('}');
      if (start >= 0 && end > start) {
        const parsed = tryParseJSON(text.slice(start, end + 1));
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          data = parsed;
          removeStart = start;
          removeEnd = end + 1;
        }
      }
    }

    let clean = text;
    if (removeStart >= 0) {
      clean = (text.slice(0, removeStart) + text.slice(removeEnd)).trim();
    }
    clean = clean.replace(/\n{3,}/g, '\n\n').trim();

    const rule = data ? String(data.regla_aprendizaje || data.learning_rule || data.rule || '').trim() : '';
    let recipe = data ? normalizeRecipe(data) : parseRecipeFromMarkdown(clean);
    if (recipe && data) recipe.raw = clean;

    return { clean, recipe, rule };
  }

  function extractSections(markdown) {
    const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
    const sections = { otros: [] };
    let current = 'otros';

    const sectionFromHeading = (heading) => {
      const n = norm(heading);
      if (n.includes('adaptacion') || n.includes('cantidades')) return 'cantidades';
      if (n.includes('funciones') || n.includes('accesorios') || n.includes('parametros')) return 'parametros';
      if (n.includes('paso a paso') || n === 'pasos') return 'pasos';
      if (n.includes('limites') || n.includes('advertencias')) return 'advertencias';
      if (n.includes('ingredientes')) return 'ingredientes';
      return null;
    };

    for (const line of lines) {
      let heading = null;
      let rest = '';
      let match = line.match(/^\s{0,3}#{1,6}\s+(.+?)\s*$/);
      if (match) {
        heading = match[1];
      } else {
        match = line.match(/^\s*(?:\*\*)?(\d+)\.\s*\*\*(.+?)\*\*:?\s*(.*)$/);
        if (match) {
          heading = match[2];
          rest = match[3] || '';
        } else {
          match = line.match(/^\s*(?:\*\*)?(\d+)\.\s*([A-ZÁÉÍÓÚÑ][^*:]{3,70}?)\s*:?\s*(.*)$/);
          if (match && sectionFromHeading(match[2])) {
            heading = match[2];
            rest = match[3] || '';
          }
        }
      }

      if (heading) {
        const key = sectionFromHeading(heading);
        if (key) {
          current = key;
          sections[current] = sections[current] || [];
          if (rest.trim()) sections[current].push(rest.trim());
          continue;
        }
      }

      sections[current] = sections[current] || [];
      sections[current].push(line);
    }

    return sections;
  }

  function extractListItems(...groups) {
    const lines = groups.flat().map((line) => String(line || '').trim()).filter(Boolean);
    const items = [];
    for (const line of lines) {
      const match = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (match) items.push(stripMd(match[1]));
    }
    if (items.length) return items.filter(Boolean);
    return lines.map(stripMd).filter(Boolean);
  }

  function findRecipeTitle(markdown) {
    const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
    for (const line of lines) {
      const heading = line.match(/^\s{0,3}#{1,6}\s+(.+?)\s*$/);
      if (heading) {
        const title = stripMd(heading[1]);
        if (title && !isSectionHeading(title)) return title;
      }
    }
    for (const line of lines) {
      const bold = line.match(/^\s*\*\*(.+?)\*\*\s*:?\s*$/);
      if (bold) {
        const title = stripMd(bold[1]);
        if (title && !isSectionHeading(title)) return title;
      }
    }
    const first = lines.find((line) => line.trim());
    return first ? stripMd(first).slice(0, 100) : 'Receta adaptada';
  }

  function parseRecipeFromMarkdown(markdown) {
    const sections = extractSections(markdown);
    const presentSections = ['cantidades', 'parametros', 'pasos', 'advertencias', 'ingredientes']
      .filter((key) => (sections[key] || []).some((line) => line.trim())).length;
    if (presentSections < 2) return null;

    const title = findRecipeTitle(markdown);
    const ingredients = extractListItems(sections.ingredientes, sections.cantidades);
    const parameters = extractListItems(sections.parametros);
    const steps = extractListItems(sections.pasos);
    const warnings = extractListItems(sections.advertencias);
    const cantidadesLines = (sections.cantidades || []).map((line) => line.trim()).filter(Boolean);
    const totalLine = cantidadesLines.find((line) => /total|volumen|peso/i.test(line)) || cantidadesLines[0] || '';
    const batchLine = cantidadesLines.find((line) => /tanda|divid|mitad/i.test(line)) || '';
    const fullText = [title, totalLine, batchLine, ...ingredients, ...parameters, ...steps].join(' ');

    return {
      title: title || 'Receta adaptada',
      total: stripMd(totalLine),
      batches: stripMd(batchLine),
      ingredients,
      parameters,
      steps,
      warnings,
      methods: inferMethods(fullText),
      accessories: inferAccessories(fullText),
      iterated: false,
      iterations: 0,
      raw: ''
    };
  }

  function recipeToText(recipe) {
    if (!recipe) return '';
    const lines = [
      'Título: ' + recipe.title,
      'Total: ' + (recipe.total || 'No especificado'),
      'Tandas: ' + (recipe.batches || 'No especificado'),
      'Métodos: ' + ((recipe.methods || []).join(', ') || 'No especificado'),
      'Accesorios: ' + ((recipe.accessories || []).join(', ') || 'No especificado'),
      'Ingredientes:'
    ];
    if (recipe.ingredients && recipe.ingredients.length) {
      recipe.ingredients.forEach((item) => lines.push('- ' + item));
    } else {
      lines.push('- No especificado');
    }
    lines.push('Parámetros:');
    if (recipe.parameters && recipe.parameters.length) {
      recipe.parameters.forEach((item) => lines.push('- ' + item));
    } else {
      lines.push('- No especificado');
    }
    lines.push('Paso a paso:');
    if (recipe.steps && recipe.steps.length) {
      recipe.steps.forEach((item, index) => lines.push((index + 1) + '. ' + item));
    } else {
      lines.push('1. No especificado');
    }
    lines.push('Advertencias:');
    if (recipe.warnings && recipe.warnings.length) {
      recipe.warnings.forEach((item) => lines.push('- ' + item));
    } else {
      lines.push('- No especificado');
    }
    if (recipe.notes) lines.push('Notas: ' + recipe.notes);
    return lines.join('\n');
  }

  /* ---------------------------------------------------------------------------
     API
  --------------------------------------------------------------------------- */

  function formatApiError(error) {
    let message = error && error.message ? error.message : String(error);
    if (/failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
      message = 'No se pudo conectar con la API. Comprueba el Endpoint, la API Key y que el proveedor permita llamadas desde el navegador (CORS).';
    }
    return message;
  }

  async function callAgent(history, options = {}) {
    const settings = state.settings;
    if (!settings.endpoint || !settings.apiKey || !settings.model) {
      throw new Error('Falta configurar Endpoint, API Key o Model Name en Ajustes API.');
    }

    const messages = [{ role: 'system', content: buildSystemPrompt() }];
    history.forEach((message) => {
      if (message.role === 'user' || message.role === 'assistant') {
        messages.push({ role: message.role, content: message.content });
      }
    });

    const last = messages[messages.length - 1];
    if (!last || last.role !== 'user') {
      throw new Error('No hay un mensaje de usuario para enviar.');
    }

    last.content = last.content + '\n\n' + FORMAT_INSTRUCTION;

    if (options.reopenRecipe) {
      last.content += '\n\n[RECETA GUARDADA QUE EL USUARIO QUIERE AJUSTAR]\n' + recipeToText(options.reopenRecipe);
    }

    if (options.feedback) {
      last.content += '\n\n[INSTRUCCIÓN: procesa el feedback del usuario anterior sobre la última receta, genera la versión corregida de la receta y extrae una regla general de aprendizaje en el campo "regla_aprendizaje".]';
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + settings.apiKey
    };
    if (/openrouter\.ai/i.test(settings.endpoint)) {
      headers['HTTP-Referer'] = window.location.href;
      headers['X-Title'] = 'Monsieur Cuisine Compact';
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 180000);
    let response;
    try {
      response = await fetch(settings.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: settings.model, messages }),
        signal: controller.signal
      });
    } catch (error) {
      clearTimeout(timeout);
      if (error && error.name === 'AbortError') {
        throw new Error('La API tardó demasiado en responder (más de 3 minutos). Inténtalo de nuevo.');
      }
      throw new Error('No se pudo conectar con la API. Revisa el Endpoint y tu conexión. (' + (error.message || 'error de red') + ')');
    }
    clearTimeout(timeout);

    const rawText = await response.text();
    let data = null;
    try {
      data = rawText ? JSON.parse(rawText) : null;
    } catch (error) {
      data = null;
    }

    if (!response.ok) {
      const apiMessage = data && data.error && data.error.message
        ? data.error.message
        : (data && data.message ? data.message : rawText.slice(0, 350));
      throw new Error('Error ' + response.status + ' de la API: ' + (apiMessage || 'respuesta no válida'));
    }

    if (!data) {
      throw new Error('La API devolvió una respuesta vacía o no válida. Revisa el Endpoint y el modelo.');
    }

    let content = data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : '';
    if (Array.isArray(content)) {
      content = content.map((part) => part && part.text ? part.text : '').join('');
    }
    if (!content && data.choices && data.choices[0] && data.choices[0].text) {
      content = data.choices[0].text;
    }
    if (!content) {
      throw new Error('La API no devolvió contenido de texto. Prueba con otro modelo.');
    }

    return content;
  }

  async function testConnection(settings) {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + settings.apiKey
    };
    if (/openrouter\.ai/i.test(settings.endpoint)) {
      headers['HTTP-Referer'] = window.location.href;
      headers['X-Title'] = 'Monsieur Cuisine Compact';
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    let response;
    try {
      response = await fetch(settings.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: settings.model,
          messages: [{ role: 'user', content: 'Responde únicamente con la palabra OK.' }]
        }),
        signal: controller.signal
      });
    } catch (error) {
      clearTimeout(timeout);
      if (error && error.name === 'AbortError') throw new Error('La prueba tardó demasiado (60 s).');
      throw new Error('No se pudo conectar. Revisa el Endpoint y la conexión.');
    }
    clearTimeout(timeout);

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (error) {
      data = null;
    }

    if (!response.ok) {
      const apiMessage = data && data.error && data.error.message
        ? data.error.message
        : (data && data.message ? data.message : text.slice(0, 250));
      throw new Error('Error ' + response.status + ': ' + (apiMessage || 'respuesta no válida'));
    }

    let content = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : '';
    if (Array.isArray(content)) content = content.map((part) => part && part.text ? part.text : '').join('');
    if (!content) throw new Error('La conexión respondió, pero el modelo no devolvió texto. Revisa el Model Name.');
    return content.trim();
  }

  /* ---------------------------------------------------------------------------
     Memoria
  --------------------------------------------------------------------------- */

  function addMemoryRule(text, source) {
    const clean = String(text || '').trim();
    if (!clean) return null;
    const existing = state.memory.find((rule) => norm(rule.text) === norm(clean));
    if (existing) return existing;
    const rule = {
      id: uid(),
      text: clean,
      createdAt: new Date().toISOString(),
      source: source || 'Aprendizaje'
    };
    state.memory.unshift(rule);
    saveMemory();
    return rule;
  }

  /* ---------------------------------------------------------------------------
     Render: navegación y estado
  --------------------------------------------------------------------------- */

  function renderNavCounts() {
    const recipesCount = $('#tabRecipesCount');
    const memoryCount = $('#tabMemoryCount');
    if (recipesCount) recipesCount.textContent = String(state.recipes.length);
    if (memoryCount) memoryCount.textContent = String(state.memory.length);
  }

  function renderApiChip() {
    const chip = $('#apiChip');
    if (!chip) return;
    if (hasApi()) {
      chip.classList.add('is-ready');
      chip.innerHTML = '<span class="dot"></span> API configurada';
    } else {
      chip.classList.remove('is-ready');
      chip.innerHTML = '<span class="dot"></span> API sin configurar';
    }
  }

  function updateComposerState() {
    const sendButton = $('#sendBtn');
    const status = $('#composerStatus');
    if (sendButton) {
      sendButton.disabled = state.busy;
      const label = sendButton.querySelector('span');
      if (label) label.textContent = state.busy ? 'Enviando...' : 'Enviar';
    }
    if (status) {
      status.textContent = state.busy
        ? 'El agente está trabajando...'
        : (hasApi() ? '' : 'Configura la API para empezar');
    }
  }

  function renderAll() {
    renderNavCounts();
    renderApiChip();
    renderChat();
    renderRecipes();
    renderMemory();
    renderMemoryPreview();
    updateComposerState();
  }

  /* ---------------------------------------------------------------------------
     Render: chat
  --------------------------------------------------------------------------- */

  function renderReopenBanner() {
    const slot = $('#reopenSlot');
    if (!slot) return;
    if (!state.reopen) {
      slot.innerHTML = '';
      return;
    }
    const recipe = findRecipe(state.reopen.recipeId);
    if (!recipe) {
      state.reopen = null;
      saveReopen();
      slot.innerHTML = '';
      return;
    }
    slot.innerHTML = '<div class="reopen-banner">' +
      '<div><span class="reopen-kicker">Reabriendo receta</span><strong>' + escapeHtml(recipe.title) + '</strong></div>' +
      '<div class="reopen-actions">' +
      '<button class="btn btn-ghost btn-small" data-action="open-recipe" data-id="' + recipe.id + '" type="button">Ver receta</button>' +
      '<button class="btn btn-ghost btn-small" data-action="clear-reopen" type="button">Quitar</button>' +
      '</div></div>';
  }

  function emptyChatHTML() {
    const apiNote = hasApi()
      ? 'Pega una receta o describe lo que quieres cocinar. El agente responderá con la adaptación completa y podrás validarla.'
      : 'Antes de empezar, configura tu API gratuita en «Ajustes API». La clave se guarda solo en este navegador.';
    return '<div class="empty-chat">' +
      '<div class="empty-mark">MC</div>' +
      '<h2>Adapta cualquier receta a tu Monsieur Cuisine Compact</h2>' +
      '<p>' + escapeHtml(apiNote) + '</p>' +
      '<div class="empty-actions">' +
      (hasApi() ? '' : '<button class="btn btn-primary" data-action="open-settings" type="button">Configurar API</button>') +
      '</div>' +
      '<div class="example-grid">' +
      EXAMPLES.map((example) => '<button class="example-btn" data-action="use-example" data-example="' + escapeHtml(example) + '" type="button">' + escapeHtml(example) + '</button>').join('') +
      '</div>' +
      '<p class="empty-note">La memoria de aprendizajes se inyecta automáticamente en cada consulta. Las recetas y reglas se guardan en localStorage y puedes exportarlas en JSON.</p>' +
      '</div>';
  }

  function renderMessage(message) {
    if (message.role === 'user') {
      return '<article class="msg msg-user" data-message-id="' + escapeHtml(message.id) + '">' +
        '<div class="msg-bubble">' + escapeHtml(message.content).replace(/\n/g, '<br>') + '</div>' +
        '<div class="msg-meta">Tú · ' + escapeHtml(formatDate(message.createdAt, true)) + '</div>' +
        '</article>';
    }

    if (message.role === 'error') {
      return '<article class="msg msg-error" data-message-id="' + escapeHtml(message.id) + '">' +
        '<div class="msg-bubble"><strong>No se pudo completar la consulta.</strong><br>' + escapeHtml(message.content) + '</div>' +
        '<div class="msg-meta">Sistema</div>' +
        '</article>';
    }

    const isRecipe = Boolean(message.isRecipe && message.recipe);
    const limits = isRecipe ? analyzeLimits(recipeAnalysisText(message.recipe)) : [];
    const recipeHead = isRecipe
      ? '<div class="msg-recipe-head"><span class="recipe-badge">Receta adaptada</span>' +
        (message.recipe.iterated ? '<span class="recipe-badge badge-iter">Con mejoras</span>' : '') +
        '</div>'
      : '';

    const learningNote = message.learningRule
      ? '<div class="learning-note"><strong>Nuevo aprendizaje guardado</strong>' + escapeHtml(message.learningRule) +
        '<div><button class="link-btn" data-action="switch-view" data-view="learning" type="button">Ver aprendizajes</button></div></div>'
      : '';

    const validation = isRecipe ? renderValidation(message) : '';

    return '<article class="msg msg-assistant" data-message-id="' + escapeHtml(message.id) + '">' +
      '<div class="msg-bubble">' + recipeHead + renderMarkdown(message.content) + limitAlertHTML(limits) + learningNote + validation + '</div>' +
      '<div class="msg-meta">Agente · ' + escapeHtml(formatDate(message.createdAt, true)) + '</div>' +
      '</article>';
  }

  function renderValidation(message) {
    const validation = message.validation || { status: 'pending' };

    if (validation.status === 'saved') {
      return '<div class="validation is-saved">' +
        '<div class="validation-title"><span class="check">✓</span> Guardada en Recetas</div>' +
        '<button class="btn btn-ghost btn-small" data-action="go-recipes" type="button">Ver en Recetas</button>' +
        '</div>';
    }

    if (validation.status === 'superseded') {
      return '<div class="validation is-muted">Se pidió una mejora de esta versión. Valida la nueva receta que aparece debajo.</div>';
    }

    const feedbackOpen = state.feedbackOpen === message.id;
    const draft = state.feedbackDrafts[message.id] || '';
    const saveChoiceOpen = state.saveChoiceFor === message.id && state.reopen;

    let saveChoice = '';
    if (saveChoiceOpen) {
      const currentRecipe = findRecipe(state.reopen.recipeId);
      saveChoice = '<div class="save-choice">' +
        '<p>Esta receta se abrió desde «' + escapeHtml(currentRecipe ? currentRecipe.title : 'receta guardada') + '». ¿Qué quieres hacer?</p>' +
        '<div class="save-choice-actions">' +
        '<button class="btn btn-primary btn-small" data-action="save-update" data-id="' + escapeHtml(message.id) + '" type="button">Actualizar existente</button>' +
        '<button class="btn btn-ghost btn-small" data-action="save-new" data-id="' + escapeHtml(message.id) + '" type="button">Guardar como nueva</button>' +
        '</div></div>';
    }

    const feedbackForm = feedbackOpen
      ? '<form class="feedback-form" data-feedback-form="' + escapeHtml(message.id) + '">' +
        '<label>¿Qué falló o cómo se puede mejorar en la máquina?</label>' +
        '<textarea data-feedback-input="' + escapeHtml(message.id) + '" rows="3" placeholder="Ej. la masa quedó muy líquida; bajar a 400 g de harina y amasar 45 s...">' + escapeHtml(draft) + '</textarea>' +
        '<div class="feedback-actions">' +
        '<button class="btn btn-ghost btn-small" data-action="feedback-cancel" data-id="' + escapeHtml(message.id) + '" type="button">Cancelar</button>' +
        '<button class="btn btn-primary btn-small" type="submit">Enviar mejora</button>' +
        '</div></form>'
      : '';

    return '<div class="validation">' +
      '<div class="validation-title">¿Ha sido exitosa esta adaptación de receta?</div>' +
      '<div class="validation-actions">' +
      '<button class="btn btn-primary btn-small" data-action="validate-yes" data-id="' + escapeHtml(message.id) + '" type="button">Sí, guárdala</button>' +
      '<button class="btn btn-ghost btn-small" data-action="validate-no" data-id="' + escapeHtml(message.id) + '" type="button">No, mejorar</button>' +
      '</div>' +
      saveChoice +
      feedbackForm +
      '</div>';
  }

  function renderChat() {
    const box = $('#chatMessages');
    if (!box) return;

    if (!state.chat.length && !state.busy) {
      box.innerHTML = emptyChatHTML();
    } else {
      let html = state.chat.map(renderMessage).join('');
      if (state.busy) {
        html += '<div class="typing"><span class="typing-dots"><span></span><span></span><span></span></span> El agente está adaptando la receta...</div>';
      }
      box.innerHTML = html;
    }

    renderReopenBanner();
    updateComposerState();

    requestAnimationFrame(() => {
      box.scrollTop = box.scrollHeight;
    });
  }

  /* ---------------------------------------------------------------------------
     Render: recetas
  --------------------------------------------------------------------------- */

  function filteredRecipes() {
    const query = norm(state.filters.q);
    return state.recipes.filter((recipe) => {
      if (state.filters.methods.length && !state.filters.methods.some((method) => recipe.methods.includes(method))) return false;
      if (state.filters.accessories.length && !state.filters.accessories.some((accessory) => recipe.accessories.includes(accessory))) return false;
      if (state.filters.origin === 'guardadas' && recipe.iterated) return false;
      if (state.filters.origin === 'iteradas' && !recipe.iterated) return false;
      if (query) {
        const haystack = norm([
          recipe.title,
          recipe.total,
          recipe.batches,
          recipe.notes,
          ...(recipe.ingredients || []),
          ...(recipe.parameters || []),
          ...(recipe.steps || []),
          ...(recipe.warnings || []),
          ...(recipe.methods || []),
          ...(recipe.accessories || [])
        ].join(' '));
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }

  function renderFilters() {
    const container = $('#recipeFilters');
    if (!container) return;

    const groups = [
      { title: 'Método / función', type: 'methods', values: METHODS },
      { title: 'Accesorio principal', type: 'accessories', values: ACCESSORIES },
      {
        title: 'Estado / origen',
        type: 'origin',
        values: [
          { value: 'all', label: 'Todas' },
          { value: 'guardadas', label: 'Guardadas' },
          { value: 'iteradas', label: 'Con mejoras iteradas' }
        ]
      }
    ];

    container.innerHTML = groups.map((group) => {
      const chips = group.values.map((entry) => {
        const value = typeof entry === 'string' ? entry : entry.value;
        const label = typeof entry === 'string' ? entry : entry.label;
        let active = false;
        if (group.type === 'methods') active = state.filters.methods.includes(value);
        else if (group.type === 'accessories') active = state.filters.accessories.includes(value);
        else active = state.filters.origin === value;
        return '<button class="filter-chip' + (active ? ' is-active' : '') + '" data-action="toggle-filter" data-filter-type="' + group.type + '" data-filter-value="' + escapeHtml(value) + '" type="button">' + escapeHtml(label) + '</button>';
      }).join('');
      return '<div class="filter-group"><span class="filter-label">' + escapeHtml(group.title) + '</span><div class="chip-row">' + chips + '</div></div>';
    }).join('');
  }

  function recipeCardHTML(recipe) {
    const methods = (recipe.methods || []).map((method) => '<span class="chip">' + escapeHtml(method) + '</span>').join('');
    const accessories = (recipe.accessories || []).map((accessory) => '<span class="chip chip-teal">' + escapeHtml(accessory) + '</span>').join('');
    const batches = recipe.batches ? '<span class="chip chip-amber">' + escapeHtml(recipe.batches) + '</span>' : '';
    const parameterSummary = (recipe.parameters || []).slice(0, 2).join(' · ');
    const summary = [recipe.total, parameterSummary].filter(Boolean).join(' · ') ||
      ((recipe.ingredients || []).length + ' ingredientes · ' + (recipe.steps || []).length + ' pasos');
    return '<article class="recipe-card" data-recipe-card="' + escapeHtml(recipe.id) + '">' +
      '<div class="recipe-card-top"><div class="recipe-badges">' +
      (recipe.iterated ? '<span class="mini-badge is-iter">Con mejoras</span>' : '<span class="mini-badge is-ok">Validada</span>') +
      ((recipe.iterations || 0) > 0 ? '<span class="mini-badge">' + recipe.iterations + ' iteración' + (recipe.iterations === 1 ? '' : 'es') + '</span>' : '') +
      '</div></div>' +
      '<h3>' + escapeHtml(recipe.title) + '</h3>' +
      '<div class="recipe-meta">Guardada el ' + escapeHtml(formatDate(recipe.createdAt)) + '</div>' +
      '<div class="chip-row">' + methods + accessories + batches + '</div>' +
      '<p class="recipe-summary">' + escapeHtml(summary) + '</p>' +
      '<div class="recipe-card-foot">' +
      '<button class="btn btn-ghost btn-small" data-action="open-recipe" data-id="' + escapeHtml(recipe.id) + '" type="button">Ver detalle</button>' +
      '<button class="btn btn-primary btn-small" data-action="reopen-recipe" data-id="' + escapeHtml(recipe.id) + '" type="button">Reabrir en chat</button>' +
      '</div></article>';
  }

  function renderRecipes() {
    renderFilters();
    const grid = $('#recipeGrid');
    const count = $('#recipesResultsCount');
    if (!grid) return;

    const filtered = filteredRecipes();
    if (count) {
      count.textContent = filtered.length + ' de ' + state.recipes.length + ' receta' + (state.recipes.length === 1 ? '' : 's');
    }

    if (!state.recipes.length) {
      grid.innerHTML = '<div class="empty-state card">' +
        '<h3>Aún no hay recetas guardadas</h3>' +
        '<p>Ve a Conversación, pide una adaptación y pulsa «Sí, guárdala» cuando el resultado te convenza.</p>' +
        '<button class="btn btn-primary" data-action="switch-view" data-view="chat" type="button">Ir a Conversación</button>' +
        '</div>';
      return;
    }

    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state card">' +
        '<h3>No hay recetas que coincidan</h3>' +
        '<p>Prueba con otra búsqueda o limpia los filtros activos.</p>' +
        '<button class="btn btn-ghost" data-action="clear-filters" type="button">Limpiar filtros</button>' +
        '</div>';
      return;
    }

    grid.innerHTML = filtered.map(recipeCardHTML).join('');
  }

  function renderRecipeDetail() {
    const container = $('#recipeDetail');
    const dialog = $('#recipeDialog');
    if (!container || !dialog) return;
    const recipe = findRecipe(state.openRecipeId);
    if (!recipe) {
      container.innerHTML = '';
      if (dialog.open) dialog.close();
      return;
    }

    const limits = analyzeLimits(recipeAnalysisText(recipe));
    const methods = (recipe.methods || []).map((method) => '<span class="chip chip-accent">' + escapeHtml(method) + '</span>').join('');
    const accessories = (recipe.accessories || []).map((accessory) => '<span class="chip chip-teal">' + escapeHtml(accessory) + '</span>').join('');
    const ingredients = (recipe.ingredients || []).length
      ? '<ul>' + recipe.ingredients.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>'
      : '<p class="muted">No especificado.</p>';
    const parameters = (recipe.parameters || []).length
      ? '<ul>' + recipe.parameters.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>'
      : '<p class="muted">No especificado.</p>';
    const steps = (recipe.steps || []).length
      ? '<ol>' + recipe.steps.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ol>'
      : '<p class="muted">No especificado.</p>';
    const warnings = (recipe.warnings || []).length
      ? '<ul>' + recipe.warnings.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>'
      : '<p class="muted">No especificado.</p>';

    container.innerHTML = '<div class="modal-head">' +
      '<div><span class="eyebrow">' + (recipe.iterated ? 'Con mejoras iteradas' : 'Receta validada') + '</span>' +
      '<h2 id="recipeDialogTitle">' + escapeHtml(recipe.title) + '</h2>' +
      '<p class="modal-sub">Guardada el ' + escapeHtml(formatDate(recipe.createdAt, true)) +
      (recipe.updatedAt && recipe.updatedAt !== recipe.createdAt ? ' · Actualizada el ' + escapeHtml(formatDate(recipe.updatedAt, true)) : '') +
      '</p></div>' +
      '<button class="icon-btn" data-action="close-recipe" type="button" aria-label="Cerrar">×</button>' +
      '</div>' +
      '<div class="chip-row">' + methods + accessories + (recipe.batches ? '<span class="chip chip-amber">' + escapeHtml(recipe.batches) + '</span>' : '') + '</div>' +
      limitAlertHTML(limits) +
      '<div class="detail-grid">' +
      '<div class="detail-box"><div class="detail-section"><h3>Adaptación y cantidades</h3><p>' + escapeHtml(recipe.total || 'No especificado') + '</p>' +
      (recipe.batches ? '<p><strong>Tandas:</strong> ' + escapeHtml(recipe.batches) + '</p>' : '') + '</div></div>' +
      '<div class="detail-box"><div class="detail-section"><h3>Parámetros de máquina</h3>' + parameters + '</div></div>' +
      '</div>' +
      '<div class="detail-section"><h3>Ingredientes</h3>' + ingredients + '</div>' +
      '<div class="detail-section"><h3>Paso a paso</h3>' + steps + '</div>' +
      '<div class="detail-section"><h3>Límites y advertencias</h3>' + warnings + '</div>' +
      '<div class="detail-section"><h3>Notas</h3><textarea id="recipeNotes" rows="3" placeholder="Añade tus notas personales...">' + escapeHtml(recipe.notes || '') + '</textarea>' +
      '<div class="notes-actions"><button class="btn btn-ghost btn-small" data-action="save-notes" type="button">Guardar notas</button></div></div>' +
      '<div class="modal-actions">' +
      '<button class="btn btn-primary" data-action="reopen-recipe" data-id="' + escapeHtml(recipe.id) + '" type="button">Reabrir en chat</button>' +
      '<button class="btn btn-danger-ghost" data-action="delete-recipe" data-id="' + escapeHtml(recipe.id) + '" type="button">Eliminar</button>' +
      '<button class="btn btn-ghost" data-action="close-recipe" type="button">Cerrar</button>' +
      '</div>';

    if (!dialog.open) dialog.showModal();
  }

  /* ---------------------------------------------------------------------------
     Render: aprendizajes
  --------------------------------------------------------------------------- */

  function renderMemoryPreview() {
    const container = $('#memoryPreview');
    if (!container) return;
    if (!state.memory.length) {
      container.innerHTML = '<p class="memory-empty">Aún no hay reglas. Valida una receta con «No, mejorar» para crear la primera.</p>';
      return;
    }
    container.innerHTML = state.memory.slice(0, 3).map((rule) =>
      '<div class="memory-mini">' + escapeHtml(rule.text) + '</div>'
    ).join('');
  }

  function renderMemory() {
    const list = $('#memoryList');
    if (!list) return;

    if (!state.memory.length) {
      list.innerHTML = '<div class="empty-state card">' +
        '<h3>Todavía no hay aprendizajes</h3>' +
        '<p>Cada vez que corrijas una receta con «No, mejorar», el agente extraerá una regla general y la guardará aquí.</p>' +
        '<button class="btn btn-ghost" data-action="switch-view" data-view="chat" type="button">Ir a Conversación</button>' +
        '</div>';
      return;
    }

    list.innerHTML = state.memory.map((rule, index) => {
      const isEditing = state.editingMemoryId === rule.id;
      const body = isEditing
        ? '<textarea id="memoryEditInput" rows="4">' + escapeHtml(rule.text) + '</textarea>' +
          '<div class="memory-edit-actions">' +
          '<button class="btn btn-ghost btn-small" data-action="cancel-memory" type="button">Cancelar</button>' +
          '<button class="btn btn-primary btn-small" data-action="save-memory" data-id="' + escapeHtml(rule.id) + '" type="button">Guardar</button>' +
          '</div>'
        : '<p class="memory-text">' + escapeHtml(rule.text) + '</p>' +
          '<div class="memory-foot"><span class="memory-source">' + escapeHtml(rule.source || 'Aprendizaje') + '</span>' +
          '<div class="memory-actions">' +
          '<button class="btn btn-ghost btn-small" data-action="edit-memory" data-id="' + escapeHtml(rule.id) + '" type="button">Editar</button>' +
          '<button class="btn btn-danger-ghost btn-small" data-action="delete-memory" data-id="' + escapeHtml(rule.id) + '" type="button">Eliminar</button>' +
          '</div></div>';
      return '<article class="memory-item card" data-memory-id="' + escapeHtml(rule.id) + '">' +
        '<div class="memory-item-head"><span class="memory-index">Regla #' + (index + 1) + '</span><span class="memory-date">' + escapeHtml(formatDate(rule.createdAt)) + '</span></div>' +
        body + '</article>';
    }).join('');
  }

  /* ---------------------------------------------------------------------------
     Flujo del chat
  --------------------------------------------------------------------------- */

  function addErrorMessage(message) {
    state.chat.push({
      id: uid(),
      role: 'error',
      content: message,
      createdAt: new Date().toISOString()
    });
  }

  async function requestAgent(options = {}) {
    state.busy = true;
    state.feedbackOpen = null;
    state.saveChoiceFor = null;
    renderChat();

    try {
      const history = state.chat
        .filter((message) => message.role === 'user' || message.role === 'assistant')
        .map((message) => ({ role: message.role, content: message.content }));

      const raw = await callAgent(history, {
        feedback: Boolean(options.feedback),
        reopenRecipe: state.reopen ? findRecipe(state.reopen.recipeId) : null
      });

      const parsed = parseAgentResponse(raw);
      let recipe = parsed.recipe;
      if (recipe) {
        recipe.raw = parsed.clean;
        if (options.feedback) {
          recipe.iterated = true;
          recipe.iterations = Math.max(1, (options.previousRecipe && options.previousRecipe.iterations ? options.previousRecipe.iterations : 0) + 1);
        }
      }

      let learningRule = '';
      if (options.feedback) {
        learningRule = parsed.rule || ('Corrección aplicada: ' + String(options.feedbackText || '').trim());
        const previousTitle = options.previousRecipe && options.previousRecipe.title
          ? options.previousRecipe.title
          : 'receta anterior';
        addMemoryRule(learningRule, 'Mejora de «' + previousTitle + '»');
      }

      state.chat.push({
        id: uid(),
        role: 'assistant',
        content: parsed.clean || raw,
        createdAt: new Date().toISOString(),
        recipe: recipe || null,
        isRecipe: Boolean(recipe),
        learningRule,
        validation: recipe ? { status: 'pending' } : null
      });
    } catch (error) {
      addErrorMessage(formatApiError(error));
    } finally {
      state.busy = false;
      saveChat();
      renderAll();
    }
  }

  async function sendUserMessage(text, options = {}) {
    if (state.busy) return;
    const clean = String(text || '').trim();
    if (!clean) return;

    if (!hasApi()) {
      openSettings();
      toast('Configura primero el Endpoint, la API Key y el modelo.', 'error');
      return;
    }

    if (options.feedbackFor) {
      const previous = state.chat.find((message) => message.id === options.feedbackFor);
      if (previous) {
        previous.validation = { status: 'superseded' };
        options.previousRecipe = previous.recipe || null;
      }
      options.feedback = true;
      options.feedbackText = clean;
    }

    state.chat.push({
      id: uid(),
      role: 'user',
      content: clean,
      createdAt: new Date().toISOString(),
      kind: options.kind || 'normal'
    });

    state.feedbackOpen = null;
    state.feedbackDrafts = {};
    saveChat();
    await requestAgent(options);
  }

  function saveRecipeFromMessage(messageId, mode) {
    const message = state.chat.find((item) => item.id === messageId);
    if (!message || !message.recipe) {
      toast('No se pudo extraer la receta de esta respuesta.', 'error');
      return;
    }

    const now = new Date().toISOString();
    const recipe = message.recipe;

    if (mode === 'update' && state.reopen) {
      const existing = findRecipe(state.reopen.recipeId);
      if (existing) {
        existing.title = recipe.title || existing.title;
        existing.total = recipe.total || existing.total;
        existing.batches = recipe.batches || existing.batches;
        existing.ingredients = recipe.ingredients.length ? recipe.ingredients : existing.ingredients;
        existing.parameters = recipe.parameters.length ? recipe.parameters : existing.parameters;
        existing.steps = recipe.steps.length ? recipe.steps : existing.steps;
        existing.warnings = recipe.warnings.length ? recipe.warnings : existing.warnings;
        existing.methods = recipe.methods.length ? recipe.methods : existing.methods;
        existing.accessories = recipe.accessories.length ? recipe.accessories : existing.accessories;
        existing.raw = recipe.raw || existing.raw;
        existing.iterated = true;
        existing.iterations = Math.max(existing.iterations || 0, recipe.iterations || 0, 1);
        existing.updatedAt = now;

        message.validation = { status: 'saved', savedRecipeId: existing.id };
        state.reopen = null;
        saveReopen();
        saveRecipes();
        saveChat();
        renderAll();
        toast('Receta actualizada en Recetas.', 'ok');
        return;
      }
    }

    const newRecipe = {
      id: uid(),
      title: recipe.title || 'Receta adaptada',
      createdAt: now,
      updatedAt: now,
      total: recipe.total || '',
      batches: recipe.batches || '',
      ingredients: recipe.ingredients || [],
      parameters: recipe.parameters || [],
      steps: recipe.steps || [],
      warnings: recipe.warnings || [],
      methods: recipe.methods || [],
      accessories: recipe.accessories || [],
      iterated: Boolean(recipe.iterated || recipe.iterations),
      iterations: recipe.iterations || (recipe.iterated ? 1 : 0),
      notes: '',
      raw: recipe.raw || message.content || ''
    };

    state.recipes.unshift(newRecipe);
    message.validation = { status: 'saved', savedRecipeId: newRecipe.id };
    state.reopen = null;
    saveReopen();
    saveRecipes();
    saveChat();
    renderAll();
    toast('Receta guardada en Recetas.', 'ok');
  }

  /* ---------------------------------------------------------------------------
     Ajustes API
  --------------------------------------------------------------------------- */

  function updatePresetButtons() {
    const endpoint = $('#settingEndpoint');
    const provider = endpoint ? detectProvider(endpoint.value) : state.settings.provider;
    $$('.preset-btn').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.preset === provider);
    });
  }

  function fillSettingsForm() {
    const endpoint = $('#settingEndpoint');
    const apiKey = $('#settingApiKey');
    const model = $('#settingModel');
    if (endpoint) endpoint.value = state.settings.endpoint || '';
    if (apiKey) {
      apiKey.value = state.settings.apiKey || '';
      apiKey.type = 'password';
    }
    if (model) model.value = state.settings.model || '';
    const toggle = $('[data-action="toggle-key"]');
    if (toggle) toggle.textContent = 'Mostrar';
    const result = $('#settingsTestResult');
    if (result) {
      result.textContent = '';
      result.className = 'settings-note';
    }
    updatePresetButtons();
  }

  function openSettings() {
    const dialog = $('#settingsDialog');
    if (!dialog) return;
    fillSettingsForm();
    if (!dialog.open) dialog.showModal();
  }

  function closeSettings() {
    const dialog = $('#settingsDialog');
    if (dialog && dialog.open) dialog.close();
  }

  function setSettingsMessage(message, type) {
    const result = $('#settingsTestResult');
    if (!result) return;
    result.textContent = message;
    result.className = 'settings-note' + (type ? ' is-' + type : '');
  }

  function readSettingsForm() {
    return {
      endpoint: ($('#settingEndpoint') ? $('#settingEndpoint').value : '').trim(),
      apiKey: ($('#settingApiKey') ? $('#settingApiKey').value : '').trim(),
      model: ($('#settingModel') ? $('#settingModel').value : '').trim()
    };
  }

  function applyPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;
    const endpoint = $('#settingEndpoint');
    const model = $('#settingModel');
    if (endpoint) endpoint.value = preset.endpoint;
    if (model) model.value = preset.model;
    updatePresetButtons();
    if (name !== 'custom' && endpoint) endpoint.focus();
  }

  function handleSaveSettings(event) {
    event.preventDefault();
    const values = readSettingsForm();
    if (!values.endpoint || !values.apiKey || !values.model) {
      setSettingsMessage('Completa Endpoint URL, API Key y Model Name.', 'error');
      return;
    }
    try {
      new URL(values.endpoint);
    } catch (error) {
      setSettingsMessage('El Endpoint URL no es válido.', 'error');
      return;
    }
    state.settings = {
      endpoint: values.endpoint,
      apiKey: values.apiKey,
      model: values.model,
      provider: detectProvider(values.endpoint)
    };
    saveSettings();
    closeSettings();
    renderApiChip();
    updateComposerState();
    renderChat();
    toast('Ajustes API guardados.', 'ok');
  }

  async function handleTestApi() {
    const values = readSettingsForm();
    if (!values.endpoint || !values.apiKey || !values.model) {
      setSettingsMessage('Completa los tres campos antes de probar.', 'error');
      return;
    }
    try {
      new URL(values.endpoint);
    } catch (error) {
      setSettingsMessage('El Endpoint URL no es válido.', 'error');
      return;
    }
    setSettingsMessage('Probando conexión...', 'pending');
    try {
      const content = await testConnection(values);
      setSettingsMessage('Conexión correcta. Respuesta del modelo: ' + content.slice(0, 100), 'ok');
    } catch (error) {
      setSettingsMessage(formatApiError(error), 'error');
    }
  }

  /* ---------------------------------------------------------------------------
     Exportar / importar
  --------------------------------------------------------------------------- */

  function exportData() {
    const payload = {
      app: 'Monsieur Cuisine Compact',
      version: 1,
      exportedAt: new Date().toISOString(),
      recipes: state.recipes,
      memory: state.memory
    };
    const date = new Date().toISOString().slice(0, 10);
    downloadFile('mc-compact-backup-' + date + '.json', JSON.stringify(payload, null, 2));
    toast('Copia de seguridad exportada. No incluye la API Key.', 'ok');
  }

  async function importDataFromFile(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      let recipes = [];
      let memory = [];
      if (Array.isArray(data)) {
        recipes = data;
      } else if (data && typeof data === 'object') {
        recipes = Array.isArray(data.recipes) ? data.recipes : [];
        memory = Array.isArray(data.memory) ? data.memory : [];
      }
      if (!recipes.length && !memory.length) {
        throw new Error('El archivo no contiene recetas ni aprendizajes reconocibles.');
      }
      const confirmed = window.confirm('Se fusionarán ' + recipes.length + ' receta(s) y ' + memory.length + ' aprendizaje(s). ¿Continuar?');
      if (!confirmed) return;

      let addedRecipes = 0;
      let addedMemory = 0;

      recipes.forEach((rawRecipe) => {
        const recipe = normalizeStoredRecipe(rawRecipe);
        if (!recipe) return;
        const index = state.recipes.findIndex((item) => item.id === recipe.id);
        if (index >= 0) state.recipes[index] = recipe;
        else {
          state.recipes.unshift(recipe);
          addedRecipes += 1;
        }
      });

      memory.forEach((rawRule) => {
        if (!rawRule || !rawRule.text) return;
        const rule = {
          id: rawRule.id || uid(),
          text: String(rawRule.text).trim(),
          createdAt: rawRule.createdAt || new Date().toISOString(),
          source: rawRule.source || 'Importado'
        };
        const index = state.memory.findIndex((item) => item.id === rule.id);
        if (index >= 0) state.memory[index] = rule;
        else {
          state.memory.unshift(rule);
          addedMemory += 1;
        }
      });

      saveRecipes();
      saveMemory();
      renderAll();
      toast('Importación completada: ' + addedRecipes + ' recetas y ' + addedMemory + ' aprendizajes nuevos.', 'ok');
    } catch (error) {
      toast(error && error.message ? error.message : 'No se pudo importar el archivo.', 'error');
    } finally {
      const input = $('#importFile');
      if (input) input.value = '';
    }
  }

  /* ---------------------------------------------------------------------------
     Navegación y utilidades de UI
  --------------------------------------------------------------------------- */

  function switchView(view) {
    const target = ['chat', 'recipes', 'learning'].includes(view) ? view : 'chat';
    state.view = target;
    $$('.view').forEach((section) => section.classList.toggle('is-active', section.dataset.viewPanel === target));
    $$('.tab').forEach((tab) => tab.classList.toggle('is-active', tab.dataset.view === target));
    if (target === 'recipes') renderRecipes();
    if (target === 'learning') renderMemory();
    if (target === 'chat') {
      renderChat();
      const input = $('#composerInput');
      if (input && window.innerWidth > 700) input.focus();
    }
  }

  function reopenRecipe(id) {
    const recipe = findRecipe(id);
    if (!recipe) return;
    state.reopen = { recipeId: recipe.id, title: recipe.title, openedAt: new Date().toISOString() };
    saveReopen();
    const dialog = $('#recipeDialog');
    if (dialog && dialog.open) dialog.close();
    switchView('chat');
    const input = $('#composerInput');
    if (input) {
      input.value = 'Quiero ajustar esta receta guardada: «' + recipe.title + '».\n\nCambios que quiero: ';
      resizeComposer();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    renderChat();
    toast('Receta cargada en el chat. Añade los cambios que quieras.', 'ok');
  }

  function clearReopen() {
    state.reopen = null;
    saveReopen();
    renderReopenBanner();
    renderChat();
  }

  function openRecipe(id) {
    state.openRecipeId = id;
    renderRecipeDetail();
  }

  function closeRecipe() {
    const dialog = $('#recipeDialog');
    if (dialog && dialog.open) dialog.close();
    state.openRecipeId = null;
  }

  function resizeComposer() {
    const input = $('#composerInput');
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 190) + 'px';
  }

  function clearChat() {
    if (!state.chat.length) return;
    if (!window.confirm('¿Vaciar la conversación actual? Las recetas y los aprendizajes guardados no se borrarán.')) return;
    state.chat = [];
    state.feedbackOpen = null;
    state.feedbackDrafts = {};
    state.saveChoiceFor = null;
    saveChat();
    renderChat();
    renderNavCounts();
    toast('Conversación vaciada.', 'ok');
  }

  /* ---------------------------------------------------------------------------
     Eventos
  --------------------------------------------------------------------------- */

  function handleClick(event) {
    const actionElement = event.target.closest('[data-action]');
    if (!actionElement) return;
    const action = actionElement.dataset.action;
    if (!action) return;

    if (action !== 'toggle-key') event.preventDefault();

    switch (action) {
      case 'switch-view':
        switchView(actionElement.dataset.view);
        break;
      case 'open-settings':
        openSettings();
        break;
      case 'close-settings':
        closeSettings();
        break;
      case 'toggle-key': {
        const input = $('#settingApiKey');
        if (input) {
          const show = input.type === 'password';
          input.type = show ? 'text' : 'password';
          actionElement.textContent = show ? 'Ocultar' : 'Mostrar';
        }
        break;
      }
      case 'preset':
        applyPreset(actionElement.dataset.preset);
        break;
      case 'test-api':
        handleTestApi();
        break;
      case 'clear-chat':
        clearChat();
        break;
      case 'use-example': {
        const input = $('#composerInput');
        if (input) {
          input.value = actionElement.dataset.example || '';
          resizeComposer();
          input.focus();
        }
        break;
      }
      case 'validate-yes': {
        const messageId = actionElement.dataset.id;
        if (state.reopen) {
          state.saveChoiceFor = messageId;
          renderChat();
        } else {
          saveRecipeFromMessage(messageId, 'new');
        }
        break;
      }
      case 'validate-no':
        state.feedbackOpen = state.feedbackOpen === actionElement.dataset.id ? null : actionElement.dataset.id;
        state.saveChoiceFor = null;
        renderChat();
        break;
      case 'feedback-cancel':
        state.feedbackOpen = null;
        renderChat();
        break;
      case 'save-new':
        saveRecipeFromMessage(actionElement.dataset.id, 'new');
        break;
      case 'save-update':
        saveRecipeFromMessage(actionElement.dataset.id, 'update');
        break;
      case 'go-recipes':
        switchView('recipes');
        break;
      case 'open-recipe':
        openRecipe(actionElement.dataset.id);
        break;
      case 'close-recipe':
        closeRecipe();
        break;
      case 'reopen-recipe':
        reopenRecipe(actionElement.dataset.id);
        break;
      case 'delete-recipe': {
        const recipe = findRecipe(actionElement.dataset.id);
        if (!recipe) break;
        if (!window.confirm('¿Eliminar «' + recipe.title + '» de tus recetas guardadas?')) break;
        state.recipes = state.recipes.filter((item) => item.id !== recipe.id);
        if (state.reopen && state.reopen.recipeId === recipe.id) {
          state.reopen = null;
          saveReopen();
        }
        saveRecipes();
        closeRecipe();
        renderAll();
        toast('Receta eliminada.', 'ok');
        break;
      }
      case 'save-notes': {
        const recipe = findRecipe(state.openRecipeId);
        const textarea = $('#recipeNotes');
        if (!recipe || !textarea) break;
        recipe.notes = textarea.value.trim();
        recipe.updatedAt = new Date().toISOString();
        saveRecipes();
        renderRecipes();
        toast('Notas guardadas.', 'ok');
        break;
      }
      case 'clear-filters':
        state.filters = { q: '', methods: [], accessories: [], origin: 'all' };
        {
          const search = $('#recipeSearch');
          if (search) search.value = '';
        }
        renderRecipes();
        break;
      case 'toggle-filter': {
        const type = actionElement.dataset.filterType;
        const value = actionElement.dataset.filterValue;
        if (type === 'methods') {
          state.filters.methods = state.filters.methods.includes(value)
            ? state.filters.methods.filter((item) => item !== value)
            : state.filters.methods.concat(value);
        } else if (type === 'accessories') {
          state.filters.accessories = state.filters.accessories.includes(value)
            ? state.filters.accessories.filter((item) => item !== value)
            : state.filters.accessories.concat(value);
        } else if (type === 'origin') {
          state.filters.origin = value;
        }
        renderRecipes();
        break;
      }
      case 'add-memory':
        break;
      case 'edit-memory':
        state.editingMemoryId = actionElement.dataset.id;
        renderMemory();
        break;
      case 'cancel-memory':
        state.editingMemoryId = null;
        renderMemory();
        break;
      case 'save-memory': {
        const rule = state.memory.find((item) => item.id === actionElement.dataset.id);
        const textarea = $('#memoryEditInput');
        if (!rule || !textarea) break;
        const text = textarea.value.trim();
        if (!text) {
          toast('La regla no puede estar vacía.', 'error');
          break;
        }
        rule.text = text;
        state.editingMemoryId = null;
        saveMemory();
        renderMemory();
        renderMemoryPreview();
        renderNavCounts();
        toast('Aprendizaje actualizado.', 'ok');
        break;
      }
      case 'delete-memory': {
        const rule = state.memory.find((item) => item.id === actionElement.dataset.id);
        if (!rule) break;
        if (!window.confirm('¿Eliminar esta regla de aprendizaje?')) break;
        state.memory = state.memory.filter((item) => item.id !== rule.id);
        state.editingMemoryId = null;
        saveMemory();
        renderMemory();
        renderMemoryPreview();
        renderNavCounts();
        toast('Aprendizaje eliminado.', 'ok');
        break;
      }
      case 'export-data':
        exportData();
        break;
      case 'import-data': {
        const input = $('#importFile');
        if (input) input.click();
        break;
      }
      case 'clear-reopen':
        clearReopen();
        break;
      default:
        break;
    }
  }

  function handleSubmit(event) {
    const form = event.target;

    if (form.id === 'composerForm') {
      event.preventDefault();
      const input = $('#composerInput');
      if (!input) return;
      const text = input.value;
      if (!text.trim()) return;
      input.value = '';
      resizeComposer();
      sendUserMessage(text);
      return;
    }

    if (form.id === 'settingsForm') {
      handleSaveSettings(event);
      return;
    }

    if (form.id === 'addMemoryForm') {
      event.preventDefault();
      const input = $('#newMemoryInput');
      if (!input) return;
      const text = input.value.trim();
      if (!text) {
        toast('Escribe una regla antes de añadirla.', 'error');
        return;
      }
      addMemoryRule(text, 'Regla manual');
      input.value = '';
      renderMemory();
      renderMemoryPreview();
      renderNavCounts();
      toast('Regla añadida a la memoria.', 'ok');
      return;
    }

    const feedbackForm = form.closest ? form.closest('[data-feedback-form]') : null;
    if (feedbackForm) {
      event.preventDefault();
      const messageId = feedbackForm.dataset.feedbackForm;
      const textarea = feedbackForm.querySelector('[data-feedback-input]');
      const feedback = textarea ? textarea.value.trim() : '';
      if (!feedback) {
        toast('Escribe qué falló o cómo se puede mejorar.', 'error');
        return;
      }
      sendUserMessage(feedback, { kind: 'feedback', feedbackFor: messageId });
    }
  }

  function handleInput(event) {
    const target = event.target;
    if (target.id === 'composerInput') {
      resizeComposer();
      return;
    }
    if (target.id === 'recipeSearch') {
      state.filters.q = target.value;
      renderRecipes();
      return;
    }
    if (target.matches && target.matches('[data-feedback-input]')) {
      state.feedbackDrafts[target.dataset.feedbackInput] = target.value;
    }
  }

  function handleKeydown(event) {
    const target = event.target;
    if (target.id === 'composerInput' && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      const form = $('#composerForm');
      if (form) form.requestSubmit();
    }
    if (target.id === 'recipeSearch' && event.key === 'Escape') {
      target.value = '';
      state.filters.q = '';
      renderRecipes();
    }
  }

  function handleDialogClick(event) {
    const dialog = event.target;
    if (dialog === $('#settingsDialog') || dialog === $('#recipeDialog')) {
      dialog.close();
    }
  }

  function init() {
    document.addEventListener('click', handleClick);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('input', handleInput);
    document.addEventListener('keydown', handleKeydown);

    const settingsDialog = $('#settingsDialog');
    const recipeDialog = $('#recipeDialog');
    if (settingsDialog) settingsDialog.addEventListener('click', handleDialogClick);
    if (recipeDialog) {
      recipeDialog.addEventListener('click', handleDialogClick);
      recipeDialog.addEventListener('close', () => {
        state.openRecipeId = null;
      });
    }

    const importFile = $('#importFile');
    if (importFile) {
      importFile.addEventListener('change', (event) => {
        const file = event.target.files && event.target.files[0];
        importDataFromFile(file);
      });
    }

    resizeComposer();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
