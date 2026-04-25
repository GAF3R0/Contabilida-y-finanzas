/**
 * CHATBOT NIF - AGAPE, S.A. DE C.V.
 * Motor de respuestas basado en intenciones (similar a Dialogflow)
 * Alumno: Erick Gamaliel Fuentes Rodriguez
 */

// ─── BASE DE CONOCIMIENTO NIF ────────────────────────────────────────────────
const KNOWLEDGE_BASE = [
  // ── ¿Qué son las NIF? ────────────────────────────────────────────────────
  {
    intent: "definicion_nif",
    patterns: [
      "que son las nif", "qué son las nif", "define nif", "definicion de nif",
      "que es nif", "qué es nif", "significado nif", "nif significado",
      "normas de informacion financiera", "normas de información financiera",
      "para que sirven las nif", "para qué sirven"
    ],
    response: `📘 **Normas de Información Financiera (NIF)**\n\nLas NIF son el conjunto de pronunciamientos normativos, conceptuales y particulares que regulan la información contenida en los estados financieros y sus notas en México.\n\nSon emitidas por el **CINIF** (Consejo Mexicano de Normas de Información Financiera) y tienen como objetivo que la información financiera sea:\n• ✅ Comparable\n• ✅ Confiable\n• ✅ Relevante\n• ✅ Comprensible`
  },

  // ── CINIF ────────────────────────────────────────────────────────────────
  {
    intent: "cinif",
    patterns: [
      "cinif", "quien emite las nif", "quién emite las nif",
      "quien crea las nif", "organismo nif", "consejo mexicano",
      "quien publica las nif"
    ],
    response: `🏛️ **CINIF - Consejo Mexicano de Normas de Información Financiera**\n\nEl CINIF es el organismo independiente que emite las NIF en México desde 2002.\n\n**Funciones principales:**\n• Emitir y actualizar las NIF\n• Converger con estándares internacionales (IFRS/NIIF)\n• Difundir las normas contables en México\n\nSu sitio oficial: **cinif.org.mx**`
  },

  // ── Series NIF ───────────────────────────────────────────────────────────
  {
    intent: "series_nif",
    patterns: [
      "series de las nif", "serie a", "serie b", "serie c", "serie d", "serie e",
      "cuantas series", "cuántas series", "tipos de nif", "clasificacion nif",
      "clasificación nif", "series nif", "como se clasifican"
    ],
    response: `📂 **Series de las NIF**\n\nLas NIF se organizan en 5 series:\n\n| Serie | Tipo | Contenido |\n|-------|------|-----------|\n| **A** | Marco Conceptual | Postulados y objetivos de la info. financiera |\n| **B** | Normas aplicables a los EF en su conjunto | Presentación y revelación general |\n| **C** | Normas aplicables a conceptos específicos | Activos, pasivos, capital |\n| **D** | Normas aplicables a problemas específicos | Arrendamientos, impuestos |\n| **E** | Normas aplicables a actividades especializadas | Agricultura, construcción |\n\nActualmente existen más de **50 NIF** vigentes.`
  },

  // ── NIF A-1 ──────────────────────────────────────────────────────────────
  {
    intent: "nif_a1",
    patterns: [
      "nif a-1", "nif a1", "estructura de las nif", "estructura basica",
      "estructura básica"
    ],
    response: `📄 **NIF A-1: Estructura de las Normas de Información Financiera**\n\nEstablece el marco general y la estructura de todo el sistema NIF.\n\n**Establece que las NIF se integran por:**\n1. Marco Conceptual (Serie A)\n2. Normas Particulares (Series B, C, D, E)\n3. Interpretaciones a las NIF (INIF)\n4. Orientaciones a las NIF (ONIF)`
  },

  // ── NIF A-2 Postulados ───────────────────────────────────────────────────
  {
    intent: "postulados",
    patterns: [
      "postulados", "nif a-2", "nif a2", "postulados basicos",
      "postulados básicos", "principios contables", "bases contables",
      "devengado", "entidad economica", "negocio en marcha", "periodo contable",
      "valor historico", "asociacion de costos", "revelacion suficiente",
      "consistencia", "importancia relativa"
    ],
    response: `📐 **NIF A-2: Postulados Básicos**\n\nSon los fundamentos que rigen el reconocimiento contable:\n\n1. **Sustancia económica** - Prevalece el fondo sobre la forma\n2. **Entidad económica** - La empresa es independiente de sus dueños\n3. **Negocio en marcha** - La entidad continuará operando\n4. **Devengación contable** - Se registra cuando ocurre, no cuando se cobra/paga\n5. **Asociación de costos y gastos con ingresos** - Correlación temporal\n6. **Valuación** - Se miden en unidades monetarias\n7. **Dualidad económica** - Activo = Pasivo + Capital\n8. **Consistencia** - Mismos métodos en periodos comparables`
  },

  // ── Características cualitativas (NIF A-4) ───────────────────────────────
  {
    intent: "caracteristicas_cualitativas",
    patterns: [
      "caracteristicas cualitativas", "características cualitativas",
      "nif a-4", "nif a4", "confiabilidad", "relevancia", "comprensibilidad",
      "comparabilidad", "calidad informacion", "calidad de la información"
    ],
    response: `⭐ **NIF A-4: Características Cualitativas de la Información Financiera**\n\n**Primarias (fundamentales):**\n• 🔍 **Confiabilidad** - Verificable, representación fiel, objetiva\n• 💡 **Relevancia** - Útil para tomar decisiones\n\n**Secundarias (de mejora):**\n• 📊 **Comparabilidad** - Permite comparar entre periodos y empresas\n• 📖 **Comprensibilidad** - Clara y entendible para el usuario\n\n**Restricción:** La información debe ser **oportuna** para ser útil.`
  },

  // ── Estados financieros (NIF B-3) ────────────────────────────────────────
  {
    intent: "estados_financieros",
    patterns: [
      "estados financieros", "estado de resultados", "balance general",
      "estado de situacion financiera", "flujos de efectivo",
      "cambios en el capital", "nif b-3", "nif b3", "cuales son los estados",
      "cuáles son los estados", "que estados financieros", "tipos de estados"
    ],
    response: `📊 **Estados Financieros Básicos (NIF B-3)**\n\nConforme a las NIF, los estados financieros básicos son:\n\n1. **Estado de Situación Financiera** (Balance General)\n   → Muestra activos, pasivos y capital al cierre del periodo\n\n2. **Estado de Resultado Integral**\n   → Muestra ingresos, costos, gastos y utilidad/pérdida\n\n3. **Estado de Cambios en el Capital Contable**\n   → Muestra la variación del patrimonio\n\n4. **Estado de Flujos de Efectivo**\n   → Muestra entradas y salidas de efectivo\n\n5. **Notas a los Estados Financieros**\n   → Información complementaria y políticas contables`
  },

  // ── Activos (NIF C-6) ────────────────────────────────────────────────────
  {
    intent: "activos",
    patterns: [
      "activo", "activos", "nif c-6", "activo fijo", "propiedades planta",
      "bienes", "recursos de la empresa"
    ],
    response: `🏢 **Activos conforme a NIF**\n\nUn **activo** es un recurso controlado por la entidad del que se esperan beneficios económicos futuros.\n\n**Clasificación:**\n• **Activo Circulante** - Se convierte en efectivo en menos de 1 año\n  (Caja, bancos, cuentas por cobrar, inventarios)\n• **Activo No Circulante** - Permanece más de 1 año\n  (Inmuebles, maquinaria, equipo, inversiones LP)\n\n**NIF C-6** regula los Inmuebles, Maquinaria y Equipo (activos fijos).`
  },

  // ── Pasivos ──────────────────────────────────────────────────────────────
  {
    intent: "pasivos",
    patterns: [
      "pasivo", "pasivos", "obligaciones", "deudas empresa",
      "nif c-9", "cuentas por pagar", "prestamos"
    ],
    response: `💳 **Pasivos conforme a NIF**\n\nUn **pasivo** es una obligación presente de la entidad que surgirá de eventos pasados y cuya extinción implica una salida de recursos.\n\n**Clasificación:**\n• **Pasivo Circulante** - Vence en menos de 1 año\n  (Proveedores, acreedores, impuestos por pagar)\n• **Pasivo No Circulante** - Vence en más de 1 año\n  (Préstamos bancarios LP, arrendamientos)\n\nLa **NIF C-9** regula las provisiones, contingencias y compromisos.`
  },

  // ── Capital contable ─────────────────────────────────────────────────────
  {
    intent: "capital",
    patterns: [
      "capital", "capital contable", "patrimonio", "nif c-11", "capital social",
      "utilidades retenidas", "aportaciones", "reservas"
    ],
    response: `💰 **Capital Contable conforme a NIF**\n\nEl **capital contable** es la participación residual de los propietarios en los activos de la entidad.\n\n**Ecuación fundamental:**\n> **Activo = Pasivo + Capital**\n\n**Componentes del capital:**\n• Capital aportado (acciones, aportaciones para futuros aumentos)\n• Capital ganado (utilidades retenidas, reservas)\n• Otras partidas de resultado integral (ORI)\n\n**NIF C-11** regula el capital contable.`
  },

  // ── Depreciación ─────────────────────────────────────────────────────────
  {
    intent: "depreciacion",
    patterns: [
      "depreciacion", "depreciación", "depreciar", "vida util",
      "vida útil", "metodo lineal", "método lineal", "amortizacion",
      "amortización", "desgaste"
    ],
    response: `⚙️ **Depreciación conforme a NIF C-6**\n\nLa **depreciación** es la distribución sistemática del costo de un activo a lo largo de su vida útil.\n\n**Métodos permitidos:**\n• **Línea recta** - Cuota fija anual (más común)\n• **Unidades de producción** - Basado en uso\n• **Doble saldo decreciente** - Mayor depreciación inicial\n\n**Tasas máximas (Ley ISR):**\n| Activo | Tasa |\n|--------|------|\n| Equipo de cómputo | 30% |\n| Equipo de transporte | 25% |\n| Mobiliario y equipo | 10% |\n| Maquinaria | 10% |\n| Edificios | 5% |`
  },

  // ── Inventarios (NIF C-4) ────────────────────────────────────────────────
  {
    intent: "inventarios",
    patterns: [
      "inventario", "inventarios", "nif c-4", "costo de ventas",
      "mercancia", "mercancía", "valuacion inventarios",
      "valuación inventarios", "peps", "primeras entradas"
    ],
    response: `📦 **NIF C-4: Inventarios**\n\nRegula el reconocimiento y valuación de los inventarios.\n\n**Métodos de costeo permitidos:**\n• **Costo identificado** - Para inventarios específicos\n• **Costo promedio** - Promedio ponderado\n• **PEPS** (Primeras Entradas, Primeras Salidas)\n\n⚠️ El método **UEPS está prohibido** por las NIF mexicanas.\n\n**Regla de valuación:** Al menor del costo o del valor neto de realización.`
  },

  // ── NIF vs IFRS ──────────────────────────────────────────────────────────
  {
    intent: "nif_vs_ifrs",
    patterns: [
      "niif", "ifrs", "diferencia nif niif", "diferencia entre nif",
      "nif vs ifrs", "normas internacionales", "convergencia",
      "ias", "iasb"
    ],
    response: `🌍 **NIF vs NIIF/IFRS**\n\n| Característica | NIF (México) | NIIF/IFRS (Internacional) |\n|----------------|-------------|---------------------------|\n| Emite | CINIF | IASB |\n| Aplica en | México | +140 países |\n| Idioma base | Español | Inglés |\n| Convergencia | Sí, progresiva | Referencia |\n\n**Las NIF buscan converger** con las NIIF/IFRS internacionales, aunque mantienen particularidades del entorno económico, fiscal y legal mexicano.\n\nEmpresas que cotizan en bolsa (BMV) pueden usar NIIF directamente.`
  },

  // ── Reconocimiento / Devengado ────────────────────────────────────────────
  {
    intent: "reconocimiento_contable",
    patterns: [
      "reconocimiento contable", "cuando se registra", "cuándo se registra",
      "base devengado", "devengado", "momento de reconocimiento",
      "reconocer una transaccion"
    ],
    response: `📝 **Reconocimiento Contable (Postulado de Devengación)**\n\nConforme a **NIF A-2**, una transacción se reconoce contablemente cuando:\n\n1. Se genera un **beneficio económico futuro** probable\n2. El elemento puede **medirse confiablemente**\n3. Ha **ocurrido el evento** económico (no necesariamente el flujo de efectivo)\n\n**Ejemplo:** Una venta a crédito se registra cuando se entrega la mercancía, **no cuando se cobra**.`
  },

  // ── Información financiera para PyMES ────────────────────────────────────
  {
    intent: "pymes",
    patterns: [
      "pymes", "pyme", "pequeñas empresas", "pequenas empresas",
      "micro empresa", "nif para pymes", "entidades de menor actividad"
    ],
    response: `🏪 **NIF para PyMES**\n\nEl CINIF emite normas específicas para entidades de menor tamaño:\n\n• **Entidades de Menor Actividad (EMA)** - Microempresas con contabilidad simplificada\n• Pueden usar bases simplificadas de reconocimiento\n• Menor cantidad de revelaciones requeridas\n\nLas PyMES que no coticen en bolsa y cumplan ciertos criterios pueden aplicar un conjunto simplificado de NIF.`
  },

  // ── Saludo ───────────────────────────────────────────────────────────────
  {
    intent: "saludo",
    patterns: [
      "hola", "buenos dias", "buenos días", "buenas tardes", "buenas noches",
      "hi", "hey", "saludos", "que tal", "qué tal", "como estas"
    ],
    response: `👋 ¡Hola! Soy el **Asistente NIF**, un chatbot especializado en las Normas de Información Financiera mexicanas.\n\n¿En qué puedo ayudarte hoy? Puedes preguntarme sobre:\n• Qué son las NIF y sus series\n• Postulados básicos y características cualitativas\n• Estados financieros\n• Activos, pasivos, capital\n• Depreciación e inventarios\n• Diferencias NIF vs NIIF/IFRS`
  },

  // ── Despedida ─────────────────────────────────────────────────────────────
  {
    intent: "despedida",
    patterns: [
      "adios", "adiós", "hasta luego", "bye", "chao", "nos vemos",
      "gracias", "muchas gracias", "thank you"
    ],
    response: `😊 ¡Hasta luego! Espero haberte sido útil en tus consultas sobre las **NIF**.\n\nRecuerda que puedes consultar la normativa completa en **cinif.org.mx**. ¡Éxito en tus estudios! 🎓`
  },

  // ── Ayuda ─────────────────────────────────────────────────────────────────
  {
    intent: "ayuda",
    patterns: [
      "ayuda", "help", "que puedes hacer", "qué puedes hacer",
      "sobre que sabe", "sobre qué sabes", "temas", "menu", "menú"
    ],
    response: `🤖 **Temas que puedo responder:**\n\n📘 **Conceptos generales**\n• ¿Qué son las NIF? / CINIF\n• Series de las NIF (A, B, C, D, E)\n\n📐 **Marco Conceptual**\n• Postulados básicos (NIF A-2)\n• Características cualitativas (NIF A-4)\n\n📊 **Estados Financieros**\n• Tipos de estados financieros\n• Balance General / Estado de Resultados\n\n💼 **Elementos contables**\n• Activos, Pasivos, Capital\n• Depreciación (NIF C-6)\n• Inventarios (NIF C-4)\n\n🌍 **Comparativa**\n• NIF vs NIIF/IFRS\n\nEscríbeme tu pregunta con naturalidad 👇`
  }
];

// ─── Motor de Intenciones ─────────────────────────────────────────────────────
function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")  // quitar acentos
    .replace(/[¿?¡!.,;:]/g, "")                        // quitar puntuación
    .trim();
}

function findIntent(userMessage) {
  const normalized = normalizeText(userMessage);
  const words = normalized.split(/\s+/);

  let bestMatch = null;
  let bestScore = 0;

  for (const item of KNOWLEDGE_BASE) {
    for (const pattern of item.patterns) {
      const normalizedPattern = normalizeText(pattern);
      // Score 1: coincidencia exacta
      if (normalized === normalizedPattern) return item;
      // Score 2: el mensaje contiene el patrón completo
      if (normalized.includes(normalizedPattern)) {
        const score = normalizedPattern.length;
        if (score > bestScore) { bestScore = score; bestMatch = item; }
      }
      // Score 3: coincidencia de palabras clave
      const patternWords = normalizedPattern.split(/\s+/);
      const matchCount = patternWords.filter(pw => words.includes(pw)).length;
      const score = (matchCount / patternWords.length) * normalizedPattern.length;
      if (matchCount >= Math.ceil(patternWords.length * 0.6) && score > bestScore) {
        bestScore = score;
        bestMatch = item;
      }
    }
  }

  return bestMatch;
}

// ─── Controlador Express ──────────────────────────────────────────────────────
export function chatbotReply(req, res) {
  const { message } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: "Mensaje inválido" });
  }

  const matched = findIntent(message.trim());

  if (matched) {
    return res.json({
      intent: matched.intent,
      reply: matched.response,
      confidence: "high"
    });
  }

  // Respuesta fallback
  return res.json({
    intent: "unknown",
    reply: `🤔 No encontré información sobre **"${message}"**.\n\nPuedo ayudarte con temas como:\n• ¿Qué son las NIF?\n• Series de las NIF\n• Postulados básicos\n• Estados financieros\n• Activos, pasivos, capital, depreciación\n\nEscribe **"ayuda"** para ver todos los temas disponibles.`,
    confidence: "low"
  });
}
