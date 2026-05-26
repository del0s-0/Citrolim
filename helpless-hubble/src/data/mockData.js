export const chemicalSafetyRules = [
  { id: 'chlorpyrifos', name: 'Clorpirifos', waitDays: 21, forbiddenCountries: ['Unión Europea', 'Japón'], explanation: 'Prohibido en la UE por alta toxicidad (LMR de 0.01 mg/kg). Días de carencia estrictos: 21 días.' },
  { id: 'imidacloprid', name: 'Imidacloprid', waitDays: 14, forbiddenCountries: ['Unión Europea'], explanation: 'Límite restringido en UE por afección a polinizadores. Carencia: 14 días.' },
  { id: 'glyphosate', name: 'Glifosato', waitDays: 30, forbiddenCountries: ['Unión Europea', 'Alemania'], explanation: 'Sujeto a regulaciones severas de LMR en mercados ecológicos de la UE. Carencia: 30 días.' },
  { id: 'copper_sulfate', name: 'Sulfato de Cobre', waitDays: 7, forbiddenCountries: [], explanation: 'Permitido con restricciones leves. Carencia: 7 días.' },
  { id: 'spirotetramat', name: 'Espirotetramat', waitDays: 14, forbiddenCountries: ['Canadá'], explanation: 'Uso restringido en exportaciones a Norteamérica. Carencia: 14 días.' }
];

export const inicialProducts = [
  {
    id: 'limon_persa',
    name: 'Limón Persa',
    unit: 'kg',
    totalStock: 25000,
    batches: [
      { id: 'LP-2026-01', weight: 10000, harvestDate: '2026-05-10', chemicalLabels: [], status: 'compliant', notes: 'Lote óptimo apto para exportación global.' },
      { id: 'LP-2026-02', weight: 8000, harvestDate: '2026-05-22', chemicalLabels: ['Clorpirifos'], status: 'warning', notes: 'Excede límite LMR en UE (LMR: 0.01 mg/kg; Detectado: 0.04 mg/kg).' },
      { id: 'LP-2026-03', weight: 7000, harvestDate: '2026-05-25', chemicalLabels: ['Glifosato', 'Imidacloprid'], status: 'danger', notes: 'Cosechado antes de finalizar periodo de carencia. Glifosato detectado.' }
    ]
  },
  {
    id: 'limon_mexicano',
    name: 'Limón Mexicano',
    unit: 'kg',
    totalStock: 18000,
    batches: [
      { id: 'LM-2026-01', weight: 12000, harvestDate: '2026-05-12', chemicalLabels: [], status: 'compliant', notes: 'Cumple con estándares nacionales y de exportación.' },
      { id: 'LM-2026-02', weight: 6000, harvestDate: '2026-05-24', chemicalLabels: ['Clorpirifos'], status: 'danger', notes: 'Clorpirifos aplicado recientemente, periodo de carencia no cumplido.' }
    ]
  },
  {
    id: 'aceite_esencial',
    name: 'Aceite Esencial de Limón',
    unit: 'L',
    totalStock: 500,
    batches: [
      { id: 'AE-2026-01', weight: 300, harvestDate: '2026-05-05', chemicalLabels: [], status: 'compliant', notes: 'Destilado puro de primera prensa.' },
      { id: 'AE-2026-02', weight: 200, harvestDate: '2026-05-18', chemicalLabels: ['Imidacloprid'], status: 'warning', notes: 'Trazas mínimas de Imidacloprid detectadas.' }
    ]
  },
  {
    id: 'polvo',
    name: 'Polvo de Limón',
    unit: 'kg',
    totalStock: 120,
    batches: [
      { id: 'PO-2026-01', weight: 70, harvestDate: '2026-05-14', chemicalLabels: [], status: 'compliant', notes: 'Deshidratado y molido para formulaciones alimentarias.' },
      { id: 'PO-2026-02', weight: 50, harvestDate: '2026-05-21', chemicalLabels: ['Glifosato'], status: 'warning', notes: 'Lote en revisión por trazas preventivas de Glifosato.' }
    ]
  }
];

export const inicialParcels = [
  {
    id: '1',
    name: 'La Loma',
    area: 15,
    cropType: 'Limón Persa',
    chemicalHistory: [
      { id: 'h1', chemical: 'Sulfato de Cobre', date: '2026-05-01', type: 'applied', status: 'completed' },
      { id: 'h2', chemical: 'Glifosato', date: '2026-05-10', type: 'applied', status: 'completed' }
    ],
    harvests: [
      { date: '2026-05-10', weight: 10000, batchId: 'LP-2026-01' }
    ]
  },
  {
    id: '2',
    name: 'El Valle',
    area: 22,
    cropType: 'Limón Mexicano',
    chemicalHistory: [
      { id: 'h3', chemical: 'Clorpirifos', date: '2026-05-20', type: 'applied', status: 'completed' }
    ],
    harvests: [
      { date: '2026-05-24', weight: 6000, batchId: 'LM-2026-02' }
    ]
  },
  {
    id: '3',
    name: 'Las Huertas',
    area: 10,
    cropType: 'Limón Persa',
    chemicalHistory: [
      { id: 'h4', chemical: 'Imidacloprid', date: '2026-05-25', type: 'planned', status: 'pending' }
    ],
    harvests: []
  }
];

export const inicialShipments = [
  { id: 'ENV-001', product: 'Limón Persa', batchId: 'LP-2026-01', quantity: 5000, destination: 'Estados Unidos', date: '2026-05-15', status: 'delivered' },
  { id: 'ENV-002', product: 'Limón Persa', batchId: 'LP-2026-02', quantity: 8000, destination: 'España (UE)', date: '2026-05-24', status: 'warning_check' },
  { id: 'ENV-003', product: 'Limón Mexicano', batchId: 'LM-2026-02', quantity: 4000, destination: 'Alemania (UE)', date: '2026-05-25', status: 'rejected' }
];

export const getAiAnswer = (question) => {
  const q = question.toLowerCase();
  if (q.includes('lmr') || q.includes('límite') || q.includes('residuo') || q.includes('norma')) {
    return "Los Límites Máximos de Residuos (LMR) regulan la concentración de agroquímicos admitida legalmente en alimentos. En la Unión Europea (UE), por ejemplo, rige una política de tolerancia cero (0.01 mg/kg) para organofosforados como el Clorpirifos. En el módulo de Stock puedes observar qué lotes están marcados en rojo debido a excedentes.";
  }
  if (q.includes('clorpirifos') || q.includes('chlorpyrifos') || q.includes('cloro')) {
    return "El Clorpirifos es un insecticida prohibido en la Unión Europea. Si se aplica, los cargamentos destinados a este mercado serán rechazados e incinerados en la frontera. El tiempo de carencia regulatorio fuera de la UE es de 21 días. Considera alternativas como control biológico o sales de cobre.";
  }
  if (q.includes('carencia') || q.includes('dias') || q.includes('espera') || q.includes('cosecha')) {
    return "El periodo de carencia es el tiempo necesario para que un agroquímico se degrade a niveles seguros antes de la cosecha. En nuestra base de datos, el Glifosato requiere 30 días, el Imidacloprid 14 días y el Sulfato de Cobre 7 días. Cosechar antes activará una alerta crítica de LMR.";
  }
  if (q.includes('parcela') || q.includes('loma') || q.includes('valle') || q.includes('huerta')) {
    return "Actualmente monitoreamos 3 parcelas activas: 'La Loma' (Limón Persa), 'El Valle' (Limón Mexicano) y 'Las Huertas' (con aplicación planeada de Imidacloprid). En el módulo de Parcelas puedes programar nuevas aplicaciones y previsualizar advertencias.";
  }
  if (q.includes('envio') || q.includes('embarque') || q.includes('export') || q.includes('pais')) {
    return "Al registrar un envío, el sistema cruza los agroquímicos detectados en el lote con el país destino. Si envías Limón Persa con Clorpirifos o Glifosato mal degradado a la UE o Alemania, el sistema arrojará una advertencia restrictiva roja.";
  }
  if (q.includes('cosech') || q.includes('agregar') || q.includes('lote')) {
    return "En el módulo 'Agregar Producto' puedes registrar los kilogramos cosechados de una parcela. Todos los derivados (aceites, jugos, empaques) creados a partir de esa cosecha heredarán los químicos que fueron aplicados a la parcela original.";
  }
  return "Hola, soy el asistente IA del Círculo Verde de Citrolim. Puedo ayudarte con regulaciones de agroquímicos (Clorpirifos, Glifosato, Imidacloprid), tiempos de carencia mínimos, riesgos de exportación por país y el estado sanitario de tus parcelas.";
};
