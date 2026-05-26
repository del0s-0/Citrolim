import React, { useState, useEffect, useRef } from 'react';
import { Leaf, Droplet, ShieldCheck, MapPin, Phone, Mail, ChevronRight, Menu, X, Sun, MessageSquare, Send, Bot, X as CloseIcon, Loader2 } from 'lucide-react';

// --- Custom Hooks for Animations ---
const useElementOnScreen = (options) => {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (entry.isIntersecting) {
        setIsVisible(true);
        if (containerRef.current) observer.unobserve(containerRef.current);
      }
    }, options);
    
    if (containerRef.current) observer.observe(containerRef.current);
    
    return () => {
      if (containerRef.current) observer.unobserve(containerRef.current);
    };
  }, [containerRef, options]);

  return [containerRef, isVisible];
};

const FadeInSection = ({ children, delay = 'delay-0', className = '' }) => {
  const [ref, isVisible] = useElementOnScreen({ threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} ${delay} ${className}`}
    >
      {children}
    </div>
  );
};

// --- Componente del Chatbot ---
const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '¡Hola! Soy el asistente virtual de Citrolim. ¿En qué te puedo ayudar hoy? Puedo responder dudas sobre exportación, cultivo de cítricos o nuestra plataforma Círculo Verde.'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const apiKey = ""; // API Key proveída por el entorno
      const systemInstruction = `Eres un asistente virtual experto en agronomía para la empresa "Citrolim", ubicada en Tierra Caliente, Michoacán (México). 
      Citrolim se especializa en la exportación mayorista de cítricos (Limón Persa, Mexicano), aceites esenciales y jugos concentrados. 
      Ayudas a productores locales a cumplir con normas internacionales (LMR, inocuidad) y los invitas a unirse al programa "Círculo Verde" para digitalizar sus parcelas y asegurar exportaciones sin rechazos. 
      Responde de manera profesional, amable, y concisa.`;

      // Preparamos el historial para Gemini
      const contents = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));
      contents.push({ role: 'user', parts: [{ text: userMessage }] });

      const payload = {
        contents: contents,
        systemInstruction: { parts: [{ text: systemInstruction }] }
      };

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Error al conectar con el asistente.');

      const data = await response.json();
      const botReply = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (botReply) {
        setMessages(prev => [...prev, { role: 'assistant', content: botReply }]);
      } else {
        throw new Error('Respuesta vacía');
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Lo siento, en este momento tengo problemas de conexión. Por favor, intenta de nuevo más tarde o contacta soporte.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Contenedor del Botón Flotante */}
      <div className={`fixed bottom-6 right-6 z-50 transition-all duration-300 origin-bottom-right ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}>
        <div className="animate-bounce" style={{ animationDuration: '3s' }}>
          <button
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 p-0 rounded-full shadow-2xl hover:scale-110 transition-transform duration-300 flex items-center justify-center overflow-hidden border-2 border-[#1b4332] bg-[#a1c6f5]"
            aria-label="Abrir asistente IA"
          >
            <img 
              src="/file.svg" 
              alt="Limoncito Bot" 
              className="w-full h-full object-cover" 
            />
          </button>
        </div>
      </div>

      {/* Ventana del Chat */}
      <div
        className={`fixed bottom-6 right-6 z-50 w-full max-w-[380px] h-[550px] max-h-[80vh] bg-white rounded-2xl shadow-2xl flex flex-col transition-all duration-300 origin-bottom-right overflow-hidden ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}
      >
        {/* Cabecera */}
        <div className="bg-[#f0fdf4] border-b border-[#d8f3dc] p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-[#1b4332] flex items-center justify-center bg-[#a1c6f5] shrink-0">
              <img 
                src="/file.svg" 
                alt="Limoncito Bot" 
                className="w-full h-full object-cover" 
              />
            </div>
            <div>
              <h3 className="font-bold text-[#1b4332] text-sm">Asistente IA Citrolim</h3>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-xs text-green-600 font-medium">En línea</span>
              </div>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-gray-700 p-1">
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Área de Mensajes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50" style={{ backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '16px 16px' }}>
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-[#1b4332] text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2 text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin text-[#40916c]" /> Escribiendo...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 bg-white border-t border-gray-100">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="flex-1 bg-gray-100 border-transparent focus:bg-white focus:border-[#40916c] focus:ring-2 focus:ring-[#d8f3dc] rounded-full px-4 py-2 text-sm outline-none transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="bg-[#40916c] text-white p-2.5 rounded-full hover:bg-[#2d6a4f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};


// --- Main Application Component ---
export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle Navbar Background on Scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#fdfbf7] font-sans overflow-x-hidden text-[#1b4332]">
      {/* --- Global Custom Styles for Animations & Waves --- */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float 7s ease-in-out 3s infinite; }
        .animate-float-fast { animation: float 4s ease-in-out 1s infinite; }
        
        .wave-bottom {
          position: absolute;
          bottom: -1px;
          left: 0;
          width: 100%;
          overflow: hidden;
          line-height: 0;
        }
        .wave-bottom svg {
          position: relative;
          display: block;
          width: calc(100% + 1.3px);
          height: 80px;
        }
        @media (min-width: 768px) {
          .wave-bottom svg { height: 120px; }
        }
      `}} />

      {/* --- Navbar --- */}
      <nav className={`fixed w-full z-40 transition-all duration-300 ${isScrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sun className="h-8 w-8 text-[#eab308]" />
            <span className="text-2xl font-bold tracking-tighter text-[#1b4332]">CITROLIM</span>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8 font-medium">
            <a href="#origen" className="hover:text-[#40916c] transition-colors">Nuestro Origen</a>
            <a href="#productos" className="hover:text-[#40916c] transition-colors">Productos</a>
            <a href="#circulo-verde" className="flex items-center gap-1 text-[#2d6a4f] bg-[#d8f3dc] px-4 py-2 rounded-full hover:bg-[#b7e4c7] transition-colors">
              <ShieldCheck className="h-4 w-4" /> Círculo Verde
            </a>
            <a href="#contacto" className="hover:text-[#40916c] transition-colors">Contacto</a>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg py-4 flex flex-col items-center gap-4">
             <a href="#origen" onClick={() => setMobileMenuOpen(false)}>Nuestro Origen</a>
             <a href="#productos" onClick={() => setMobileMenuOpen(false)}>Productos</a>
             <a href="#circulo-verde" onClick={() => setMobileMenuOpen(false)} className="text-[#2d6a4f] font-bold">Círculo Verde</a>
          </div>
        )}
      </nav>

      {/* --- Hero Section (Pastel Yellow) --- */}
      <section className="relative pt-32 pb-48 bg-[#fef9c3] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center relative z-10">
          <FadeInSection>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6 text-[#14532d]">
              La esencia de <br/>
              <span className="text-[#40916c]">Tierra Caliente</span> <br/>
              en cada gota.
            </h1>
            <p className="text-lg md:text-xl text-[#2f3e46] mb-8 max-w-lg">
              Cultivamos y procesamos los mejores cítricos de Michoacán para el mundo. Calidad, trazabilidad y frescura desde la huerta hasta tu industria.
            </p>
            <div className="flex gap-4">
              <button className="bg-[#1b4332] text-white px-8 py-4 rounded-full font-bold hover:bg-[#2d6a4f] transition-transform hover:scale-105 shadow-lg flex items-center gap-2">
                Ver Catálogo <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </FadeInSection>

          <div className="relative h-[400px] hidden md:block">
            {/* Floating Elements mimicking Ricola's organic feel */}
            <img 
              src="https://images.unsplash.com/photo-1590502593747-4229879f7625?auto=format&fit=crop&q=80&w=600" 
              alt="Limón en rama" 
              className="absolute top-0 right-0 w-80 h-80 object-cover rounded-full border-8 border-white shadow-2xl animate-float z-20"
            />
            <div className="absolute -bottom-10 left-10 w-48 h-48 bg-[#dcfce7] rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float-delayed"></div>
            <div className="absolute top-10 -right-10 w-64 h-64 bg-[#fde047] rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
            
            {/* Floating Leaf Icon */}
            <div className="absolute top-1/4 left-1/4 bg-white p-4 rounded-full shadow-lg animate-float-fast z-30">
              <Leaf className="h-8 w-8 text-[#40916c]" />
            </div>
          </div>
        </div>

        {/* Wavy bottom divider */}
        <div className="wave-bottom text-[#fdfbf7]">
          <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,119.21,192.39,101.41,236.4,89.05,280.4,72.48,321.39,56.44Z" fill="currentColor"></path>
          </svg>
        </div>
      </section>

      {/* --- Values Section --- */}
      <section id="origen" className="py-24 max-w-7xl mx-auto px-6">
        <FadeInSection className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-[#1b4332] mb-6">Nuestras Raíces</h2>
          <p className="text-lg text-gray-600">
            Con sede en Apatzingán, Michoacán, Citrolim representa el esfuerzo de cientos de familias productoras. Nos especializamos en el mercado de mayoreo agroindustrial, garantizando inocuidad y cumplimiento normativo internacional.
          </p>
        </FadeInSection>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: <ShieldCheck className="h-10 w-10 text-[#40916c]"/>, title: "Calidad de Exportación", desc: "Cumplimos con las normativas más estrictas de LMR para Europa y EE.UU." },
            { icon: <Droplet className="h-10 w-10 text-[#40916c]"/>, title: "Derivados Puros", desc: "Extracción en frío para aceites esenciales y jugos concentrados de primera línea." },
            { icon: <Leaf className="h-10 w-10 text-[#40916c]"/>, title: "Agricultura Sostenible", desc: "Prácticas respetuosas con la tierra caliente y sus recursos hídricos." }
          ].map((item, i) => (
            <FadeInSection key={i} delay={`delay-${i * 100}`}>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#e2e8f0] hover:shadow-xl transition-shadow text-center group h-full">
                <div className="bg-[#f0fdf4] w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            </FadeInSection>
          ))}
        </div>
      </section>

      {/* --- The "Círculo Verde" Section (Hackathon Focus) --- */}
      <section id="circulo-verde" className="relative py-32 bg-[#dcfce7] overflow-hidden">
         {/* Wavy Top */}
         <div className="absolute top-0 left-0 w-100 w-full overflow-hidden leading-0 text-[#fdfbf7] rotate-180">
          <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-[60px] md:h-[100px]">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,119.21,192.39,101.41,236.4,89.05,280.4,72.48,321.39,56.44Z" fill="currentColor"></path>
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <FadeInSection>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1557002666-616198f1f50a?auto=format&fit=crop&q=80&w=800" 
                alt="Agricultor en Tierra Caliente" 
                className="rounded-[3rem] shadow-2xl relative z-10"
              />
              {/* Badge overlay */}
              <div className="absolute -bottom-8 -right-8 bg-white p-6 rounded-3xl shadow-xl z-20 animate-float-fast max-w-[200px] text-center border-2 border-[#40916c]">
                <ShieldCheck className="h-12 w-12 text-[#40916c] mx-auto mb-2" />
                <p className="font-bold text-[#1b4332] text-sm leading-tight">Certificación LMR Círculo Verde</p>
              </div>
            </div>
          </FadeInSection>

          <FadeInSection delay="delay-200">
            <span className="inline-block py-1 px-3 rounded-full bg-[#b7e4c7] text-[#1b4332] font-bold text-sm tracking-widest uppercase mb-4">
              Innovación y Trazabilidad
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1b4332] mb-6">
              Únete al <span className="text-[#2d6a4f]">Círculo Verde</span>
            </h2>
            <p className="text-lg text-[#2f3e46] mb-6">
              Más que proveedores, somos un ecosistema. Nuestra plataforma tecnológica asegura la trazabilidad total desde la huerta hasta el embarque. 
            </p>
            <ul className="space-y-4 mb-8">
              {[
                "Monitoreo digital de agroquímicos en tiempo real.",
                "Sitio web gratuito y perfil verificado para productores aliados.",
                "Alertas tempranas para asegurar exportaciones sin rechazos."
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="mt-1 bg-[#40916c] rounded-full p-1"><Check className="h-3 w-3 text-white" /></div>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <button className="bg-[#1b4332] text-white px-8 py-4 rounded-full font-bold hover:bg-[#2d6a4f] transition-all shadow-lg">
              Portal para Productores
            </button>
          </FadeInSection>
        </div>

        {/* Wavy Bottom */}
        <div className="wave-bottom text-[#fdfbf7]">
          <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,119.21,192.39,101.41,236.4,89.05,280.4,72.48,321.39,56.44Z" fill="currentColor"></path>
          </svg>
        </div>
      </section>

      {/* --- Products Section --- */}
      <section id="productos" className="py-24 max-w-7xl mx-auto px-6">
        <FadeInSection className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-[#1b4332] mb-4">Nuestros Productos</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">Suministro mayorista constante y confiable para la industria alimentaria y cosmética a nivel global.</p>
        </FadeInSection>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { img: "https://images.unsplash.com/photo-1550828520-4cb496926fc9?auto=format&fit=crop&q=80&w=600", title: "Cítricos en Fresco", desc: "Limón Persa y Mexicano con calidad de exportación." },
            { img: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&q=80&w=600", title: "Aceites Esenciales", desc: "Extracción pura, ideal para la industria cosmética y de fragancias." },
            { img: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&q=80&w=600", title: "Jugos Concentrados", desc: "Base perfecta para bebidas, procesado bajo estrictos estándares." }
          ].map((prod, i) => (
            <FadeInSection key={i} delay={`delay-${i * 100}`}>
              <div className="group cursor-pointer">
                <div className="overflow-hidden rounded-3xl mb-4 relative shadow-md">
                  <div className="absolute inset-0 bg-[#40916c]/20 group-hover:bg-transparent transition-colors z-10"></div>
                  <img src={prod.img} alt={prod.title} className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-700" />
                </div>
                <h3 className="text-2xl font-bold text-[#1b4332] mb-2 text-center">{prod.title}</h3>
                <p className="text-center text-gray-600">{prod.desc}</p>
              </div>
            </FadeInSection>
          ))}
        </div>
      </section>

      {/* --- Footer --- */}
      <footer id="contacto" className="bg-[#1b4332] text-white pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-12 mb-16">
          <div>
            <div className="flex items-center gap-2 mb-6">
               <Sun className="h-8 w-8 text-[#eab308]" />
               <span className="text-2xl font-bold tracking-tighter">CITROLIM</span>
            </div>
            <p className="text-[#b7e4c7] mb-6">Ecosistema Inteligente para el Desarrollo Productivo y Social de las Regiones.</p>
          </div>
          
          <div>
            <h4 className="text-xl font-bold mb-6 text-[#fef9c3]">Contacto</h4>
            <ul className="space-y-4 text-[#b7e4c7]">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-1 text-[#40916c]" />
                <span>Carretera Apatzingán-Aguililla km 8 S/N<br/>Las Canoas, Apatzingán, Michoacán<br/>C.P. 60710</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-[#40916c]" />
                <span>+52 (453) 113 0181</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-[#40916c]" />
                <span>contacto@citrolim.com.mx</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xl font-bold mb-6 text-[#fef9c3]">Portal HackaTEC</h4>
            <p className="text-[#b7e4c7] mb-4">Ingreso exclusivo para productores aliados y verificación de trazabilidad LMR.</p>
            <button className="w-full bg-[#40916c] hover:bg-[#2d6a4f] text-white font-bold py-3 rounded-xl transition-colors border border-[#52b788]">
              Acceso a Productores
            </button>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 border-t border-[#2d6a4f] pt-8 text-center text-[#95d5b2] text-sm flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; 2026 Citrolim S.A. de C.V. - Prototipo para HackaTEC.</p>
          <div className="flex gap-4">
             <a href="#" className="hover:text-white transition-colors">Privacidad</a>
             <a href="#" className="hover:text-white transition-colors">Términos</a>
          </div>
        </div>
      </footer>

      {/* --- Inject Chatbot --- */}
      <Chatbot />
    </div>
  );
}

// --- Componentes Gráficos Personalizados ---

// Icon helper components missing from lucide-react import list
function Check(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}