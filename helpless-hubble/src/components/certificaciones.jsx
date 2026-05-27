import React, { useState, useEffect } from 'react';
import { Sun, ArrowLeft, FileText, Download, ShieldCheck, Award, FileBadge2, Menu, X, LayoutDashboard } from 'lucide-react';

export default function Certificaciones() {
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

  // Lista de certificaciones placeholder
  // Puedes actualizar la ruta 'pdfUrl' con el enlace a tus archivos reales.
  const certs = [
    {
      id: 1,
      title: "FSSC 22000 v6",
      desc: "Food Safety System Certification",
      icon: <ShieldCheck className="h-10 w-10 text-[#40916c]" />,
      pdfUrl: "/knowledge/resource/FSSC 22000 Certificate Citrolim.pdf", // La carpeta 'public' se sirve desde la raíz ('/')
    },
    {
      id: 2,
      title: "FDA Registered",
      desc: "US Food & Drug Administration",
      icon: <Award className="h-10 w-10 text-[#40916c]" />,
      pdfUrl: "/knowledge/resource/FDA Registration.pdf",
    },
    {
      id: 3,
      title: "HACCP Certified",
      desc: "Hazard Analysis Critical Control Points",
      icon: <FileBadge2 className="h-10 w-10 text-[#40916c]" />,
      pdfUrl: "/knowledge/resource/6. HACCP Summary Of CCP.pdf",
    },
    {
      id: 4,
      title: "Esquema GFSI",
      desc: "Reconocido a través de FSSC 22000",
      icon: <ShieldCheck className="h-10 w-10 text-[#40916c]" />,
      pdfUrl: "/knowledge/resource/4. GFSI Certificate FSSC 22000.pdf",
    },
    {
      id: 5,
      title: "Sustainability L2",
      desc: "Compromiso Ambiental",
      icon: <Award className="h-10 w-10 text-[#40916c]" />,
      pdfUrl: "/knowledge/resource/POLDIR-005 Policy Environment V5.pdf",
    },
    {
      id: 6,
      title: "Código de Ética",
      desc: "POLDIR-037",
      icon: <FileText className="h-10 w-10 text-[#40916c]" />,
      pdfUrl: "/knowledge/resource/POLDIR-037 Code of Ethics & Conduct.pdf",
    }
  ];

  return (
    <div className="w-full min-h-screen relative bg-[#fdfbf7] font-sans overflow-x-hidden text-[#1b4332]">
      {/* --- Global Custom Styles for Animations & Waves --- */}
      <style dangerouslySetInnerHTML={{__html: `
          @keyframes float {
            0% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-10px) rotate(1deg); }
            100% { transform: translateY(0px) rotate(0deg); }
          }
          .animate-float { animation: float 6s ease-in-out infinite; }
          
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
      <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src="/citro.jpeg" alt="Citrolim Logo" className="h-10 w-10 object-cover rounded-full border-2 border-white/60 shadow-sm" />
            <span className="text-2xl font-bold tracking-tighter text-[#1b4332]">CITROLIM</span>
          </a>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8 font-medium">
            <a href="/" className="flex items-center gap-1 hover:text-[#40916c] transition-colors">
              <ArrowLeft className="h-4 w-4" /> Inicio
            </a>
            <a href="/#productos" className="hover:text-[#40916c] transition-colors">Productos</a>
            <a href="/#circulo-verde" className="flex items-center gap-1 text-[#2d6a4f] bg-[#d8f3dc] px-4 py-2 rounded-full hover:bg-[#b7e4c7] transition-colors">
              <ShieldCheck className="h-4 w-4" /> Círculo Verde
            </a>
            <a href="/#contacto" className="hover:text-[#40916c] transition-colors">Contacto</a>
            <a href="/dashboard" className="flex items-center gap-1 hover:text-[#40916c] transition-colors" aria-label="Abrir el dashboard">
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </a>
          </div>

          {/* Mobile Menu Toggle and Dashboard Button */}
          <div className="flex md:hidden items-center gap-4">
            <a href="/dashboard" className="hover:text-[#40916c] transition-colors" aria-label="Abrir el dashboard">
              <LayoutDashboard className="h-6 w-6" />
            </a>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg py-4 flex flex-col items-center gap-4">
             <a href="/" className="flex items-center gap-1 text-[#1b4332] font-bold" onClick={() => setMobileMenuOpen(false)}>
               <ArrowLeft className="h-4 w-4" /> Inicio
             </a>
             <a href="/#productos" onClick={() => setMobileMenuOpen(false)}>Productos</a>
             <a href="/#circulo-verde" onClick={() => setMobileMenuOpen(false)} className="text-[#2d6a4f] font-bold">Círculo Verde</a>
             <a href="/#contacto" onClick={() => setMobileMenuOpen(false)}>Contacto</a>
             <a href="/dashboard" onClick={() => setMobileMenuOpen(false)}>Dashboard</a>
          </div>
        )}
      </nav>

      {/* --- Hero Section --- */}
      <section className="relative pt-32 pb-32 bg-[#dcfce7] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <div className="inline-block p-4 bg-white rounded-full shadow-md mb-6 animate-float">
            <Award className="h-12 w-12 text-[#40916c]" />
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4 text-[#14532d]">
            Nuestras <span className="text-[#40916c]">Certificaciones</span>
          </h1>
          <p className="text-lg md:text-xl text-[#2f3e46] max-w-2xl mx-auto">
            Garantizamos la más alta calidad y seguridad en nuestros procesos a través de avales internacionales y nacionales.
          </p>
        </div>

        {/* Wavy bottom divider */}
        <div className="wave-bottom text-[#fdfbf7]">
          <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,119.21,192.39,101.41,236.4,89.05,280.4,72.48,321.39,56.44Z" fill="currentColor"></path>
          </svg>
        </div>
      </section>

      {/* --- Certificaciones Grid --- */}
      <section className="py-20 max-w-7xl mx-auto px-6 min-h-[40vh]">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {certs.map((cert) => (
            <div key={cert.id} className="bg-white p-8 rounded-3xl shadow-sm border border-[#e2e8f0] hover:shadow-xl transition-all duration-300 group flex flex-col items-center text-center">
              <div className="bg-[#f0fdf4] w-20 h-20 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {cert.icon}
              </div>
              <h3 className="text-xl font-bold mb-2 text-[#1b4332]">{cert.title}</h3>
              <p className="text-gray-600 mb-6 flex-grow">{cert.desc}</p>
              
              <a 
                href={cert.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-[#d8f3dc] text-[#2d6a4f] py-3 rounded-full font-semibold hover:bg-[#b7e4c7] transition-colors"
              >
                <Download className="h-5 w-5" />
                Ver PDF
              </a>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center border-t border-[#e2e8f0] pt-10">
          <p className="text-gray-500 italic">
            ¿Necesitas cargar un nuevo certificado? Reemplaza el enlace "#" en el código fuente con la ruta de tu archivo PDF (ej: "/pdfs/certificado-nuevo.pdf").
          </p>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="bg-[#1b4332] text-white py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <img src="/citro.jpeg" alt="Citrolim Logo" className="h-8 w-8 object-cover rounded-full border border-white/50" />
            <span className="text-xl font-bold tracking-tighter">CITROLIM</span>
          </div>
          <p className="text-[#95d5b2] text-sm">
            &copy; {new Date().getFullYear()} Citrolim S.A. de C.V. - Prototipo para HackaTEC.
          </p>
        </div>
      </footer>
    </div>
  );
}
