import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Boxes, 
  Map, 
  Truck, 
  PlusCircle, 
  ArrowLeft, 
  MessageSquare, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Calendar, 
  TrendingUp, 
  Send, 
  Info, 
  Globe, 
  Plus, 
  Sparkles,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { 
  chemicalSafetyRules, 
  inicialProducts, 
  inicialParcels, 
  inicialShipments, 
  getAiAnswer 
} from '../data/mockData.js';
import limonPersaImg from '../IMGs/limonpersa.webp';
import limonMexicanoImg from '../IMGs/limonmexicano.jpg';
import aceiteImg from '../IMGs/aceite.webp';
import polvoImg from '../IMGs/polvo.jpg';
import logoImg from '../IMGs/logo.jpg';

const inventoryVisuals = {
  limon_persa: {
    image: limonPersaImg,
  },
  limon_mexicano: {
    image: limonMexicanoImg,
  },
  aceite_esencial: {
    image: aceiteImg,
  },
  polvo: {
    image: polvoImg,
  },
};

const resolveImageSrc = (imageAsset) => imageAsset?.src ?? imageAsset?.default ?? imageAsset;

const shipmentCertificationCatalog = [
  {
    id: 'fssc',
    title: 'FSSC 22000 v6',
    subtitle: 'Sistema de inocuidad alimentaria',
    statusLabel: 'Vigente',
    tone: 'emerald',
  },
  {
    id: 'fda',
    title: 'FDA Registered',
    subtitle: 'Registro para mercado USA',
    statusLabel: 'Verificado',
    tone: 'emerald',
  },
  {
    id: 'haccp',
    title: 'HACCP',
    subtitle: 'Puntos críticos de control',
    statusLabel: 'Controlado',
    tone: 'emerald',
  },
  {
    id: 'gfsi',
    title: 'GFSI',
    subtitle: 'Marco internacional de seguridad',
    statusLabel: 'Auditable',
    tone: 'emerald',
  },
];

const buildShipmentQualitySummary = (shipment, product, batch) => {
  const chemicalLabels = batch?.chemicalLabels ?? [];
  const criticalChemicals = chemicalLabels.filter((chem) => chem === 'Clorpirifos');
  const cautionChemicals = chemicalLabels.filter((chem) => chem === 'Glifosato' || chem === 'Imidacloprid');

  const sanitaryStatus = shipment.status === 'rejected'
    ? {
        label: 'Retenido por sanidad',
        tone: 'red',
        description: 'El envío no supera la revisión sanitaria y requiere corrección documental o de residuos.',
      }
    : shipment.status === 'warning_check'
      ? {
          label: 'Revisión preventiva',
          tone: 'amber',
          description: 'El lote tiene señales de alerta y debe ir con soporte de análisis y trazabilidad extendida.',
        }
      : {
          label: 'Sanidad aprobada',
          tone: 'emerald',
          description: 'El lote se encuentra apto para exportación con control sanitario y documental completo.',
        };

  const sanitaryChecks = [
    {
      label: 'Lote inspeccionado',
      value: batch ? `Sí, ${batch.id}` : 'Pendiente',
      tone: batch ? 'emerald' : 'amber',
    },
    {
      label: 'Residuos detectados',
      value: chemicalLabels.length > 0 ? chemicalLabels.join(', ') : 'No detectados',
      tone: criticalChemicals.length > 0 ? 'red' : cautionChemicals.length > 0 ? 'amber' : 'emerald',
    },
    {
      label: 'Compatibilidad destino',
      value: batch ? (shipment.status === 'rejected' ? 'No compatible' : 'Compatible') : 'Sin validar',
      tone: shipment.status === 'rejected' ? 'red' : 'emerald',
    },
  ];

  const shipmentCertifications = shipmentCertificationCatalog.map((cert) => ({
    ...cert,
    detail: cert.id === 'fda' && shipment.destination.includes('Estados Unidos')
      ? 'Prioridad para exportación a EE. UU.'
      : cert.id === 'fssc'
        ? 'Documento base del proceso productivo.'
        : cert.id === 'haccp'
          ? 'Control preventivo de inocuidad asociado al lote.'
          : 'Respaldo internacional del sistema de gestión.',
  }));

  return { sanitaryStatus, sanitaryChecks, shipmentCertifications };
};

export default function Dashboard({ onBack = undefined } = {}) {
  const handleBack = onBack ?? (() => window.history.back());
  // --- States ---
  const [activeTab, setActiveTab] = useState('resumen');
  const [products, setProducts] = useState(inicialProducts);
  const [parcels, setParcels] = useState(inicialParcels);
  const [shipments, setShipments] = useState(inicialShipments);
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  
  // Stock selection state
  const [selectedProductId, setSelectedProductId] = useState(null);
  
  // Parcel selection and forms
  const [selectedParcelId, setSelectedParcelId] = useState('1');
  const [newChemical, setNewChemical] = useState({
    chemicalId: 'chlorpyrifos',
    date: '2026-05-26', // Placeholder
    type: 'applied'
  });
  const [newHarvestRegister, setNewHarvestRegister] = useState({
    weight: '',
    date: '2026-05-26' // Placeholder
  });

  // Shipment form
  const [newShipment, setNewShipment] = useState({
    batchId: '',
    destination: 'España (UE)',
    quantity: '',
    date: '2026-05-26' // Placeholder
  });
  const [shipmentWarning, setShipmentWarning] = useState(null);

  // Harvest Product Derived Builder
  const [harvestForm, setHarvestForm] = useState({
    parcelId: '1',
    weight: '',
    batchId: 'LOT-0000' // Placeholder
  });
  const [derivedProducts, setDerivedProducts] = useState([]);
  const [newDerived, setNewDerived] = useState({
    type: 'Limón en Fresco',
    quantity: ''
  });

  // AI Chat states
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { 
      sender: 'ai', 
      text: '¡Hola! Bienvenido al asistente inteligente del Círculo Verde de Citrolim. Pregúntame sobre LMR, días de carencia de agroquímicos, parcelas o regulaciones internacionales.',
      time: '12:00' // Placeholder
    }
  ]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Initialize client-side states upon mount to prevent SSR hydration mismatch
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    setNewChemical(prev => ({ ...prev, date: today }));
    setNewHarvestRegister(prev => ({ ...prev, date: today }));
    setNewShipment(prev => ({ ...prev, date: today }));
    setHarvestForm(prev => ({ 
      ...prev, 
      batchId: 'LOT-' + Math.floor(1000 + Math.random() * 9000) 
    }));
    setChatMessages([
      { 
        sender: 'ai', 
        text: '¡Hola! Bienvenido al asistente inteligente del Círculo Verde de Citrolim. Pregúntame sobre LMR, días de carencia de agroquímicos, parcelas o regulaciones internacionales.',
        time: timeNow
      }
    ]);
  }, []);

  // --- Auto-scroll Chat ---
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeTab]);

  // --- Handle AI Chat Submit ---
  const handleSendChat = (textToSend) => {
    const messageText = textToSend || chatInput;
    if (!messageText.trim()) return;

    // Add user message
    const userMsg = {
      sender: 'user',
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setActiveTab('chat'); // switch view to chat tab
    setIsAiTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const responseText = getAiAnswer(messageText);
      const aiMsg = {
        sender: 'ai',
        text: responseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, aiMsg]);
      setIsAiTyping(false);
    }, 800);
  };

  // --- Handle Register Chemical on Parcel ---
  const handleAddChemical = (e) => {
    e.preventDefault();
    const rule = chemicalSafetyRules.find(r => r.id === newChemical.chemicalId);
    if (!rule) return;

    const newHistoryItem = {
      id: 'h-' + Math.floor(Math.random() * 10000),
      chemical: rule.name,
      date: newChemical.date,
      type: newChemical.type,
      status: newChemical.type === 'applied' ? 'completed' : 'pending'
    };

    setParcels(prev => prev.map(p => {
      if (p.id === selectedParcelId) {
        return {
          ...p,
          chemicalHistory: [newHistoryItem, ...p.chemicalHistory]
        };
      }
      return p;
    }));

    // Reset chemical select
    alert(`Se ha registrado la aplicación de ${rule.name} como ${newChemical.type === 'applied' ? 'Aplicado' : 'Planeado'} en la parcela.`);
  };

  // --- Handle Register Harvest on Parcel Details ---
  const handleRegisterHarvest = (e) => {
    e.preventDefault();
    if (!newHarvestRegister.weight || isNaN(newHarvestRegister.weight)) {
      alert('Por favor introduce un peso válido.');
      return;
    }

    const parcel = parcels.find(p => p.id === selectedParcelId);
    if (!parcel) return;

    const batchId = `LOT-${parcel.cropType === 'Limón Persa' ? 'LP' : 'LM'}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newHarvest = {
      date: newHarvestRegister.date,
      weight: parseFloat(newHarvestRegister.weight),
      batchId: batchId
    };

    // Add harvest to parcel
    setParcels(prev => prev.map(p => {
      if (p.id === selectedParcelId) {
        return {
          ...p,
          harvests: [newHarvest, ...p.harvests]
        };
      }
      return p;
    }));

    // Determine chemicals active on this parcel (applied within last 30 days)
    const recentChemicals = parcel.chemicalHistory
      .filter(h => {
        const diffTime = Math.abs(new Date(newHarvest.date) - new Date(h.date));
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 30; // any pesticide in last 30 days
      })
      .map(h => h.chemical);

    const uniqueChemicals = [...new Set(recentChemicals)];

    // Determine status based on chemicals
    let status = 'compliant';
    let notes = 'Lote registrado desde panel de parcelas. Sin agroquímicos restrictivos recientes.';
    
    if (uniqueChemicals.includes('Clorpirifos')) {
      status = 'danger';
      notes = 'Clorpirifos detectado. Excede límites LMR de la Unión Europea.';
    } else if (uniqueChemicals.includes('Glifosato') || uniqueChemicals.includes('Imidacloprid')) {
      status = 'warning';
      notes = 'Contiene trazas de pesticidas bajo vigilancia de LMR.';
    }

    // Add new batch to corresponding product
    setProducts(prev => prev.map(prod => {
      const isMatch = (prod.id === 'limon_persa' && parcel.cropType === 'Limón Persa') || 
                      (prod.id === 'limon_mexicano' && parcel.cropType === 'Limón Mexicano');
      if (isMatch) {
        return {
          ...prod,
          totalStock: prod.totalStock + newHarvest.weight,
          batches: [{
            id: batchId,
            weight: newHarvest.weight,
            harvestDate: newHarvest.date,
            chemicalLabels: uniqueChemicals,
            status: status,
            notes: notes
          }, ...prod.batches]
        };
      }
      return prod;
    }));

    setNewHarvestRegister({
      weight: '',
      date: new Date().toISOString().split('T')[0]
    });

    alert(`¡Cosecha registrada con éxito! Se ha creado el lote ${batchId} con ${newHarvest.weight} kg.`);
  };

  // --- Real-time shipment check ---
  const checkShipmentSafety = (batchId, destination) => {
    if (!batchId) {
      setShipmentWarning(null);
      return;
    }

    // Find batch
    let foundBatch = null;
    let foundProd = null;
    products.forEach(p => {
      const b = p.batches.find(b => b.id === batchId);
      if (b) {
        foundBatch = b;
        foundProd = p;
      }
    });

    if (!foundBatch) {
      setShipmentWarning(null);
      return;
    }

    const restrictedChemicals = [];
    foundBatch.chemicalLabels.forEach(chemName => {
      const rule = chemicalSafetyRules.find(r => r.name === chemName);
      if (rule && rule.forbiddenCountries.some(country => destination.toLowerCase().includes(country.toLowerCase()))) {
        restrictedChemicals.push({ name: chemName, explanation: rule.explanation });
      }
    });

    // Check if batch is marked danger
    if (foundBatch.status === 'danger' || restrictedChemicals.length > 0) {
      setShipmentWarning({
        level: 'danger',
        message: `¡ALERTA CRÍTICA DE EXPORTACIÓN! El lote ${batchId} contiene trazas de agroquímicos (${foundBatch.chemicalLabels.join(', ') || 'LMR Excedido'}) prohibidos o restringidos en ${destination}. El embarque corre un riesgo inminente de rechazo aduanero.`,
        details: restrictedChemicals
      });
    } else if (foundBatch.status === 'warning') {
      setShipmentWarning({
        level: 'warning',
        message: `Advertencia de LMR: El lote ${batchId} tiene un nivel preventivo registrado para la exportación a ${destination}. Proceda con monitoreo químico de soporte.`,
        details: []
      });
    } else {
      setShipmentWarning({
        level: 'success',
        message: `Lote ${batchId} aprobado. Cumple con los Límites Máximos de Residuos (LMR) establecidos para ${destination}.`,
        details: []
      });
    }
  };

  // Trigger check on changes
  useEffect(() => {
    checkShipmentSafety(newShipment.batchId, newShipment.destination);
  }, [newShipment.batchId, newShipment.destination, products]);

  // --- Handle Register Shipment ---
  const handleRegisterShipment = (e) => {
    e.preventDefault();
    if (!newShipment.batchId || !newShipment.quantity || isNaN(newShipment.quantity)) {
      alert('Por favor completa todos los campos con valores válidos.');
      return;
    }

    // Find batch and reduce stock
    let foundBatch = null;
    let foundProd = null;
    products.forEach(p => {
      const b = p.batches.find(b => b.id === newShipment.batchId);
      if (b) {
        foundBatch = b;
        foundProd = p;
      }
    });

    if (!foundBatch) return;

    const shipQty = parseFloat(newShipment.quantity);
    if (shipQty > foundBatch.weight) {
      alert(`Error: La cantidad a enviar (${shipQty}) supera el stock disponible en el lote (${foundBatch.weight} ${foundProd.unit}).`);
      return;
    }

    // Update batch weight and total product weight
    setProducts(prev => prev.map(p => {
      if (p.id === foundProd.id) {
        return {
          ...p,
          totalStock: Math.max(0, p.totalStock - shipQty),
          batches: p.batches.map(b => {
            if (b.id === foundBatch.id) {
              return { ...b, weight: Math.max(0, b.weight - shipQty) };
            }
            return b;
          }).filter(b => b.weight > 0) // keep if positive
        };
      }
      return p;
    }));

    // Add to shipments
    const isRejected = shipmentWarning?.level === 'danger';
    const isWarning = shipmentWarning?.level === 'warning';
    
    const newShipmentItem = {
      id: 'ENV-' + Math.floor(100 + Math.random() * 900),
      product: foundProd.name,
      batchId: newShipment.batchId,
      quantity: shipQty,
      destination: newShipment.destination,
      date: newShipment.date,
      status: isRejected ? 'rejected' : (isWarning ? 'warning_check' : 'delivered')
    };

    setShipments(prev => [newShipmentItem, ...prev]);
    
    alert(`Envío registrado. Estado final en bitácora: ${isRejected ? 'RECHAZADO POR ALERTA LMR' : 'REGISTRADO'}`);
    
    // Reset
    setNewShipment({
      batchId: '',
      destination: 'España (UE)',
      quantity: '',
      date: new Date().toISOString().split('T')[0]
    });
    setShipmentWarning(null);
  };

  // --- Derived Products Actions ---
  const handleAddDerived = (e) => {
    e.preventDefault();
    if (!newDerived.quantity || isNaN(newDerived.quantity)) {
      alert('Introduce un peso/volumen válido.');
      return;
    }

    const qty = parseFloat(newDerived.quantity);
    const parcel = parcels.find(p => p.id === harvestForm.parcelId);
    const recentChemicals = parcel ? parcel.chemicalHistory.map(h => h.chemical) : [];

    const newDerivedItem = {
      id: 'DER-' + Math.floor(100 + Math.random() * 900),
      type: newDerived.type,
      quantity: qty,
      unit: newDerived.type === 'Aceite Esencial' ? 'L' : 'kg',
      inheritedChemicals: [...new Set(recentChemicals)]
    };

    setDerivedProducts([...derivedProducts, newDerivedItem]);
    setNewDerived({
      type: 'Limón en Fresco',
      quantity: ''
    });
  };

  const handleApplyHarvestForm = (e) => {
    e.preventDefault();
    if (!harvestForm.weight || isNaN(harvestForm.weight)) {
      alert('Ingresa el peso neto cosechado.');
      return;
    }

    const parcel = parcels.find(p => p.id === harvestForm.parcelId);
    if (!parcel) return;

    const totalCosecha = parseFloat(harvestForm.weight);
    
    // Get inherited chemicals
    const parcelChemicals = parcel.chemicalHistory
      .filter(h => {
        const diffTime = Math.abs(new Date() - new Date(h.date));
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 30; // active in last 30 days
      })
      .map(h => h.chemical);
    
    const inheritedChemicals = [...new Set(parcelChemicals)];

    // 1. Add harvest record to Parcel
    const newHarvestRecord = {
      date: new Date().toISOString().split('T')[0],
      weight: totalCosecha,
      batchId: harvestForm.batchId
    };

    setParcels(prev => prev.map(p => {
      if (p.id === harvestForm.parcelId) {
        return {
          ...p,
          harvests: [newHarvestRecord, ...p.harvests]
        };
      }
      return p;
    }));

    // 2. Add derived products to general Stock
    let newProductsState = [...products];

    derivedProducts.forEach(item => {
      let prodId = '';
      if (item.type === 'Limón en Fresco') {
        prodId = parcel.cropType === 'Limón Persa' ? 'limon_persa' : 'limon_mexicano';
      } else {
        prodId = 'aceite_esencial'; // Aceite Esencial
      }

      let status = 'compliant';
      if (item.inheritedChemicals.includes('Clorpirifos')) status = 'danger';
      else if (item.inheritedChemicals.includes('Glifosato') || item.inheritedChemicals.includes('Imidacloprid')) status = 'warning';

      newProductsState = newProductsState.map(p => {
        if (p.id === prodId) {
          const batchId = `${harvestForm.batchId}-${item.id}`;
          return {
            ...p,
            totalStock: p.totalStock + item.quantity,
            batches: [{
              id: batchId,
              weight: item.quantity,
              harvestDate: new Date().toISOString().split('T')[0],
              chemicalLabels: item.inheritedChemicals,
              status: status,
              notes: `Derivado de la cosecha ${harvestForm.batchId} de parcela ${parcel.name}.`
            }, ...p.batches]
          };
        }
        return p;
      });
    });

    setProducts(newProductsState);

    // Reset Form
    alert(`Cosecha aplicada con éxito. Se registraron ${derivedProducts.length} productos derivados que heredaron químicos (${inheritedChemicals.join(', ') || 'Ninguno'}).`);
    setDerivedProducts([]);
    setHarvestForm({
      parcelId: '1',
      weight: '',
      batchId: 'LOT-' + Math.floor(1000 + Math.random() * 9000)
    });
  };

  // --- Statistics helper ---
  const totalStockKg = products
    .filter(p => p.unit === 'kg')
    .reduce((sum, p) => sum + p.totalStock, 0);

  const totalWarnings = products.reduce((sum, p) => 
    sum + p.batches.filter(b => b.status === 'warning' || b.status === 'danger').length, 0
  );

  const activeParcelsCount = parcels.length;
  const pendingShipmentsCount = shipments.filter(s => s.status === 'warning_check').length;
  const selectedShipment = shipments.find((shipment) => shipment.id === selectedShipmentId) ?? null;
  const selectedShipmentProduct = selectedShipment ? products.find((product) => product.name === selectedShipment.product) : null;
  const selectedShipmentBatch = selectedShipmentProduct?.batches.find((batch) => batch.id === selectedShipment?.batchId) ?? null;
  const shipmentQuality = selectedShipment ? buildShipmentQualitySummary(selectedShipment, selectedShipmentProduct, selectedShipmentBatch) : null;

  // --- Interactive alerts for Chemical Form ---
  const getChemicalWarning = (chemId) => {
    const rule = chemicalSafetyRules.find(r => r.id === chemId);
    if (!rule) return null;
    return (
      <div className={`p-4 rounded-xl border mt-3 ${rule.forbiddenCountries.length > 0 ? 'bg-red-50 border-red-200 text-red-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
        <div className="flex items-start gap-2">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm">Regulación para {rule.name}:</p>
            <p className="text-xs mt-1">{rule.explanation}</p>
            {rule.forbiddenCountries.length > 0 && (
              <p className="text-xs font-semibold mt-1">
                Países con prohibición / rechazo LMR: <span className="underline">{rule.forbiddenCountries.join(', ')}</span>
              </p>
            )}
            <p className="text-xs font-semibold mt-1">Días de carencia obligatorios: {rule.waitDays} días.</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-[#f1f5f9] font-sans text-slate-800 overflow-hidden">
      
      {/* --- Sidebar --- */}
      <aside className="w-80 bg-[#1b4332] text-white flex flex-col justify-between shrink-0 shadow-xl border-r border-[#143528]">
        
        {/* Sidebar Header */}
        <div>
          <div className="p-6 border-b border-[#24533f] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src={resolveImageSrc(logoImg)}
                alt="Citrolim"
                className="h-8 w-8 rounded-full object-contain p-0.5"
              />
              <span className="text-xl font-bold tracking-wider">Panel de Control</span>
            </div>
            <span className="text-[10px] bg-[#2d6a4f] text-[#b7e4c7] px-2.5 py-0.5 rounded-full font-bold">PORTAL</span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {[
              { id: 'resumen', label: 'Resumen General', icon: <LayoutDashboard className="h-5 w-5" /> },
              { id: 'stock', label: 'Inventario de Lotes', icon: <Boxes className="h-5 w-5" /> },
              { id: 'parcelas', label: 'Monitoreo de Parcelas', icon: <Map className="h-5 w-5" /> },
              { id: 'envios', label: 'Historial de Envíos', icon: <Truck className="h-5 w-5" /> },
              { id: 'agregar_producto', label: 'Registro de Cosechas', icon: <PlusCircle className="h-5 w-5" /> }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'stock') setSelectedProductId(null);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm ${
                  activeTab === item.id 
                    ? 'bg-[#2d6a4f] text-white shadow-md' 
                    : 'text-[#95d5b2] hover:bg-[#24533f]/50 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Sidebar Chat Box ("input hasta abajo para preguntarle a la IA") */}
        <div className="p-4 border-t border-[#24533f] bg-[#143528]/40">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#b7e4c7] flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" /> Asistente IA LMR
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
          <p className="text-[11px] text-[#95d5b2] mb-3 leading-tight">
            Pregúntame sobre carencias o bloqueos en la UE.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ej. Clorpirifos UE..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
              className="flex-1 bg-[#1a4030] border border-[#2d6a4f] rounded-lg px-3 py-1.5 text-xs text-white placeholder-[#52b788]/60 focus:outline-none focus:ring-1 focus:ring-[#52b788]"
            />
            <button
              onClick={() => handleSendChat()}
              className="bg-[#2d6a4f] hover:bg-[#40916c] p-1.5 rounded-lg text-white transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* --- Main Window --- */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-xl font-bold text-slate-800 capitalize">
              {activeTab === 'agregar_producto' ? 'Registro de Cosechas y Derivados' : activeTab === 'chat' ? 'Asistente IA de Trazabilidad' : activeTab.replace('_', ' ')}
            </h1>
            <p className="text-xs text-slate-500">HackaTEC Prototipe - Panel de Trazabilidad Química</p>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={handleBack}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1b4332] bg-[#d8f3dc] hover:bg-[#b7e4c7] rounded-xl transition-all duration-200 shadow-sm border border-[#b7e4c7]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Regresar al Landing</span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-8 overflow-y-auto bg-slate-50">
          
          {/* ================= RESUMEN TAB ================= */}
          {activeTab === 'resumen' && (
            <div className="space-y-8">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { title: "Stock de Fruta Fresh", value: `${totalStockKg.toLocaleString()} kg`, desc: "Limón Persa y Mexicano", icon: <TrendingUp className="text-emerald-600 w-6 h-6"/>, bg: "bg-emerald-50 border-emerald-100" },
                  { title: "Alertas Activas LMR", value: totalWarnings, desc: "Lotes con pesticidas críticos", icon: <AlertTriangle className="text-red-500 w-6 h-6"/>, bg: "bg-red-50 border-red-100", countColor: totalWarnings > 0 ? "text-red-600" : "text-slate-600" },
                  { title: "Parcelas Activas", value: activeParcelsCount, desc: "Bajo control del Círculo Verde", icon: <Map className="text-sky-600 w-6 h-6"/>, bg: "bg-sky-50 border-sky-100" },
                  { title: "Envíos en Monitoreo", value: shipments.length, desc: "Exportaciones en tránsito", icon: <Truck className="text-amber-600 w-6 h-6"/>, bg: "bg-amber-50 border-amber-100" }
                ].map((kpi, idx) => (
                  <div key={idx} className={`p-6 rounded-2xl border bg-white shadow-sm flex items-center justify-between`}>
                    <div>
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{kpi.title}</span>
                      <h3 className={`text-2xl font-black mt-1 ${kpi.countColor || 'text-slate-800'}`}>{kpi.value}</h3>
                      <p className="text-xs text-slate-400 mt-1">{kpi.desc}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${kpi.bg}`}>
                      {kpi.icon}
                    </div>
                  </div>
                ))}
              </div>

              {/* Grid 2 Columns */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* LMR Info Graphic */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2">
                  <h3 className="text-lg font-bold text-slate-800 mb-4">Estado de Cumplimiento de Agroquímicos</h3>
                  <p className="text-xs text-slate-500 mb-6">
                    Porcentaje de lotes cosechados que cumplen rigurosamente con los Límites Máximos de Residuos (LMR) de la UE y Estados Unidos.
                  </p>
                  
                  {/* CSS Progress Indicator */}
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>Aprobación de Exportación (LMR Cero Residuos)</span>
                        <span className="text-emerald-600">80%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: '80%' }}></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>Lotes en periodo de carencia</span>
                        <span className="text-amber-500">12%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: '12%' }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span>Lotes Excedidos / Rechazo Latente</span>
                        <span className="text-red-500">8%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div className="bg-red-500 h-full rounded-full" style={{ width: '8%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-slate-100 text-center">
                    <div>
                      <p className="text-xs text-slate-400">Total Volumen Auditado</p>
                      <p className="text-lg font-extrabold text-slate-800 mt-1">43,500 kg</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Productores Involucrados</p>
                      <p className="text-lg font-extrabold text-slate-800 mt-1">21 Huertos</p>
                    </div>
                  </div>
                </div>

                {/* Quick AI Suggestions */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="h-5 w-5 text-amber-500" />
                      <h3 className="font-bold text-slate-800">Alertas de IA del Día</h3>
                    </div>
                    <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                      Monitoreo dinámico del Círculo Verde basado en las alertas climáticas y normativas del mercado exterior.
                    </p>
                    
                    <div className="space-y-3">
                      {[
                        { text: "¿Qué agroquímicos impiden exportar a Europa?", q: "¿Qué químicos impiden exportar a Europa?" },
                        { text: "Verificar periodo de carencia de Glifosato", q: "Periodo de carencia Glifosato" },
                        { text: "Regulación de LMR del Clorpirifos", q: "LMR Clorpirifos" }
                      ].map((sug, i) => (
                        <button
                          key={i}
                          onClick={() => handleSendChat(sug.q)}
                          className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-[#d8f3dc] hover:text-[#1b4332] text-xs font-semibold text-slate-600 transition-colors border border-slate-100 flex justify-between items-center group"
                        >
                          <span>{sug.text}</span>
                          <span className="text-[#2d6a4f] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                    <p className="text-[11px] text-slate-400">
                      Datos climatológicos actuales: Apatzingán, Michoacán 34°C - Humedad Seca.
                    </p>
                  </div>
                </div>

              </div>

              {/* Bitácora Reciente */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="font-bold text-slate-800 mb-4">Bitácora de Eventos Recientes</h3>
                <div className="space-y-4">
                  <div className="flex gap-4 items-start">
                    <div className="p-2 bg-red-100 text-red-600 rounded-full mt-0.5"><AlertTriangle className="h-4 w-4" /></div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Envío ENV-003 Rechazado en Aduana Alemana</p>
                      <p className="text-[11px] text-slate-400">El cargamento de Limón Mexicano del lote LM-2026-02 excedió los límites LMR de Clorpirifos.</p>
                    </div>
                  </div>
                  <div className="flex gap-4 items-start border-t border-slate-100 pt-4">
                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-full mt-0.5"><CheckCircle2 className="h-4 w-4" /></div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Lote LP-2026-01 Despachado Correctamente</p>
                      <p className="text-[11px] text-slate-400">Envío con 5,000 kg a Estados Unidos certificado libre de residuos restrictivos.</p>
                    </div>
                  </div>
                  <div className="flex gap-4 items-start border-t border-slate-100 pt-4">
                    <div className="p-2 bg-sky-100 text-sky-600 rounded-full mt-0.5"><Info className="h-4 w-4" /></div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Aplicación de agroquímico planeada en Parcela Las Huertas</p>
                      <p className="text-[11px] text-slate-400">Se programó Imidacloprid. Días de carencia calculados: Cosecha segura a partir del 8 de Junio.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STOCK / LOTES TAB ================= */}
          {activeTab === 'stock' && (
            <div>
              {selectedProductId === null ? (
                // Catálogo de Productos
                <div>
                  <p className="text-sm text-slate-500 mb-6">
                    Selecciona un producto para ver el desglose detallado de sus lotes cosechados y el estatus LMR correspondiente.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {products.map(prod => {
                      const visual = inventoryVisuals[prod.id] ?? inventoryVisuals.limon_persa;
                      const warningsCount = prod.batches.filter(b => b.status === 'warning').length;
                      const dangerCount = prod.batches.filter(b => b.status === 'danger').length;
                      return (
                        <div
                          key={prod.id}
                          onClick={() => setSelectedProductId(prod.id)}
                          className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-[#40916c] transition-all cursor-pointer group flex flex-col justify-between min-h-[260px]"
                        >
                          <div className="absolute inset-0">
                            <img
                              src={resolveImageSrc(visual.image)}
                              alt={prod.name}
                              className="h-full w-full object-cover opacity-20 transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <div className="relative z-10 p-6 flex-1 flex flex-col justify-between text-white">
                            <div className="flex justify-between items-start mb-4">
                              <h3 className="font-extrabold text-lg text-slate-900 drop-shadow-sm group-hover:text-[#1b4332] transition-colors">{prod.name}</h3>
                              <span className="text-xs bg-white/70 backdrop-blur-md px-3 py-1 rounded-full text-slate-900 font-bold border border-slate-200/80">
                                {prod.batches.length} Lotes
                              </span>
                            </div>
                            
                            <div className="mt-4 space-y-2 rounded-2xl bg-white/65 backdrop-blur-sm p-4 border border-slate-200/70">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-600">Stock Total:</span>
                                <span className="font-bold text-slate-900">{prod.totalStock.toLocaleString()} {prod.unit}</span>
                              </div>
                              <div className="flex gap-2 mt-4 pt-4 border-t border-slate-200/70">
                                {dangerCount > 0 && (
                                  <span className="text-[10px] bg-red-50 text-red-700 border border-red-200 font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
                                    {dangerCount} Peligro LMR
                                  </span>
                                )}
                                {warningsCount > 0 && (
                                  <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
                                    {warningsCount} Advertencia
                                  </span>
                                )}
                                {dangerCount === 0 && warningsCount === 0 && (
                                  <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
                                    Apto Exportación
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <span className="relative z-10 text-xs text-slate-700 font-bold mt-6 inline-block px-6 pb-6 group-hover:translate-x-1 transition-transform drop-shadow-sm">
                            Ver lotes e inventario →
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                // Detalle de Lotes del Producto Seleccionado
                (() => {
                  const product = products.find(p => p.id === selectedProductId);
                  if (!product) return null;
                  return (
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedProductId(null)}
                          className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
                        >
                          <ArrowLeft className="h-5 w-5" />
                        </button>
                        <h2 className="text-xl font-bold text-slate-800">Lotes de {product.name}</h2>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                                <th className="p-4 pl-6">ID de Lote</th>
                                <th className="p-4">Peso Disponible</th>
                                <th className="p-4">Fecha Cosecha</th>
                                <th className="p-4">Etiquetas de Químicos (LMR)</th>
                                <th className="p-4">Estado</th>
                                <th className="p-4 pr-6">Notas de Trazabilidad</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                              {product.batches.map(batch => (
                                <tr key={batch.id} className="hover:bg-slate-50/50">
                                  <td className="p-4 pl-6 font-mono font-bold text-[#1b4332]">{batch.id}</td>
                                  <td className="p-4 font-bold">{batch.weight.toLocaleString()} {product.unit}</td>
                                  <td className="p-4 text-slate-500">{batch.harvestDate}</td>
                                  <td className="p-4">
                                    <div className="flex flex-wrap gap-1">
                                      {batch.chemicalLabels.length > 0 ? (
                                        batch.chemicalLabels.map((l, i) => (
                                          <span 
                                            key={i}
                                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                              l === 'Clorpirifos' 
                                                ? 'bg-red-50 text-red-700 border border-red-200' 
                                                : l === 'Glifosato' || l === 'Imidacloprid' 
                                                  ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                                                  : 'bg-slate-100 text-slate-600'
                                            }`}
                                          >
                                            {l}
                                          </span>
                                        ))
                                      ) : (
                                        <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-2 py-0.5 rounded-full">
                                          Libre de Residuos
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    {batch.status === 'compliant' && (
                                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                                        <CheckCircle2 className="h-3.5 w-3.5" /> Apto UE / EE.UU.
                                      </span>
                                    )}
                                    {batch.status === 'warning' && (
                                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                                        <AlertTriangle className="h-3.5 w-3.5" /> Advertencia LMR
                                      </span>
                                    )}
                                    {batch.status === 'danger' && (
                                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
                                        <AlertTriangle className="h-3.5 w-3.5" /> Peligro Bloqueo
                                      </span>
                                    )}
                                  </td>
                                  <td className="p-4 pr-6 text-xs text-slate-500 max-w-xs">{batch.notes}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* ================= PARCELAS TAB ================= */}
          {activeTab === 'parcelas' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* List of Parcels */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Huertos y Parcelas</h3>
                {parcels.map(p => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedParcelId(p.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedParcelId === p.id 
                        ? 'bg-white border-[#2d6a4f] shadow-md ring-2 ring-[#d8f3dc]' 
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800">{p.name}</span>
                      <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">
                        {p.area} Hectáreas
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-slate-500 flex justify-between">
                      <span>Cultivo: {p.cropType}</span>
                      <span className="text-[#2d6a4f] font-semibold">
                        {p.chemicalHistory.length} registros químicos
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Parcel Details and Form */}
              <div className="lg:col-span-2 space-y-8">
                {(() => {
                  const parcel = parcels.find(p => p.id === selectedParcelId);
                  if (!parcel) return null;
                  return (
                    <div className="space-y-8">
                      {/* Overview */}
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h2 className="text-xl font-bold text-slate-800">{parcel.name}</h2>
                            <p className="text-xs text-slate-400 mt-1">Cultivo principal: {parcel.cropType}</p>
                          </div>
                        </div>

                        {/* Application History */}
                        <div className="space-y-4">
                          <h3 className="text-sm font-bold text-slate-700">Historial de Aplicaciones Químicas</h3>
                          <div className="overflow-hidden border border-slate-100 rounded-xl">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase">
                                  <th className="p-3 pl-4">Agroquímico</th>
                                  <th className="p-3">Fecha de Aplicación</th>
                                  <th className="p-3">Tipo</th>
                                  <th className="p-3 pr-4">Estado</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {parcel.chemicalHistory.length > 0 ? (
                                  parcel.chemicalHistory.map((h, i) => (
                                    <tr key={i} className="hover:bg-slate-50/50">
                                      <td className="p-3 pl-4 font-bold text-slate-700">{h.chemical}</td>
                                      <td className="p-3 text-slate-500">{h.date}</td>
                                      <td className="p-3">
                                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                          h.type === 'applied' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'
                                        }`}>
                                          {h.type === 'applied' ? 'Ya Aplicado' : 'Planeado (Verificar)'}
                                        </span>
                                      </td>
                                      <td className="p-3 pr-4">
                                        <span className={`inline-flex items-center gap-1 font-semibold ${
                                          h.status === 'completed' ? 'text-emerald-600' : 'text-blue-500'
                                        }`}>
                                          <span className={`w-1.5 h-1.5 rounded-full ${
                                            h.status === 'completed' ? 'bg-emerald-500' : 'bg-blue-500 animate-pulse'
                                          }`}></span>
                                          {h.status === 'completed' ? 'Ejecutado' : 'Pendiente'}
                                        </span>
                                      </td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan="4" className="p-4 text-center text-slate-400">Sin aplicaciones químicas registradas.</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Harvest Log */}
                        <div className="space-y-4 mt-6 pt-6 border-t border-slate-100">
                          <h3 className="text-sm font-bold text-slate-700">Registro de Cosechas Realizadas</h3>
                          <div className="overflow-hidden border border-slate-100 rounded-xl">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase">
                                  <th className="p-3 pl-4">Fecha</th>
                                  <th className="p-3">Peso Cosechado</th>
                                  <th className="p-3 pr-4">ID de Lote Resultante</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {parcel.harvests.length > 0 ? (
                                  parcel.harvests.map((h, i) => (
                                    <tr key={i} className="hover:bg-slate-50/50">
                                      <td className="p-3 pl-4 text-slate-500">{h.date}</td>
                                      <td className="p-3 font-bold">{h.weight.toLocaleString()} kg</td>
                                      <td className="p-3 pr-4 font-mono font-bold text-[#2d6a4f]">{h.batchId}</td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan="3" className="p-4 text-center text-slate-400">Sin cosechas registradas en esta parcela.</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>

                      {/* Twin Forms: Add Chemical & Register Harvest */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Add Chemical Form */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-1.5">
                            <Plus className="h-4.5 w-4.5 text-[#2d6a4f]" /> Aplicación de Químicos
                          </h3>
                          <form onSubmit={handleAddChemical} className="space-y-4">
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Seleccionar Agroquímico</label>
                              <select
                                value={newChemical.chemicalId}
                                onChange={(e) => setNewChemical({ ...newChemical, chemicalId: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                              >
                                {chemicalSafetyRules.map(r => (
                                  <option key={r.id} value={r.id}>{r.name}</option>
                                ))}
                              </select>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Fecha Aplicación</label>
                                <input
                                  type="date"
                                  value={newChemical.date}
                                  onChange={(e) => setNewChemical({ ...newChemical, date: e.target.value })}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Estado</label>
                                <select
                                  value={newChemical.type}
                                  onChange={(e) => setNewChemical({ ...newChemical, type: e.target.value })}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                                >
                                  <option value="applied">Ya Aplicado</option>
                                  <option value="planned">Planeado (Evaluar)</option>
                                </select>
                              </div>
                            </div>

                            {/* Real-time warnings based on chemical selection */}
                            {getChemicalWarning(newChemical.chemicalId)}

                            <button
                              type="submit"
                              className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-2 rounded-xl text-xs transition-colors mt-2"
                            >
                              Registrar en Bitácora
                            </button>
                          </form>
                        </div>

                        {/* Register Harvest Form */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                          <div>
                            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-1.5">
                              <Calendar className="h-4.5 w-4.5 text-[#2d6a4f]" /> Cosechar Parcela
                            </h3>
                            <p className="text-[11px] text-slate-400 mb-4">
                              Registra la cosecha física de este huerto. El lote generado heredará las aplicaciones activas de químicos.
                            </p>
                            <form onSubmit={handleRegisterHarvest} className="space-y-4">
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Peso Neto Cosechado (kg)</label>
                                <input
                                  type="number"
                                  placeholder="Ej: 5000"
                                  value={newHarvestRegister.weight}
                                  onChange={(e) => setNewHarvestRegister({ ...newHarvestRegister, weight: e.target.value })}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Fecha de Cosecha</label>
                                <input
                                  type="date"
                                  value={newHarvestRegister.date}
                                  onChange={(e) => setNewHarvestRegister({ ...newHarvestRegister, date: e.target.value })}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                                />
                              </div>
                              <button
                                type="submit"
                                className="w-full bg-[#2d6a4f] hover:bg-[#40916c] text-white font-bold py-2.5 rounded-xl text-xs transition-colors mt-4"
                              >
                                Procesar Cosecha de Fruta
                              </button>
                            </form>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>
          )}

          {/* ================= ENVÍOS TAB ================= */}
          {activeTab === 'envios' && (
            <div className="space-y-8">
              {selectedShipment ? (
                <div className="flex justify-center">
                  <div className="w-full max-w-5xl bg-white rounded-[2rem] border border-slate-200 shadow-[0_20px_60px_rgba(15,23,42,0.12)] overflow-hidden">
                    <div className="bg-gradient-to-r from-[#1b4332] via-[#2d6a4f] to-[#40916c] px-8 py-6 text-white">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.35em] text-[#d8f3dc]">Detalle del envío</p>
                          <h3 className="mt-2 text-3xl font-black leading-tight">{selectedShipment.id}</h3>
                          <p className="mt-2 text-sm text-[#e9f5ef]">{selectedShipment.product} · {selectedShipment.batchId} · {selectedShipment.destination}</p>
                        </div>
                        <button
                          onClick={() => setSelectedShipmentId(null)}
                          className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition-colors"
                        >
                          Volver a la lista
                        </button>
                      </div>
                    </div>

                    <div className="p-8 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {[
                          { label: 'Cantidad', value: `${selectedShipment.quantity.toLocaleString()} ${selectedShipmentProduct?.unit ?? 'kg'}` },
                          { label: 'Fecha', value: selectedShipment.date },
                          { label: 'Destino', value: selectedShipment.destination },
                          { label: 'Estatus', value: selectedShipment.status === 'delivered' ? 'Entregado' : selectedShipment.status === 'warning_check' ? 'En revisión' : 'Rechazado' },
                        ].map((item) => (
                          <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                            <p className="text-[11px] uppercase tracking-widest text-slate-400">{item.label}</p>
                            <p className="mt-2 text-sm font-bold text-slate-800">{item.value}</p>
                          </div>
                        ))}
                      </div>

                      <div className={`rounded-2xl border px-5 py-4 ${shipmentQuality?.sanitaryStatus.tone === 'red' ? 'border-red-200 bg-red-50 text-red-800' : shipmentQuality?.sanitaryStatus.tone === 'amber' ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
                        <p className="text-xs font-bold uppercase tracking-wider">Estado sanitario</p>
                        <p className="mt-2 text-lg font-black">{shipmentQuality?.sanitaryStatus.label}</p>
                        <p className="mt-1 text-sm">{shipmentQuality?.sanitaryStatus.description}</p>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <div>
                              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Certificaciones</p>
                              <h4 className="mt-1 text-lg font-black text-slate-800">Soporte documental del envío</h4>
                            </div>
                            <ShieldCheck className="h-6 w-6 text-[#2d6a4f]" />
                          </div>
                          <div className="space-y-3">
                            {shipmentQuality?.shipmentCertifications.map((cert) => (
                              <div key={cert.id} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 flex items-center justify-between gap-3">
                                <div>
                                  <p className="font-bold text-slate-800">{cert.title}</p>
                                  <p className="text-xs text-slate-500 mt-0.5">{cert.subtitle}</p>
                                  <p className="text-[11px] text-slate-400 mt-1">{cert.detail}</p>
                                </div>
                                <span className="shrink-0 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700">
                                  {cert.statusLabel}
                                </span>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <div>
                              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Sanidad</p>
                              <h4 className="mt-1 text-lg font-black text-slate-800">Revisión fitosanitaria y LMR</h4>
                            </div>
                            <AlertTriangle className={`h-6 w-6 ${selectedShipment.status === 'rejected' ? 'text-red-500' : selectedShipment.status === 'warning_check' ? 'text-amber-500' : 'text-emerald-600'}`} />
                          </div>

                          <div className="space-y-3">
                            {shipmentQuality?.sanitaryChecks.map((check) => (
                              <div key={check.label} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                                <div className="flex items-center justify-between gap-3">
                                  <p className="text-sm font-bold text-slate-800">{check.label}</p>
                                  <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${check.tone === 'red' ? 'bg-red-100 text-red-700' : check.tone === 'amber' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                    {check.tone === 'red' ? 'Crítico' : check.tone === 'amber' ? 'Atención' : 'OK'}
                                  </span>
                                </div>
                                <p className="mt-2 text-xs text-slate-500">{check.value}</p>
                              </div>
                            ))}
                          </div>

                          <div className="mt-5 rounded-2xl border border-slate-100 bg-[#f8fafc] px-4 py-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Lote vinculado</p>
                            <p className="mt-2 text-sm font-bold text-slate-800">{selectedShipmentBatch ? selectedShipmentBatch.id : selectedShipment.batchId}</p>
                            <p className="mt-1 text-xs text-slate-500">{selectedShipmentBatch?.notes ?? 'No se encontró el lote en stock, pero el envío sigue trazado por ID.'}</p>
                          </div>
                        </section>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                        <div className="flex flex-wrap items-center gap-3 justify-between">
                          <div>
                            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Trazabilidad</p>
                            <h4 className="mt-1 text-lg font-black text-slate-800">Ruta del envío</h4>
                          </div>
                          <button
                            onClick={() => setActiveTab('stock')}
                            className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#1b4332] border border-slate-200 hover:border-[#2d6a4f] transition-colors"
                          >
                            Abrir stock del lote
                          </button>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600">
                          <span className="rounded-full bg-white px-3 py-1.5 border border-slate-200">Origen: {selectedShipment.product}</span>
                          <span className="rounded-full bg-white px-3 py-1.5 border border-slate-200">Lote: {selectedShipment.batchId}</span>
                          <span className="rounded-full bg-white px-3 py-1.5 border border-slate-200">Destino: {selectedShipment.destination}</span>
                          <span className="rounded-full bg-white px-3 py-1.5 border border-slate-200">Fecha: {selectedShipment.date}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Bitácora de Envíos Realizados</h3>
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase">
                              <th className="p-4 pl-6">ID Envío</th>
                              <th className="p-4">Producto</th>
                              <th className="p-4">Lote Utilizado</th>
                              <th className="p-4">Cantidad</th>
                              <th className="p-4">País Destino</th>
                              <th className="p-4">Fecha</th>
                              <th className="p-4 pr-6">Estatus</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {shipments.map((shipment) => (
                              <tr
                                key={shipment.id}
                                onClick={() => setSelectedShipmentId(shipment.id)}
                                className="cursor-pointer hover:bg-[#f8fafc] transition-colors"
                              >
                                <td className="p-4 pl-6 font-bold text-[#1b4332]">{shipment.id}</td>
                                <td className="p-4 font-bold">{shipment.product}</td>
                                <td className="p-4 font-mono">{shipment.batchId}</td>
                                <td className="p-4 font-bold">{shipment.quantity.toLocaleString()}</td>
                                <td className="p-4 flex items-center gap-1.5 mt-2">
                                  <Globe className="h-3.5 w-3.5 text-slate-400" />
                                  <span>{shipment.destination}</span>
                                </td>
                                <td className="p-4 text-slate-500">{shipment.date}</td>
                                <td className="p-4 pr-6">
                                  {shipment.status === 'delivered' && (
                                    <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold px-2 py-0.5 rounded-full">
                                      Entregado
                                    </span>
                                  )}
                                  {shipment.status === 'warning_check' && (
                                    <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-100 font-bold px-2 py-0.5 rounded-full">
                                      En Tránsito / Alerta
                                    </span>
                                  )}
                                  {shipment.status === 'rejected' && (
                                    <span className="text-[10px] bg-red-50 text-red-700 border border-red-100 font-bold px-2 py-0.5 rounded-full">
                                      Rechazado Aduana (LMR)
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-1.5">
                        <Plus className="h-4.5 w-4.5 text-[#2d6a4f]" /> Registrar Nuevo Envío
                      </h3>
                      
                      <form onSubmit={handleRegisterShipment} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Seleccionar Lote de Origen</label>
                          <select
                            value={newShipment.batchId}
                            onChange={(e) => setNewShipment({ ...newShipment, batchId: e.target.value })}
                            required
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                          >
                            <option value="">-- Selecciona lote en stock --</option>
                            {products.map(p => 
                              p.batches.map(b => (
                                <option key={b.id} value={b.id}>
                                  {b.id} ({p.name} - Disp: {b.weight} {p.unit} - {b.status.toUpperCase()})
                                </option>
                              ))
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">País de Destino</label>
                          <select
                            value={newShipment.destination}
                            onChange={(e) => setNewShipment({ ...newShipment, destination: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                          >
                            <option value="España (UE)">España (UE) - Restricción LMR Alta</option>
                            <option value="Alemania (UE)">Alemania (UE) - Restricción LMR Alta</option>
                            <option value="Estados Unidos">Estados Unidos - Restricción LMR Media</option>
                            <option value="Japón">Japón - Restricción Clorpirifos</option>
                            <option value="Canadá">Canadá - Restricción Espirotetramat</option>
                            <option value="México">México - Local</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cantidad a Exportar</label>
                          <input
                            type="number"
                            placeholder="Cantidad en kg/L"
                            value={newShipment.quantity}
                            onChange={(e) => setNewShipment({ ...newShipment, quantity: e.target.value })}
                            required
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Fecha de Embarque</label>
                          <input
                            type="date"
                            value={newShipment.date}
                            onChange={(e) => setNewShipment({ ...newShipment, date: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                          />
                        </div>

                        {shipmentWarning && (
                          <div className={`p-4 rounded-xl border text-xs ${
                            shipmentWarning.level === 'danger' 
                              ? 'bg-red-50 border-red-200 text-red-800' 
                              : shipmentWarning.level === 'warning' 
                                ? 'bg-amber-50 border-amber-200 text-amber-800'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          }`}>
                            <div className="flex gap-2">
                              {shipmentWarning.level === 'danger' ? (
                                <AlertCircle className="h-5 w-5 shrink-0" />
                              ) : shipmentWarning.level === 'warning' ? (
                                <AlertTriangle className="h-5 w-5 shrink-0" />
                              ) : (
                                <CheckCircle2 className="h-5 w-5 shrink-0" />
                              )}
                              <div>
                                <span className="font-bold block mb-1">Resultado de Validación LMR:</span>
                                <span>{shipmentWarning.message}</span>
                                {shipmentWarning.details.length > 0 && (
                                  <ul className="list-disc pl-4 mt-2 space-y-1">
                                    {shipmentWarning.details.map((d, i) => (
                                      <li key={i} className="text-[10px]">
                                        <span className="font-bold">{d.name}</span>: {d.explanation}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        <button
                          type="submit"
                          className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                        >
                          Autorizar y Enviar
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= AGREGAR PRODUCTO (Builder) ================= */}
          {activeTab === 'agregar_producto' && (
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
              
              <div className="border-b border-slate-100 pb-4">
                <p className="text-sm text-slate-500">
                  Esta sección te permite ingresar el peso bruto cosechado de un huerto y desglosar qué productos derivados se produjeron. Los derivados heredarán de forma directa las advertencias LMR activas de la parcela origen.
                </p>
              </div>

              <div className="space-y-6">
                
                {/* Paso 1: Origen */}
                <div>
                  <h3 className="text-sm font-bold text-[#1b4332] mb-3">Paso 1: Parcela de Origen y Datos de la Cosecha</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Parcela</label>
                      <select
                        value={harvestForm.parcelId}
                        onChange={(e) => setHarvestForm({ ...harvestForm, parcelId: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1"
                      >
                        {parcels.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({p.cropType})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Peso Cosechado Bruto (kg)</label>
                      <input
                        type="number"
                        placeholder="Ej: 8000"
                        value={harvestForm.weight}
                        onChange={(e) => setHarvestForm({ ...harvestForm, weight: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">ID Lote Generado</label>
                      <input
                        type="text"
                        disabled
                        value={harvestForm.batchId}
                        className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-500"
                      />
                    </div>
                  </div>
                  
                  {/* Inherited agrochemicals visualization */}
                  {(() => {
                    const parcel = parcels.find(p => p.id === harvestForm.parcelId);
                    const recentChems = parcel ? parcel.chemicalHistory.map(h => h.chemical) : [];
                    return (
                      <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs flex items-center justify-between">
                        <span className="text-slate-500">Químicos heredados activos en el huerto:</span>
                        <div className="flex gap-1.5">
                          {recentChems.length > 0 ? (
                            recentChems.map((c, i) => (
                              <span key={i} className="bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                                {c}
                              </span>
                            ))
                          ) : (
                            <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                              Libre de Químicos
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Paso 2: Derivados list builder */}
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="text-sm font-bold text-[#1b4332] mb-3">Paso 2: Crear Lista de Productos Derivados</h3>
                  
                  <form onSubmit={handleAddDerived} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Tipo Producto Derivado</label>
                      <select
                        value={newDerived.type}
                        onChange={(e) => setNewDerived({ ...newDerived, type: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                      >
                        <option value="Limón en Fresco">Limón en Fresco (kg)</option>
                        <option value="Jugo Concentrado">Jugo Concentrado (kg)</option>
                        <option value="Aceite Esencial">Aceite Esencial (L)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Cantidad</label>
                      <input
                        type="number"
                        placeholder="Cantidad"
                        value={newDerived.quantity}
                        onChange={(e) => setNewDerived({ ...newDerived, quantity: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-[#2d6a4f] hover:bg-[#40916c] text-white font-bold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Plus className="h-4 w-4" /> Agregar Derivado
                    </button>
                  </form>

                  {/* List of current derived items to create */}
                  {derivedProducts.length > 0 && (
                    <div className="space-y-2 border border-slate-100 p-3 rounded-2xl">
                      <p className="text-[11px] font-bold text-slate-400 mb-2">Productos listos para registrar en stock:</p>
                      {derivedProducts.map((item, idx) => (
                        <div key={item.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-xs">
                          <div>
                            <span className="font-bold text-slate-800">{item.type}</span>
                            <span className="text-slate-500 ml-2">({item.quantity} {item.unit})</span>
                            <span className="text-[10px] text-slate-400 block mt-1">Heredará agroquímicos de cosecha.</span>
                          </div>
                          <button
                            onClick={() => setDerivedProducts(derivedProducts.filter(d => d.id !== item.id))}
                            className="p-1 hover:bg-red-50 text-red-500 rounded-lg"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Paso 3: Save button */}
                <div className="border-t border-slate-100 pt-6">
                  <button
                    onClick={handleApplyHarvestForm}
                    disabled={derivedProducts.length === 0}
                    className="w-full bg-[#1b4332] hover:bg-[#2d6a4f] text-white font-bold py-3 rounded-xl transition-colors disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                  >
                    Aplicar Cambios e Incorporar al Stock General
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* ================= CHAT IA TAB ================= */}
          {activeTab === 'chat' && (
            <div className="max-w-4xl mx-auto h-[600px] bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
              
              {/* Chat messages */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] p-4 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-[#2d6a4f] text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 rounded-tl-none border border-slate-200 shadow-sm'
                    }`}>
                      <p>{msg.text}</p>
                      <span className={`text-[9px] block text-right mt-1.5 ${
                        msg.sender === 'user' ? 'text-[#b7e4c7]' : 'text-slate-400'
                      }`}>
                        {msg.time}
                      </span>
                    </div>
                  </div>
                ))}
                
                {isAiTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1.5 items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-100"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-200"></span>
                    </div>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-slate-200 bg-white flex gap-3">
                <input
                  type="text"
                  placeholder="Pregunta a la IA sobre Límites Máximos de Residuos, restricciones por país..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#2d6a4f]"
                />
                <button
                  onClick={() => handleSendChat()}
                  className="bg-[#2d6a4f] hover:bg-[#1b4332] text-white font-bold px-6 py-2 rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <Send className="h-4 w-4" /> Enviar
                </button>
              </div>

            </div>
          )}

        </main>
      </div>

    </div>
  );
}
