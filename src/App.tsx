import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Clipboard, 
  Check, 
  Send, 
  MessageSquare, 
  FileText, 
  Mail, 
  Table, 
  FileCheck,
  RefreshCcw,
  Sparkles,
  ChevronDown,
  Mic,
  MicOff,
  StopCircle,
  Download,
  Key,
  Eye,
  EyeOff
} from "lucide-react";
import { useEffect } from "react";
import { TransformationResponse } from "./types";

const CONTEXTS = [
  { id: "General", label: "General", icon: <MessageSquare size={16} /> },
  { id: "Email", label: "Correo Electrónico", icon: <Mail size={16} /> },
  { id: "Excel", label: "Excel / Datos", icon: <Table size={16} /> },
  { id: "Word", label: "Word / Documento", icon: <FileText size={16} /> },
  { id: "Factura", label: "Factura / Comercial", icon: <FileCheck size={16} /> },
  { id: "CRM", label: "CRM / Notas", icon: <Check size={16} /> },
];

const IMPROVEMENTS = [
  { id: "Profesional", label: "Profesional" },
  { id: "Conciso", label: "Conciso" },
  { id: "Estructurado", label: "Estructurado" },
  { id: "Cordial", label: "Cordial" },
  { id: "Directo", label: "Directo" },
];

export default function App() {
  const [texto, setTexto] = useState("");
  const [contexto, setContexto] = useState("General");
  const [mejora, setMejora] = useState("Profesional");
  const [resultado, setResultado] = useState<TransformationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const recognitionRef = useRef<any>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Estados de API Key para modo 100% online (Vercel)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("gemini_api_key") || "");
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);
  const [showKeyText, setShowKeyText] = useState(false);

  const saveApiKey = () => {
    localStorage.setItem("gemini_api_key", tempKey.trim());
    setApiKey(tempKey.trim());
    setShowKeyPanel(false);
  };

  const removeApiKey = () => {
    localStorage.removeItem("gemini_api_key");
    setTempKey("");
    setApiKey("");
    setShowKeyPanel(false);
  };

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    // Show the install prompt
    deferredPrompt.prompt();
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Tu navegador no soporta el dictado por voz.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "es-ES";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);
    recognition.onerror = (event: any) => {
      console.error("Speech error", event.error);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      let currentText = "";
      for (let i = 0; i < event.results.length; i++) {
        currentText += event.results[i][0].transcript;
      }
      setTexto(currentText);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const handleTransform = async () => {
    if (!texto.trim()) return;
    setIsLoading(true);
    try {
      if (apiKey.trim()) {
        const prompt = `
Eres un asistente experto en productividad, redacción profesional y adaptación de texto para aplicaciones de oficina.

El usuario está usando una herramienta flotante de dictado por voz para escribir en aplicaciones como Excel, Word, facturas, correos, formularios, CRM o ERP.

Tu tarea es analizar el texto dictado y transformarlo en una versión más útil, clara y productiva.

Reglas:
- No inventes información.
- Conserva la intención original.
- Corrige errores de dictado.
- Mejora ortografía, gramática y puntuación.
- Adapta el texto al contexto indicado.
- Si el contexto es factura, hazlo claro, concreto y comercial.
- Si el contexto es Excel, ordénalo de forma estructurada (puedes usar listas o separadores).
- Si el contexto es Word, mejora redacción y coherencia.
- Si el contexto es correo, hazlo profesional y natural.

Contexto de uso: ${contexto || 'General'}
Tipo de mejora: ${mejora || 'Profesional'}

Texto original:
"${texto}"

Respuesta esperada en formato JSON:
{
  "texto_mejorado": "El texto transformado aquí",
  "explicacion": "Breve explicación de los cambios realizados"
}
`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
            }
          })
        });

        if (!response.ok) {
          throw new Error("Error en la respuesta de la API de Gemini. Revisa que tu clave sea correcta.");
        }

        const data = await response.json();
        const textResponse = data.candidates[0].content.parts[0].text;
        
        // Sometimes the model wraps JSON inside markdown codeblocks
        let cleanText = textResponse.trim();
        if (cleanText.startsWith("```json")) {
          cleanText = cleanText.substring(7, cleanText.length - 3).trim();
        } else if (cleanText.startsWith("```")) {
          cleanText = cleanText.substring(3, cleanText.length - 3).trim();
        }
        
        const result = JSON.parse(cleanText || "{}");
        setResultado(result);
      } else {
        const response = await fetch("/api/transform", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contexto, mejora, texto }),
        });
        if (!response.ok) {
          throw new Error("Error del servidor local. Verifica que tu servidor local esté corriendo.");
        }
        const data = await response.json();
        setResultado(data);
      }
      
      // Scroll to result on desktop
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Ocurrió un error al procesar el texto.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (resultado?.texto_mejorado) {
      navigator.clipboard.writeText(resultado.texto_mejorado);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-orange-100 selection:text-orange-900">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
              <Sparkles size={18} />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">ProductiVoz</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowKeyPanel(!showKeyPanel)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border shadow-sm cursor-pointer ${
                apiKey 
                  ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100" 
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              <Key size={14} className={apiKey ? "text-green-600 animate-pulse" : "text-gray-400"} />
              {apiKey ? "Clave API Guardada" : "Configurar API Key"}
            </button>
            {deferredPrompt && (
              <button
                onClick={handleInstallClick}
                className="flex items-center gap-2 bg-gray-900 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-800 transition-colors shadow-sm cursor-pointer"
              >
                <Download size={14} />
                Instalar App
              </button>
            )}
            <div className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded">
              ASISTENTE DE PRODUCTIVIDAD
            </div>
          </div>
        </div>
      </header>

      {/* API Key Panel */}
      <AnimatePresence>
        {showKeyPanel && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-gray-200 bg-white shadow-inner"
          >
            <div className="max-w-5xl mx-auto px-4 py-6">
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-150 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 max-w-md">
                  <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Key size={16} className="text-orange-500" />
                    Configuración de API Key para Gemini
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Si deseas usar la aplicación 100% online en Vercel Drop, ingresa tu clave API. Se guardará de manera local y segura en tu navegador. Si no la ingresas, el sistema usará el servidor local.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 flex-grow max-w-lg items-stretch">
                  <div className="relative flex-grow">
                    <input
                      type={showKeyText ? "text" : "password"}
                      value={tempKey}
                      onChange={(e) => setTempKey(e.target.value)}
                      placeholder="AIzaSy..."
                      className="w-full pl-3 pr-10 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKeyText(!showKeyText)}
                      className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-650 cursor-pointer"
                    >
                      {showKeyText ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={saveApiKey}
                      className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      Guardar
                    </button>
                    {apiKey && (
                      <button
                        onClick={removeApiKey}
                        className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-3 py-2 rounded-lg transition-colors flex items-center justify-center border border-red-100 cursor-pointer"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Input Section */}
          <section className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 block">
                  1. Contexto de uso
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CONTEXTS.map((ctx) => (
                    <button
                      key={ctx.id}
                      onClick={() => setContexto(ctx.id)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm transition-all duration-200 ${
                        contexto === ctx.id
                          ? "bg-orange-50 border-orange-200 text-orange-700 font-medium shadow-sm"
                          : "bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {ctx.icon}
                      {ctx.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 block">
                  2. Tipo de mejora
                </label>
                <div className="flex flex-wrap gap-2">
                  {IMPROVEMENTS.map((imp) => (
                    <button
                      key={imp.id}
                      onClick={() => setMejora(imp.id)}
                      className={`px-4 py-2 rounded-full border text-sm transition-all duration-200 ${
                        mejora === imp.id
                          ? "bg-gray-900 border-gray-900 text-white font-medium"
                          : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {imp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                    3. Texto dictado
                  </label>
                  <button
                    onClick={isListening ? stopListening : startListening}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      isListening 
                        ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/20" 
                        : "bg-white text-orange-600 border border-orange-200 hover:bg-orange-50 shadow-sm"
                    }`}
                  >
                    {isListening ? <StopCircle size={14} /> : <Mic size={14} />}
                    {isListening ? "Detener Grabación" : "Dictar con Voz"}
                  </button>
                </div>
                <textarea
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="Ej: 'hola pepe mandame la factura de ayer de los tornillos que no la encuentro gracias'"
                  className="w-full h-40 p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all resize-none bg-gray-50/50 text-gray-800 placeholder:text-gray-400"
                />
              </div>

              <button
                onClick={handleTransform}
                disabled={isLoading || !texto.trim()}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-xl shadow-orange-500/20 active:scale-[0.98]"
              >
                {isLoading ? (
                  <RefreshCcw className="animate-spin" size={20} />
                ) : (
                  <Send size={20} />
                )}
                Transformar Texto
              </button>
            </div>
          </section>

          {/* Result Section */}
          <section ref={resultRef} className="lg:col-span-5 relative">
            <AnimatePresence mode="wait">
              {!resultado && !isLoading ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white/50 border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]"
                >
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-4">
                    <Sparkles size={32} />
                  </div>
                  <h3 className="text-gray-900 font-medium mb-1">Esperando texto...</h3>
                  <p className="text-gray-500 text-sm max-w-[240px]">
                    Selecciona el contexto y pulsa transformar para ver la magia.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-orange-50 border-b border-orange-100 px-6 py-4 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-orange-700">
                        <Sparkles size={16} />
                        <span className="text-sm font-semibold uppercase tracking-wider">Texto Mejorado</span>
                      </div>
                      <button
                        onClick={copyToClipboard}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          copied 
                            ? "bg-green-500 text-white" 
                            : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 shadow-sm"
                        }`}
                      >
                        {copied ? <Check size={14} /> : <Clipboard size={14} />}
                        {copied ? "Copiado!" : "Copiar"}
                      </button>
                    </div>
                    <div className="p-6">
                      <p className="text-gray-800 leading-relaxed text-lg whitespace-pre-wrap">
                        {isLoading ? (
                          <span className="flex flex-col gap-2">
                            <span className="h-4 bg-gray-100 rounded w-full animate-pulse" />
                            <span className="h-4 bg-gray-100 rounded w-11/12 animate-pulse" />
                            <span className="h-4 bg-gray-100 rounded w-4/5 animate-pulse" />
                          </span>
                        ) : (
                          resultado?.texto_mejorado
                        )}
                      </p>
                    </div>
                  </div>

                  {resultado?.explicacion && !isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="bg-gray-50 border border-gray-200 rounded-2xl p-6"
                    >
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <MessageSquare size={14} />
                        Cambios realizados
                      </h4>
                      <p className="text-sm text-gray-600 italic leading-relaxed">
                        &quot;{resultado.explicacion}&quot;
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-8 border-t border-gray-200 mt-12 flex flex-col md:row items-center justify-between gap-4 text-gray-500 text-xs">
        <p>© 2026 ProductiVoz IA - Herramienta de productividad profesional</p>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-orange-500 transition-colors">Ayuda</a>
          <a href="#" className="hover:text-orange-500 transition-colors">Política de privacidad</a>
          <a href="#" className="hover:text-orange-500 transition-colors">Términos</a>
        </div>
      </footer>
    </div>
  );
}
