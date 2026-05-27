import React, { useState, useEffect, useRef } from 'react';
import { Leaf, Droplet, ShieldCheck, MapPin, Phone, Mail, ChevronRight, Menu, X, Sun, Sparkles, Send, X as CloseIcon, Mic, Maximize2, Minimize2, MessageSquare, LayoutDashboard } from 'lucide-react';
import { marked } from 'marked';
import Chart from 'chart.js/auto';
import Dashboard from './Dashboard';

marked.use({ gfm: true, breaks: true });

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

// ── SVG íconos inline ────────────────────────────────────────────────────────
const SVG_SPEAKER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width:14px;height:14px"><path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06zM18.584 5.106a.75.75 0 011.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 11-1.06-1.06 8.25 8.25 0 000-11.668.75.75 0 010-1.06z"/><path d="M15.932 7.757a.75.75 0 011.061 0 6 6 0 010 8.486.75.75 0 01-1.06-1.061 4.5 4.5 0 000-6.364.75.75 0 010-1.061z"/></svg>`;
const SVG_STOP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width:14px;height:14px"><path fill-rule="evenodd" d="M4.5 7.5a3 3 0 013-3h9a3 3 0 013 3v9a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9z" clip-rule="evenodd"/></svg>`;

// ── Estilos CSS (portados de magenta-mass) ───────────────────────────────────
const CHATBOT_CSS = `
  #cbot-wrap[data-theme="dark"] {
    --bg-header:#1e293b; --bg-chat:#020617; --bg-input-area:#0f172a; --bg-input:#1e293b;
    --bg-bubble-bot:#1e293b; --bg-bubble-user:#059669;
    --bg-kpi:#0f172a; --bg-chart:#0f172a; --bg-cert:#1e293b;
    --text-title:#f8fafc; --text-msg:#e2e8f0; --text-status:#34d399; --text-time:#475569;
    --border-box:rgba(16,185,129,.22); --border-div:rgba(100,116,139,.3);
    --avatar-bg:rgba(16,185,129,.18); --avatar-border:rgba(16,185,129,.3);
    --accent:#10b981; --accent-hover:#34d399; --accent-on:#0f172a;
    --input-border:rgba(100,116,139,.4); --input-ph:#475569;
    --mic-bg:#1e293b; --mic-color:#64748b; --mic-border:rgba(100,116,139,.4);
    --tab-active-bg:rgba(16,185,129,.18); --tab-active-text:#34d399; --tab-idle:#64748b;
    --dot-bg:radial-gradient(circle at 1px 1px,rgba(255,255,255,.025) 1px,transparent 0);
    --shadow-box:0 30px 60px rgba(0,0,0,.65);
    --error-bg:rgba(127,29,29,.35); --error-border:rgba(239,68,68,.3); --error-text:#fca5a5;
    --scrollbar:#334155; --chart-text:#94a3b8; --chart-grid:rgba(255,255,255,.05);
    --md-code-bg:rgba(16,185,129,.14); --md-pre-bg:rgba(0,0,0,.35);
    --md-pre-text:#e2e8f0; --md-th-bg:rgba(16,185,129,.12); --md-table-border:rgba(100,116,139,.3);
  }
  #cbot-wrap[data-theme="light"] {
    --bg-header:#ffffff; --bg-chat:#f8fafc; --bg-input-area:#f1f5f9; --bg-input:#ffffff;
    --bg-bubble-bot:#ffffff; --bg-bubble-user:#059669;
    --bg-kpi:#ffffff; --bg-chart:#ffffff; --bg-cert:#f1f5f9;
    --text-title:#0f172a; --text-msg:#1e293b; --text-status:#059669; --text-time:#94a3b8;
    --border-box:rgba(16,185,129,.3); --border-div:rgba(148,163,184,.45);
    --avatar-bg:rgba(16,185,129,.12); --avatar-border:rgba(16,185,129,.35);
    --accent:#10b981; --accent-hover:#059669; --accent-on:#ffffff;
    --input-border:rgba(148,163,184,.6); --input-ph:#94a3b8;
    --mic-bg:#ffffff; --mic-color:#64748b; --mic-border:rgba(148,163,184,.6);
    --tab-active-bg:rgba(16,185,129,.12); --tab-active-text:#059669; --tab-idle:#94a3b8;
    --dot-bg:radial-gradient(circle at 1px 1px,rgba(16,185,129,.06) 1px,transparent 0);
    --shadow-box:0 30px 60px rgba(0,0,0,.1);
    --error-bg:rgba(254,242,242,.9); --error-border:rgba(239,68,68,.4); --error-text:#b91c1c;
    --scrollbar:#cbd5e1; --chart-text:#475569; --chart-grid:rgba(0,0,0,.06);
    --md-code-bg:rgba(16,185,129,.1); --md-pre-bg:rgba(0,0,0,.05);
    --md-pre-text:#1e293b; --md-th-bg:rgba(16,185,129,.08); --md-table-border:rgba(148,163,184,.4);
  }
  /* ─ Burbujas ─ */
  .cbot-bubble-bot  { background-color:var(--bg-bubble-bot); color:var(--text-msg); border:1px solid var(--border-div); }
  .cbot-bubble-user { background-color:var(--bg-bubble-user); color:#fff; }
  .cbot-bubble-err  { background-color:var(--error-bg); border:1px solid var(--error-border); color:var(--error-text); }
  .cbot-footer      { border-top:1px solid var(--border-div); }
  /* ─ TTS btn ─ */
  .cbot-tts { display:flex;align-items:center;justify-content:center;width:1.75rem;height:1.75rem;border-radius:9999px;border:1px solid var(--border-div);background:transparent;color:var(--text-time);cursor:pointer;transition:all .15s;flex-shrink:0; }
  .cbot-tts:hover { border-color:var(--accent);color:var(--accent); }
  .cbot-tts.speaking { border-color:var(--accent);color:var(--accent);animation:cbot-tts-pulse 1.5s ease-in-out infinite; }
  @keyframes cbot-tts-pulse{0%,100%{box-shadow:0 0 0 0 rgba(16,185,129,.4)}50%{box-shadow:0 0 0 6px rgba(16,185,129,0)}}
  /* ─ Mic btn ─ */
  .cbot-mic { width:2.5rem;height:2.5rem;border-radius:9999px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1.5px solid var(--mic-border);background-color:var(--mic-bg);color:var(--mic-color);cursor:pointer;transition:all .15s; }
  .cbot-mic:hover { border-color:var(--accent);color:var(--accent); }
  .cbot-mic.recording { background-color:#ef4444;border-color:#ef4444;color:#fff;animation:cbot-mic-pulse 1.2s ease-in-out infinite; }
  @keyframes cbot-mic-pulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.5)}50%{box-shadow:0 0 0 10px rgba(239,68,68,0)}}
  /* ─ Send btn ─ */
  .cbot-send { width:2.5rem;height:2.5rem;border-radius:9999px;background-color:var(--accent);color:var(--accent-on);display:flex;align-items:center;justify-content:center;flex-shrink:0;border:none;cursor:pointer;transition:all .15s; }
  .cbot-send:hover { background-color:var(--accent-hover); }
  .cbot-send:active { transform:scale(.92); }
  .cbot-send:disabled { opacity:.38;cursor:not-allowed;transform:none; }
  /* ─ Tabs ─ */
  .cbot-tab { transition:all .15s;color:var(--tab-idle);background:transparent;cursor:pointer;border:none;font-size:.75rem;font-weight:600; }
  .cbot-tab.active { background-color:var(--tab-active-bg);color:var(--tab-active-text); }
  .cbot-tab:not(.active):hover { color:var(--accent); }
  /* ─ Theme btn ─ */
  .cbot-theme-btn { width:2rem;height:2rem;border-radius:9999px;display:flex;align-items:center;justify-content:center;border:1px solid var(--border-box);cursor:pointer;font-size:.9rem;transition:all .15s;background:transparent;flex-shrink:0; }
  .cbot-theme-btn:hover { background-color:rgba(16,185,129,.12);transform:rotate(20deg); }
  /* ─ Fullscreen btn ─ */
  .cbot-fs-btn { width:2rem;height:2rem;border-radius:9999px;display:flex;align-items:center;justify-content:center;border:1px solid var(--border-box);cursor:pointer;font-size:.85rem;transition:all .15s;background:transparent;flex-shrink:0;color:var(--text-time); }
  .cbot-fs-btn:hover { background-color:rgba(16,185,129,.12);color:var(--accent); }
  /* ─ Input ─ */
  .cbot-input { background-color:var(--bg-input);color:var(--text-title);border:1.5px solid var(--input-border);outline:none;transition:border-color .15s,box-shadow .15s; }
  .cbot-input::placeholder { color:var(--input-ph); }
  .cbot-input:focus { border-color:var(--accent);box-shadow:0 0 0 3px rgba(16,185,129,.18); }
  /* ─ KPI / chart / cert cards ─ */
  .cbot-kpi  { background-color:var(--bg-kpi);  border:1px solid var(--border-div); }
  .cbot-chart-card { background-color:var(--bg-chart); border:1px solid var(--border-div); }
  .cbot-cert { background-color:var(--bg-cert);  border:1px solid var(--border-div); }
  /* ─ Markdown ─ */
  .cbot-md p { margin:0 0 .45rem; }
  .cbot-md p:last-child { margin-bottom:0; }
  .cbot-md h1,.cbot-md h2 { font-size:.87rem;font-weight:700;color:var(--accent);margin:.65rem 0 .3rem;padding-bottom:.25rem;border-bottom:1px solid var(--border-div); }
  .cbot-md h3,.cbot-md h4 { font-size:.82rem;font-weight:700;color:var(--text-title);margin:.5rem 0 .2rem; }
  .cbot-md ul,.cbot-md ol { padding-left:1.35rem;margin:.3rem 0 .45rem; }
  .cbot-md ul { list-style-type:disc; }
  .cbot-md ol { list-style-type:decimal; }
  .cbot-md li { margin:.22rem 0;line-height:1.58; }
  .cbot-md strong { font-weight:700;color:var(--text-title); }
  .cbot-md em { font-style:italic;opacity:.9; }
  .cbot-md code { font-family:monospace;font-size:.78em;background:var(--md-code-bg);color:var(--accent);padding:.08em .4em;border-radius:.3rem; }
  .cbot-md pre { background:var(--md-pre-bg);border-radius:.65rem;padding:.75rem .9rem;overflow-x:auto;margin:.45rem 0;border:1px solid var(--border-div); }
  .cbot-md pre code { background:none;color:var(--md-pre-text);padding:0; }
  .cbot-md blockquote { border-left:3px solid var(--accent);padding:.1rem 0 .1rem .75rem;margin:.45rem 0;color:var(--text-time);font-style:italic; }
  .cbot-md table { width:100%;border-collapse:collapse;font-size:.78em;margin:.5rem 0; }
  .cbot-md th,.cbot-md td { border:1px solid var(--md-table-border);padding:.3rem .55rem;text-align:left; }
  .cbot-md th { background:var(--md-th-bg);font-weight:700;color:var(--text-title); }
  .cbot-md hr { border:none;border-top:1px solid var(--border-div);margin:.6rem 0; }
  /* ─ Scrollbars ─ */
  .cbot-scroll::-webkit-scrollbar { width:4px; }
  .cbot-scroll::-webkit-scrollbar-track { background:transparent; }
  .cbot-scroll::-webkit-scrollbar-thumb { background:var(--scrollbar);border-radius:9999px; }
  /* ─ Avatar ─ */
  .cbot-avatar { background-color:var(--avatar-bg);border:1px solid var(--avatar-border); }
`;

// ── Componente del Chatbot ────────────────────────────────────────────────────
const Chatbot = () => {
  const [isOpen,       setIsOpen]       = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDark,       setIsDark]       = useState(true);
  const [activePanel,  setActivePanel]  = useState('chat');
  const [messages,     setMessages]     = useState([{
    role: 'assistant',
    content: '¡Hola! Soy el asistente de **Citrolim**. Puedo ayudarte con:\n- Exportaciones y comercio exterior\n- Trazabilidad y procesos agroindustriales\n- Certificaciones y cumplimiento B2B\n\nTambién puedes ver el 📊 **Dashboard** con nuestros indicadores de exportación.'
  }]);
  const [inputValue,   setInputValue]   = useState('');
  const [isLoading,    setIsLoading]    = useState(false);
  const [statusText,   setStatusText]   = useState('En línea');
  const [isRecording,  setIsRecording]  = useState(false);
  const [chartsReady,  setChartsReady]  = useState(false);

  const messagesEndRef  = useRef(null);
  const recognitionRef  = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const textareaRef     = useRef(null);
  const activeTtsBtnRef = useRef(null);
  const chartInstances  = useRef({ trend: null, dest: null, quality: null });
  const canvasTrend     = useRef(null);
  const canvasDest      = useRef(null);
  const canvasQuality   = useRef(null);

  // Scroll al fondo
  const scrollBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollBottom(); }, [messages, isOpen]);

  // Guardar/recuperar tema
  useEffect(() => {
    try { const t = localStorage.getItem('cbot-theme'); if (t === 'light') setIsDark(false); } catch (_) {}
  }, []);

  // Actualizar tema en charts al cambiar
  useEffect(() => { updateChartsTheme(); }, [isDark]);

  // ── Micrófono ────────────────────────────────────────────────────────────
  // Primero intenta SpeechRecognition. Si no existe o falla, usa MediaRecorder
  // y transcribe el audio en el backend. Ese camino funciona mejor en Linux.
  const [micSupported, setMicSupported] = useState(false);
  const micSrcRef = useRef(null); // guarda el constructor para recrear instancias
  const preferServerTranscriptionRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SRC = (/** @type {any} */ (window)).SpeechRecognition
             || (/** @type {any} */ (window)).webkitSpeechRecognition;
    const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    const isLinux = /Linux/i.test(navigator.userAgent);
    preferServerTranscriptionRef.current = Boolean(canRecord && isLinux);

    if (SRC && !preferServerTranscriptionRef.current) {
      micSrcRef.current = SRC;
      recognitionRef.current = buildRec(SRC);
    }

    setMicSupported(Boolean(SRC || canRecord));

    return () => {
      try { recognitionRef.current?.abort(); } catch (_) {}
      try { mediaRecorderRef.current?.stop(); } catch (_) {}
      try { mediaStreamRef.current?.getTracks()?.forEach(track => track.stop()); } catch (_) {}
    };
  }, []);

  // Construye (o reconstruye) la instancia de reconocimiento.
  // Algunos browsers (Safari, Brave) exigen una instancia nueva por sesión.
  const buildRec = (SRC) => {
    let networkRetry = 0; // un solo reintento silencioso antes de mostrar error

    const rec = new SRC();
    rec.lang = 'es-MX'; rec.continuous = false; rec.interimResults = true;

    rec.onresult = (e) => {
      networkRetry = 0;
      const t = Array.from(e.results).map(r => r[0].transcript).join('');
      setInputValue(t);
    };

    rec.onend = () => {
      setIsRecording(false);
      setStatusText('En línea');
      // Recrear instancia para el siguiente uso (evita errores de estado interno)
      if (micSrcRef.current) recognitionRef.current = buildRec(micSrcRef.current);
    };

    rec.onerror = (e) => {
      setIsRecording(false);
      setStatusText('En línea');

      if (e.error === 'aborted') return; // cancelación normal, no mostrar nada

      if (e.error === 'network') {
        // Si el servicio del navegador falla, usar el fallback compatible con Linux.
        if (navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
          startMediaRecording();
          networkRetry = 0;
          return;
        }

        // Diagnosticar causa probable según el contexto del navegador
        const win  = /** @type {any} */ (window);
        const nav  = /** @type {any} */ (navigator);
        const isBrave   = typeof nav.brave !== 'undefined';
        const isSecure  = window.isSecureContext;
        const isLocalHost = ['localhost','127.0.0.1'].includes(window.location.hostname);

        let msg;
        if (isBrave) {
          msg = '🦁 Brave bloquea el micrófono por defecto.\n'
              + 'Solución: haz clic en el icono del León (🦁) en la barra de dirección → desactiva "Shields" para este sitio y recarga.';
        } else if (!isSecure && !isLocalHost) {
          msg = '🔒 El reconocimiento de voz requiere HTTPS.\n'
              + 'Accede al sitio con una URL segura (https://) o usa Chrome/Edge en localhost para desarrollo.';
        } else {
          msg = '🌐 Error de red al procesar la voz.\n'
              + 'Verifica tu conexión a internet. Si usas Opera o una VPN, intenta desactivarla temporalmente.';
        }
        addMsg({ role: 'error', content: msg });
        networkRetry = 0;
        return;
      }

      const MSGS = {
        'not-allowed':        '🔐 Permiso de micrófono denegado.\nHaz clic en el candado 🔒 de la barra de dirección → Permisos de micrófono → Permitir.',
        'no-speech':          '🎤 No se detectó voz. Habla más cerca del micrófono e intenta de nuevo.',
        'audio-capture':      '🎙 No se encontró micrófono. Verifica que esté conectado y no lo use otra app.',
        'service-not-allowed':'⚠️ Servicio de voz no disponible en este contexto (requiere HTTPS).',
      };
      addMsg({ role: 'error', content: MSGS[e.error] ?? `Error de micrófono: ${e.error}` });
    };

    return rec;
  };

  const getAudioMimeType = () => {
    if (typeof MediaRecorder === 'undefined') return '';
    if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) return 'audio/webm;codecs=opus';
    if (MediaRecorder.isTypeSupported('audio/webm')) return 'audio/webm';
    if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) return 'audio/ogg;codecs=opus';
    if (MediaRecorder.isTypeSupported('audio/ogg')) return 'audio/ogg';
    return '';
  };

  const transcribeAudio = async (blob) => {
    const form = new FormData();
    const extension = blob.type.includes('ogg') ? 'ogg' : 'webm';
    form.append('audio', blob, `citrolim-audio.${extension}`);

    const res = await fetch('/api/transcribe', {
      method: 'POST',
      body: form,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || data.error) {
      throw new Error(data.error || 'No se pudo transcribir el audio.');
    }

    return data.text || '';
  };

  const startMediaRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      addMsg({ role: 'error', content: '🎙 Tu navegador no permite grabar audio en este contexto. Usa localhost o HTTPS.' });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = getAudioMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      audioChunksRef.current = [];
      mediaStreamRef.current = stream;
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data?.size) audioChunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        setIsRecording(false);
        setStatusText('Transcribiendo…');
        stream.getTracks().forEach(track => track.stop());
        recorder.requestData?.();

        try {
          const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });p
          if (blob.size === 0) {
            addMsg({ role: 'error', content: 'No se capturó audio. Mantén presionado/graba unos segundos y vuelve a intentarlo.' });
            setStatusText('En línea');
            return;
          }

          const text = (await transcribeAudio(blob)).trim();
          if (text) {
            setInputValue(text);
            setStatusText('En línea');
            setTimeout(() => resizeTextarea(), 0);
          } else {
            addMsg({ role: 'error', content: 'No pude detectar voz clara en el audio.' });
            setStatusText('En línea');
          }
        } catch (error) {
          addMsg({ role: 'error', content: error.message || 'No se pudo transcribir el audio.' });
          setStatusText('En línea');
        }
      };

      recorder.start(250);
      setIsRecording(true);
      setStatusText('Grabando… toca el micrófono para detener');
    } catch (error) {
      setIsRecording(false);
      setStatusText('En línea');
      addMsg({ role: 'error', content: 'No pude acceder al micrófono. Revisa permisos del navegador y que otra app no lo esté usando.' });
    }
  };

  // Inicializar charts cuando se muestra el panel dashboard.
  // Usamos doble rAF: el primero espera el commit del DOM, el segundo espera el paint.
  // Así los <canvas> ya tienen dimensiones reales cuando Chart.js los mide.
  useEffect(() => {
    if (activePanel !== 'dashboard' || !isOpen) return;
    let raf1, raf2;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        initCharts();
        setChartsReady(true);
      });
    });
    return () => { cancelAnimationFrame(raf1); cancelAnimationFrame(raf2); };
  }, [activePanel, isOpen]);

  // ── Helpers TTS ─────────────────────────────────────────────────────────
  const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Mejor voz española con fallbacks (Chrome carga async, Safari es síncrono)
  const getBestVoice = () => {
    const vs = window.speechSynthesis.getVoices();
    return vs.find(v => v.lang === 'es-MX')
        || vs.find(v => v.lang === 'es-419')
        || vs.find(v => v.lang.startsWith('es-'))
        || vs.find(v => v.lang.startsWith('es'))
        || null;
  };

  const resetTtsBtn = (btn) => {
    btn.classList.remove('speaking');
    btn.innerHTML = SVG_SPEAKER;
    btn.title = 'Escuchar respuesta';
  };

  const speakText = (plain, btn) => {
    if (!hasTTS) return;
    // Toggle: mismo botón = detener
    if (activeTtsBtnRef.current === btn) { window.speechSynthesis.cancel(); return; }
    // Parar anterior
    if (activeTtsBtnRef.current) { window.speechSynthesis.cancel(); resetTtsBtn(activeTtsBtnRef.current); }
    // Chrome/Edge necesitan cancel() antes de speak() para evitar cola fantasma
    window.speechSynthesis.cancel();

    const utt = new SpeechSynthesisUtterance(plain);
    utt.lang = 'es-MX'; utt.rate = 0.92; utt.pitch = 1.05;
    const voice = getBestVoice();
    if (voice) utt.voice = voice;

    activeTtsBtnRef.current = btn;
    btn.classList.add('speaking'); btn.innerHTML = SVG_STOP; btn.title = 'Detener audio';

    // iOS Safari: la síntesis se pausa sola tras ~15 s → latido cada 10 s
    let iosTimer = null;
    if (typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent)) {
      iosTimer = setInterval(() => {
        if (window.speechSynthesis.speaking) { window.speechSynthesis.pause(); window.speechSynthesis.resume(); }
        else clearInterval(iosTimer);
      }, 10000);
    }

    const done = () => {
      clearInterval(iosTimer);
      if (activeTtsBtnRef.current === btn) { resetTtsBtn(btn); activeTtsBtnRef.current = null; }
    };
    utt.onend = done;
    utt.onerror = (e) => {
      // 'interrupted' y 'canceled' son normales al parar manualmente
      if (e.error !== 'interrupted' && e.error !== 'canceled') console.warn('TTS:', e.error);
      done();
    };
    window.speechSynthesis.speak(utt);
  };

  // Handler TTS: resuelve race condition de carga de voces en Chrome/Firefox/Safari
  // Recibe el texto, devuelve el handler onClick (btn se obtiene de e.currentTarget)
  const attachTtsClick = (plain) => (e) => {
    if (!hasTTS) return;
    const btn = e.currentTarget;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      speakText(plain, btn);
    } else {
      // Chrome carga voces async; Firefox/algunos mobile nunca disparan voiceschanged
      let done = false;
      const trySpeak = () => { if (!done) { done = true; speakText(plain, btn); } };
      window.speechSynthesis.addEventListener('voiceschanged', trySpeak, { once: true });
      setTimeout(trySpeak, 800);
    }
  };

  // ── Helpers Charts ───────────────────────────────────────────────────────
  const gc = () => ({
    text: isDark ? '#94a3b8' : '#475569',
    grid: isDark ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'
  });

  const initCharts = () => {
    const c = gc();
    if (!canvasTrend.current || !canvasDest.current || !canvasQuality.current) return;

    // destruir anteriores si existen
    chartInstances.current.trend?.destroy();
    chartInstances.current.dest?.destroy();
    chartInstances.current.quality?.destroy();

    // Tendencia estimada — valores marcados como proyección simulada
    chartInstances.current.trend = new Chart(canvasTrend.current, {
      type: 'bar',
      data: {
        labels: ['2020','2021','2022','2023','2024','2025*'],
        datasets: [{ label:'Ton', data:[12000,15500,18000,21000,24800,28400],
          backgroundColor:['rgba(16,185,129,.4)','rgba(16,185,129,.5)','rgba(16,185,129,.6)','rgba(16,185,129,.7)','rgba(16,185,129,.85)','rgba(16,185,129,1)'],
          borderColor:'#10b981', borderWidth:1.5, borderRadius:5 }]
      },
      options: { responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false},
          tooltip:{ callbacks:{ footer:() => ['*2025: proyección simulada para demo HackaTec'] } } },
        scales: { x:{ticks:{color:c.text,font:{size:9}},grid:{color:c.grid}},
                  y:{ticks:{color:c.text,font:{size:9},callback:(v)=>Number(v)/1000+'k'},grid:{color:c.grid}} } }
    });

    // Destinos — 5 categorías limpias (Japón absorbido en Asia-Pac, Alemania en UE)
    // Distribución visual marcada como simulada para demo
    chartInstances.current.dest = new Chart(canvasDest.current, {
      type: 'doughnut',
      data: {
        labels: ['EUA','Canadá','Unión Europea','Asia-Pacífico','Otros'],
        datasets: [{ data:[70,15,8,5,2],
          backgroundColor:['#10b981','#3b82f6','#f59e0b','#06b6d4','#64748b'],
          borderWidth:0, hoverOffset:6 }]
      },
      options: { responsive:true, maintainAspectRatio:false, cutout:'62%',
        plugins:{ legend:{ position:'right', labels:{color:c.text,font:{size:9},boxWidth:10,padding:6} },
          tooltip:{ callbacks:{ footer:() => ['Distribución simulada — demo HackaTec'] } } } }
    });

    // Indicadores documentales (renombrado "Satisfacción B2B" → "Confianza documental")
    chartInstances.current.quality = new Chart(canvasQuality.current, {
      type: 'bar',
      data: {
        labels: ['Pureza producto','Cumplimiento reg.','Eficiencia logística','Confianza documental','Trazabilidad digital'],
        datasets: [{ label:'%', data:[99.2,100,96.8,98.1,100], borderRadius:4,
          backgroundColor:['rgba(16,185,129,.75)','rgba(16,185,129,1)','rgba(59,130,246,.75)','rgba(16,185,129,.75)','rgba(16,185,129,1)'] }]
      },
      options: { indexAxis:'y', responsive:true, maintainAspectRatio:false,
        plugins:{legend:{display:false}},
        scales: { x:{min:90,max:101,ticks:{color:c.text,font:{size:9},callback:(v)=>v+'%'},grid:{color:c.grid}},
                  y:{ticks:{color:c.text,font:{size:9}},grid:{display:false}} } }
    });
  };

  const updateChartsTheme = () => {
    if (!chartsReady) return;
    const c = gc();
    [chartInstances.current.trend, chartInstances.current.dest, chartInstances.current.quality].forEach(ch => {
      if (!ch) return;
      const sc = ch.options.scales ?? {};
      for (const ax of Object.values(sc)) {
        if (ax.ticks) ax.ticks.color = c.text;
        if (ax.grid)  ax.grid.color  = c.grid;
      }
      if (ch.options.plugins?.legend?.labels) ch.options.plugins.legend.labels.color = c.text;
      ch.update();
    });
  };

  // ── Mensajes helpers ─────────────────────────────────────────────────────
  const addMsg = (msg) => setMessages(prev => [...prev, msg]);

  // ── Toggle micrófono ─────────────────────────────────────────────────────
  const toggleRecording = () => {
    if (!micSupported || isLoading) return;

    if (isRecording) {
      try { recognitionRef.current?.stop(); } catch (_) {}
      try {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      } catch (_) {}
      return;
    }

    if (preferServerTranscriptionRef.current) {
      startMediaRecording();
      return;
    }

    const rec = recognitionRef.current;
    if (!rec) {
      startMediaRecording();
      return;
    }

    // Si la instancia anterior quedó en estado inconsistente, creamos una nueva
    try {
      rec.start();
      setIsRecording(true);
      setStatusText('Escuchando…');
    } catch (err) {
      // InvalidStateError = ya está corriendo → parar y reiniciar
      if (err instanceof DOMException && err.name === 'InvalidStateError') {
        try { rec.abort(); } catch (_) {}
        if (micSrcRef.current) {
          const fresh = buildRec(micSrcRef.current);
          recognitionRef.current = fresh;
          try { fresh.start(); setIsRecording(true); setStatusText('Escuchando…'); } catch (_) {}
        }
      } else {
        console.warn('mic start error:', err);
        startMediaRecording();
      }
    }
  };

  // ── Enviar mensaje ───────────────────────────────────────────────────────
  const handleSend = async () => {
    const msg = inputValue.trim();
    if (!msg || isLoading) return;
    if (isRecording) recognitionRef.current?.stop();
    if (isRecording && mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
    setInputValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    addMsg({ role: 'user', content: msg });
    setIsLoading(true);
    setStatusText('escribiendo…');
    try {
      const res  = await fetch('/api/chat', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ message: msg }) });
      if (!res.ok) { const e = await res.json().catch(()=>({})); addMsg({ role:'error', content: e?.error ?? `Error (${res.status})` }); return; }
      const data = await res.json();
      if (data?.error) { addMsg({ role:'error', content: data.error }); return; }
      addMsg({ role:'assistant', content: data?.answer ?? '(Sin respuesta)' });
    } catch (_) {
      addMsg({ role:'error', content:'No se pudo conectar con el servidor.' });
    } finally {
      setIsLoading(false);
      setStatusText('En línea');
      textareaRef.current?.focus();
    }
  };

  // ── Resize textarea ───────────────────────────────────────────────────────
  const resizeTextarea = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 144) + 'px';
  };

  // ── Toggle tema ───────────────────────────────────────────────────────────
  const toggleTheme = () => {
    setIsDark(d => {
      const next = !d;
      try { localStorage.setItem('cbot-theme', next ? 'dark' : 'light'); } catch (_) {}
      return next;
    });
  };

  // ── Toggle fullscreen ────────────────────────────────────────────────────
  const toggleFullscreen = () => setIsFullscreen(f => !f);

  // ── Cerrar chat ───────────────────────────────────────────────────────────
  const closeChat = () => { setIsOpen(false); setIsFullscreen(false); };

  // ── Estilos dinámicos de la ventana ──────────────────────────────────────
  const windowStyle = isFullscreen
    ? { position:'fixed', inset:0, width:'100%', height:'100%', borderRadius:0, zIndex:9999,
        boxShadow:'none', display:'flex', flexDirection:'column',
        backgroundColor:'var(--bg-chat)', border:'none' }
    : { position:'fixed', bottom:'1rem', right:'1rem', zIndex:9999,
        width:'calc(100vw - 2rem)', maxWidth:'860px', height:'90vh', maxHeight:'860px',
        borderRadius:'1rem', overflow:'hidden', display:'flex', flexDirection:'column',
        boxShadow:'var(--shadow-box)', border:'1px solid var(--border-box)',
        backgroundColor:'var(--bg-chat)' };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Estilos CSS inyectados */}
      <style dangerouslySetInnerHTML={{ __html: CHATBOT_CSS }} />

      {/* Botón flotante */}
      <div className={`fixed bottom-6 right-6 z-[9998] transition-all duration-300 origin-bottom-right
                       ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}>
        <div style={{ animation:'bounce 3s ease-in-out infinite' }}>
          <button
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 rounded-full shadow-2xl hover:scale-110 transition-transform duration-300 flex items-center justify-center overflow-hidden border-2 border-[#1b4332] bg-[#a1c6f5]"
            aria-label="Abrir asistente IA"
          >
            <img src="/file.svg" alt="Limoncito Bot" className="w-full h-full object-cover" />
          </button>
        </div>
      </div>

      {/* Ventana de chat */}
      <div
        id="cbot-wrap"
        data-theme={isDark ? 'dark' : 'light'}
        style={{
          ...windowStyle,
          transition: 'opacity .3s, transform .3s',
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? 'scale(1)' : 'scale(0)',
          pointerEvents: isOpen ? 'auto' : 'none',
          transformOrigin: isFullscreen ? 'center' : 'bottom right',
        }}
      >
        {/* ─ Header ─ */}
        <div className="px-4 py-3 flex items-center gap-3 shrink-0"
             style={{ backgroundColor:'var(--bg-header)', borderBottom:'1px solid var(--border-div)' }}>
          {/* Avatar + nombre */}
          <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 cbot-avatar flex items-center justify-center">
            <img src="/file.svg" alt="Limoncito Bot" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm leading-tight truncate" style={{ color:'var(--text-title)' }}>
              Citro-Bot🤖
            </h3>
            <p className="text-xs" style={{ color:'var(--text-status)' }}>{statusText}</p>
          </div>
          {/* Tabs */}
          <div className="flex rounded-xl overflow-hidden shrink-0" style={{ border:'1px solid var(--border-div)' }}>
            <button className={`cbot-tab px-3 py-1.5 ${activePanel==='chat' ? 'active' : ''}`}
                    onClick={() => setActivePanel('chat')}>💬 Chat</button>
            <button className={`cbot-tab px-3 py-1.5 ${activePanel==='dashboard' ? 'active' : ''}`}
                    onClick={() => setActivePanel('dashboard')}>📊 Dashboard</button>
          </div>
          {/* Tema */}
          <button className="cbot-theme-btn" title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'} onClick={toggleTheme}>
            {isDark ? '☀️' : '🌙'}
          </button>
          {/* Fullscreen */}
          <button className="cbot-fs-btn" title={isFullscreen ? 'Restaurar tamaño' : 'Pantalla completa'} onClick={toggleFullscreen}>
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          {/* Cerrar */}
          <button className="cbot-fs-btn" title="Cerrar" onClick={closeChat}>
            <CloseIcon size={14} />
          </button>
        </div>

        {/* ─ Cuerpo ─ */}
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Panel chat */}
          <div className={`${activePanel === 'dashboard' ? 'hidden' : 'flex'} flex-col flex-1 min-h-0`}>
            {/* Mensajes */}
            <div className="cbot-scroll flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3"
                 style={{ backgroundColor:'var(--bg-chat)', backgroundImage:'var(--dot-bg)', backgroundSize:'24px 24px' }}>
              {messages.map((msg, i) => {
                if (msg.role === 'user') {
                  return (
                    <div key={i} className="flex justify-end">
                      <div className="cbot-bubble-user rounded-2xl rounded-br-sm px-4 py-2.5 text-sm leading-relaxed shadow-md"
                           style={{ maxWidth:'84%' }}>
                        {msg.content.split('\n').map((l, j) => <span key={j}>{l}{j < msg.content.split('\n').length-1 && <br/>}</span>)}
                        <span className="block text-right text-[10px] mt-1 -mb-0.5 select-none"
                              style={{ color:'rgba(255,255,255,.55)' }}>
                          {new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}
                        </span>
                      </div>
                    </div>
                  );
                }
                if (msg.role === 'error') {
                  return (
                    <div key={i} className="flex items-end gap-2" style={{ maxWidth:'84%' }}>
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0 select-none"
                           style={{ background:'rgba(239,68,68,.15)', border:'1px solid rgba(239,68,68,.3)' }}>⚠️</div>
                      <div className="cbot-bubble-err rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm leading-relaxed shadow-md">{msg.content}</div>
                    </div>
                  );
                }
                // assistant
                const html  = marked.parse(msg.content);
                const plain = typeof document !== 'undefined'
                  ? (() => { const d = document.createElement('div'); d.innerHTML = html; return (d.textContent ?? d.innerText ?? '').replace(/\s+/g,' ').trim(); })()
                  : html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                const ttsId = `cbot-tts-${i}`;
                return (
                  <div key={i} className="flex items-end gap-2" style={{ maxWidth:'86%' }}>
                    <div className="cbot-bubble-bot rounded-2xl rounded-bl-sm px-4 py-3 shadow-md min-w-0 overflow-hidden">
                      <div className="cbot-md text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />
                      <div className="cbot-footer flex items-center justify-between mt-2 pt-1.5">
                        {hasTTS && (
                          <button id={ttsId} className="cbot-tts"
                                  title="Escuchar respuesta"
                                  dangerouslySetInnerHTML={{ __html: SVG_SPEAKER }}
                                  onClick={attachTtsClick(plain)}
                          />
                        )}
                        <span className="text-[10px] select-none" style={{ color:'var(--text-time)' }}>
                          {new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {/* Typing indicator */}
              {isLoading && (
                <div className="flex items-end gap-2" style={{ maxWidth:'84%' }}>

                  <div className="cbot-bubble-bot rounded-2xl rounded-bl-sm px-4 py-3 shadow-md flex items-center gap-1.5">
                    {[0,150,300].map(d => (
                      <span key={d} className="w-2 h-2 rounded-full animate-bounce"
                            style={{ backgroundColor:'#34d399', animationDelay:`${d}ms` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            {/* Input */}
            <div className="px-3 py-3 flex items-end gap-2 shrink-0"
                 style={{ backgroundColor:'var(--bg-input-area)', borderTop:'1px solid var(--border-div)' }}>
              <button
                className={`cbot-mic ${isRecording ? 'recording' : ''}`}
                title={
                  !micSupported
                    ? 'Reconocimiento de voz no disponible (usa Chrome o Edge)'
                    : isRecording ? 'Detener grabación' : 'Activar micrófono'
                }
                style={!micSupported ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                disabled={!micSupported}
                onClick={toggleRecording}
              >
                <Mic size={16} />
              </button>
              <textarea
                ref={textareaRef}
                rows={1}
                maxLength={2000}
                value={inputValue}
                onChange={e => { setInputValue(e.target.value); resizeTextarea(); }}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Escribe un mensaje… (Enter envía · Shift+Enter nueva línea)"
                className="cbot-input flex-1 rounded-2xl px-4 py-2.5 text-sm resize-none leading-relaxed"
                style={{ maxHeight:'9rem', overflowY:'auto' }}
              />
              <button className="cbot-send" disabled={!inputValue.trim() || isLoading} onClick={handleSend} aria-label="Enviar">
                <Send size={18} />
              </button>
            </div>
          </div>

          {/* Panel dashboard — JSX inline para que los refs de canvas sean estables */}
          <div className={`${activePanel === 'chat' ? 'hidden' : 'flex'} flex-col flex-1 min-h-0`}>
            <div className="cbot-scroll flex-1 overflow-y-auto px-4 py-4"
                 style={{ backgroundColor:'var(--bg-chat)', backgroundImage:'var(--dot-bg)', backgroundSize:'24px 24px' }}>
              {/* Banner */}
              <div className="rounded-2xl px-5 py-4 mb-4 shadow-lg relative overflow-hidden"
                   style={{ background:'linear-gradient(135deg,#065f46,#059669)' }}>
                <div className="absolute inset-0 opacity-10" style={{ background:'radial-gradient(ellipse at 80% 50%,#fff 0%,transparent 60%)' }}/>
                <p className="text-xs font-semibold uppercase tracking-widest opacity-80 mb-1 text-white">Citrolim S.A. de C.V.</p>
                <h2 className="text-lg font-extrabold leading-tight mb-1 text-white">Digitalización, trazabilidad y cumplimiento<br/>para exportación de cítricos</h2>
                <p className="text-xs opacity-75 text-white">FSSC 22000 v6 · FDA Registration · HACCP · Esquema reconocido por GFSI</p>
              </div>
              {/* KPIs */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label:'Exportación estimada 2025',       val:'28,400', unit:'ton',    sub:'▲ 14.5% vs 2024',              note:'Dato simulado para prototipo', pos:true  },
                  { label:'Mercados monitoreados',            val:'12',     unit:'países', sub:'▲ 2 nuevos proyectados en 2025', note:null,                          pos:true  },
                  { label:'Estado documental',                val:'Completo',unit:'',      sub:'FSSC · FDA · HACCP',            note:null,                          pos:false },
                  { label:'Índice de confianza documental',  val:'98.1',   unit:'%',      sub:'Basado en documentación cargada',note:null,                          pos:false },
                ].map(({ label, val, unit, sub, note, pos }) => (
                  <div key={label} className="cbot-kpi rounded-xl px-4 py-3">
                    <p className="text-xs font-medium mb-0.5" style={{ color:'var(--text-time)' }}>{label}</p>
                    <p className="text-xl font-extrabold leading-tight" style={{ color:'var(--accent)' }}>
                      {val}{unit && <span className="text-sm font-normal"> {unit}</span>}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: pos ? 'var(--accent)' : 'var(--text-time)' }}>{sub}</p>
                    {note && <p className="text-[10px] mt-0.5 italic" style={{ color:'var(--text-time)' }}>{note}</p>}
                  </div>
                ))}
              </div>
              {/* Charts fila 1 */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="cbot-chart-card rounded-xl p-4">
                  <p className="text-xs font-bold mb-3" style={{ color:'var(--text-title)' }}>📦 Tendencia estimada de exportación (ton)</p>
                  <div style={{ position:'relative', height:160 }}><canvas ref={canvasTrend}/></div>
                </div>
                <div className="cbot-chart-card rounded-xl p-4">
                  <p className="text-xs font-bold mb-3" style={{ color:'var(--text-title)' }}>🌎 Destinos de exportación</p>
                  <div style={{ position:'relative', height:160 }}><canvas ref={canvasDest}/></div>
                </div>
              </div>
              {/* Chart calidad */}
              <div className="cbot-chart-card rounded-xl p-4 mb-4">
                <p className="text-xs font-bold mb-3" style={{ color:'var(--text-title)' }}>✅ Indicadores de calidad y competitividad</p>
                <div style={{ position:'relative', height:140 }}><canvas ref={canvasQuality}/></div>
              </div>
              {/* Certificaciones */}
              <div className="cbot-chart-card rounded-xl p-4 mb-4">
                <p className="text-xs font-bold mb-3" style={{ color:'var(--text-title)' }}>🏅 Certificaciones internacionales</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ['🏆','FSSC 22000 v6',    'Food Safety System Cert.', '/knowledge/resource/FSSC 22000 Certificate Citrolim.pdf'],
                    ['🇺🇸','FDA Registered',   'US Food & Drug Admin.',    '/knowledge/resource/FDA Registration.pdf'],
                    ['🛡️','HACCP Certified',   'Hazard Analysis CCP',      '/knowledge/resource/6. HACCP Summary Of CCP.pdf'],
                    ['🌐','Esquema GFSI',      'Reconocido vía FSSC 22000','/knowledge/resource/4. GFSI Certificate FSSC 22000.pdf'],
                    ['♻️','Sustainability L2', 'Compromiso ambiental',     '/knowledge/resource/Sustainability (Level 2).pdf'],
                    ['📋','Código de Ética',   'POLDIR-037',               '/knowledge/resource/POLDIR-037 Code of Ethics & Conduct.pdf'],
                  ].map(([ico, name, sub, href]) => (
                    <a
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cbot-cert rounded-lg px-3 py-2 flex items-center gap-2 hover:opacity-80 transition-opacity"
                      style={{ textDecoration:'none' }}
                    >
                      <span className="text-lg">{ico}</span>
                      <div>
                        <p className="text-xs font-bold" style={{ color:'var(--text-title)' }}>{name}</p>
                        <p className="text-[10px]"       style={{ color:'var(--text-time)'  }}>{sub}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
              {/* Por qué Citrolim */}
              <div className="cbot-chart-card rounded-xl p-4 mb-2">
                <p className="text-xs font-bold mb-3" style={{ color:'var(--text-title)' }}>🚀 ¿Por qué Citrolim para el comercio exterior?</p>
                <div className="flex flex-col gap-2">
                  {[
                    ['Trazabilidad 100% digital',        'seguimiento lote a lote desde campo hasta destino.'],
                    ['Control de alérgenos certificado', 'procedimiento PROCCJ-012 alineado a normas internacionales.'],
                    ['Plan de retiro eficiente',          'protocolo PROCCJ-021 reduce riesgo regulatorio en exportación.'],
                    ['Política ambiental activa',         'POLDIR-005 cumple exigencias ESG de compradores europeos.'],
                    ['Soporte 24 horas',                  'atención continua para clientes B2B en todas las zonas horarias.'],
                  ].map(([bold, rest]) => (
                    <div key={bold} className="flex items-start gap-2">
                      <span className="text-sm shrink-0 mt-0.5" style={{ color:'var(--accent)' }}>✦</span>
                      <p className="text-xs leading-relaxed" style={{ color:'var(--text-msg)' }}>
                        <strong style={{ color:'var(--text-title)' }}>{bold}</strong> — {rest}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              {/* Disclaimer */}
              <div className="rounded-xl px-4 py-3 mb-2 text-center"
                   style={{ border:'1px solid var(--border-div)', backgroundColor:'var(--bg-kpi)' }}>
                <p className="text-[10px] italic leading-relaxed" style={{ color:'var(--text-time)' }}>
                  Los indicadores combinan documentación interna y datos simulados para fines de prototipo. Las cifras de exportación y mercados representan escenarios de demostración para validar trazabilidad, cumplimiento documental y análisis B2B.
                </p>
              </div>
            </div>
          </div>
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
    <div className="w-full min-h-screen relative bg-[#fdfbf7]">
      {/* --- Landing Page View --- */}
      <div className="min-h-screen bg-[#fdfbf7] font-sans overflow-x-hidden text-[#1b4332] relative">
        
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
        <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`}>
          <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <img src="/citro.jpeg" alt="Citrolim Logo" className="h-10 w-10 object-cover rounded-full border-2 border-white/60 shadow-sm" />
              <span className="text-2xl font-bold tracking-tighter text-[#1b4332]">CITROLIM</span>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8 font-medium">
              <a href="#origen" className="hover:text-[#40916c] transition-colors">Nuestro Origen</a>
              <a href="#productos" className="hover:text-[#40916c] transition-colors">Productos</a>
              <a href="/certificaciones" className="hover:text-[#40916c] transition-colors">Certificaciones</a>
              <a href="#circulo-verde" className="flex items-center gap-1 text-[#2d6a4f] bg-[#d8f3dc] px-4 py-2 rounded-full hover:bg-[#b7e4c7] transition-colors">
                <ShieldCheck className="h-4 w-4" /> Círculo Verde
              </a>
              <a href="#contacto" className="hover:text-[#40916c] transition-colors">Contacto</a>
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
               <a href="#origen" onClick={() => setMobileMenuOpen(false)}>Nuestro Origen</a>
               <a href="#productos" onClick={() => setMobileMenuOpen(false)}>Productos</a>
               <a href="/certificaciones" onClick={() => setMobileMenuOpen(false)}>Certificaciones</a>
               <a href="#circulo-verde" onClick={() => setMobileMenuOpen(false)} className="text-[#2d6a4f] font-bold">Círculo Verde</a>
               <a href="#contacto" onClick={() => setMobileMenuOpen(false)}>Contacto</a>
               <a href="/dashboard" onClick={() => setMobileMenuOpen(false)}>Dashboard</a>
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
                src="../public/citro.jpeg"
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
           <div className="absolute top-0 left-0 w-full overflow-hidden leading-0 text-[#fdfbf7] rotate-180">
            <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-[60px] md:h-[100px]">
              <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118.08,130.83,119.21,192.39,101.41,236.4,89.05,280.4,72.48,321.39,56.44Z" fill="currentColor"></path>
            </svg>
          </div>

          <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
            <FadeInSection>
              <div className="relative">
                <img 
                  src="../public/trator.jpg" 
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
              
              {/* Portal de productores */}
              <a 
                href="/dashboard"
                className="inline-flex items-center justify-center bg-[#1b4332] text-white px-8 py-4 rounded-full font-bold hover:bg-[#2d6a4f] transition-all shadow-lg cursor-pointer hover:scale-105"
              >
                Portal para Productores
              </a>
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
                { img: "../public/cascara.webp", title: "Cascaras", desc: "Cascara de limón deshidratada." },
                { img: "../public/aceite.webp", title: "Aceites Esenciales", desc: "Extracción pura, ideal para la industria cosmética y de fragancias." },
                { img: "../public/limon.webp", title: "Jugos Concentrados", desc: "Base perfecta para bebidas, procesado bajo estrictos estándares." }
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
                   <img src="/citro.jpeg" alt="Citrolim Logo" className="h-10 w-10 object-cover rounded-full border border-white/50" />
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
                
                {/* Acceso directo al portal */}
                <a 
                  href="/dashboard"
                  className="block w-full text-center bg-[#40916c] hover:bg-[#2d6a4f] text-white font-bold py-3 rounded-xl transition-colors border border-[#52b788] cursor-pointer"
                >
                  Acceso a Productores
                </a>
              </div>
            </div>
            
            <div className="max-w-7xl mx-auto px-6 border-t border-[#2d6a4f] pt-8 text-center text-[#95d5b2] text-sm">
              <p>&copy; 2026 Citrolim S.A. de C.V. - Prototipo para HackaTEC. Todos los derechos reservados.</p>
            </div>
          </footer>

      </div>

      {/* Floating Chatbot Widget */}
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
