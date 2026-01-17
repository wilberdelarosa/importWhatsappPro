import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowLeft, RefreshCw, Brain, Search, Settings, Smile, Plus, Mic, Filter, X, Users, Sparkles, Download, BarChart2
} from 'lucide-react';
import ChatList from './components/chat/ChatList';
import MessageBubble from './components/chat/MessageBubble';
import AnalysisPanel from './components/analysis/AnalysisPanel';
import { parseZipContext } from './utils/zipParser';
import { analyzeChatData } from './utils/analysis';

export default function App() {
  // Data
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [pendingChat, setPendingChat] = useState(null);
  const [mergingData, setMergingData] = useState(null);
  const [participantMapping, setParticipantMapping] = useState({});
  const [viewingImage, setViewingImage] = useState(null);

  // AI & Big Data
  const [bigDataStats, setBigDataStats] = useState(null);
  const [aiQuery, setAiQuery] = useState("");
  const [aiResults, setAiResults] = useState(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [groqApiKey, setGroqApiKey] = useState("");

  const chatContainerRef = useRef(null);

  // UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rightPanel, setRightPanel] = useState('none');

  // Settings & Filters
  const [settings, setSettings] = useState({ darkMode: false, fontSize: 'normal', wallpaperColor: '#efeae2' });
  const [filters, setFilters] = useState({ search: '', dateStart: '', dateEnd: '', sender: 'all', mediaType: 'all' });

  // Cleanup blobs
  useEffect(() => { return () => { }; }, []);

  const selectedChat = chats.find(c => c.id === selectedChatId);

  // --- LÓGICA AI ---
  const handleAiQuery = async () => {
    if (!aiQuery.trim() || !selectedChat) return;
    setIsAiThinking(true);
    setAiResults(null);

    const queryTerms = aiQuery.toLowerCase().split(' ').filter(w => w.length > 3);
    const matches = [];

    selectedChat.messages.forEach(msg => {
      if (!msg.content) return;
      const contentLower = msg.content.toLowerCase();
      let score = 0;
      queryTerms.forEach(term => {
        if (contentLower.includes(term)) score += 1;
      });
      if (score > 0) matches.push({ msg, score });
    });

    matches.sort((a, b) => b.score - a.score);
    const topContext = matches.slice(0, 30).map(m => `[${m.msg.dateStr} ${m.msg.time}] ${m.msg.sender}: ${m.msg.content}`).join("\n");
    const topCitations = matches.slice(0, 5).map(m => m.msg);

    if (groqApiKey) {
      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${groqApiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            messages: [
              { role: "system", content: "Eres un asistente útil que analiza historiales de chat de WhatsApp... (Respuesta en Español)" },
              { role: "user", content: `Contexto:\n${topContext}\n\nPregunta: ${aiQuery}` }
            ],
            model: "llama3-70b-8192",
            temperature: 0.5,
            max_tokens: 300
          })
        });
        if (!response.ok) throw new Error("Error en API Groq");
        const data = await response.json();
        setAiResults({ answer: data.choices[0]?.message?.content || "Sin respuesta.", citations: topCitations, source: "Groq Llama 3" });
      } catch (err) {
        setAiResults({ answer: "Error: " + err.message, citations: topCitations, source: "Error" });
      }
    } else {
      setTimeout(() => {
        setAiResults({
          answer: match.length ? `Encontradas ${matches.length} coincidencias locales.` : "No se encontró nada relevante.",
          citations: topCitations,
          source: "Local Match"
        });
      }, 800);
    }
    setIsAiThinking(false);
  };

  const jumpToMessage = (msgId) => {
    const el = document.getElementById(msgId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleInitialUpload = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setLoading(true);
    try {
      const d = await parseZipContext(f);
      setPendingChat({ id: Date.now().toString(), ...d, owner: null });
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const finalizeInitialImport = (owner) => {
    if (!pendingChat) return;
    const chat = { ...pendingChat, owner, preview: pendingChat.messages.slice(-1)[0]?.content || "Media", lastTime: pendingChat.messages.slice(-1)[0]?.time };
    setChats([chat, ...chats]); setSelectedChatId(chat.id); setPendingChat(null);
  };

  const getChatTitle = () => {
    if (!selectedChat) return "";
    if (selectedChat.participants.length === 2 && selectedChat.owner) {
      const other = selectedChat.participants.find(p => p !== selectedChat.owner);
      return other || selectedChat.name;
    }
    return selectedChat.name;
  };

  useEffect(() => {
    if (selectedChat) {
      setBigDataStats(analyzeChatData(selectedChat.messages, selectedChat.participants));
    }
  }, [selectedChat]);

  const filteredMessages = useMemo(() => {
    if (!selectedChat) return [];
    return selectedChat.messages.filter(msg => {
      if (msg.isSystem) return false;
      if (filters.search && !msg.content.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.sender !== 'all' && msg.sender !== filters.sender) return false;
      return true;
    });
  }, [selectedChat, filters]);

  // Styles
  const fontSizeClass = { 'small': 'text-[13px]', 'normal': 'text-[15px]', 'large': 'text-[16px]' }[settings.fontSize];
  const themeClasses = settings.darkMode ? "bg-[#0b141a] text-gray-100" : "bg-[#d1d7db] text-gray-900";
  const chatBgColor = settings.darkMode ? "#0b141a" : settings.wallpaperColor;

  // Glass Headers
  const headerBg = settings.darkMode
    ? "bg-[#202c33]/80 backdrop-blur-xl border-[#2a3942]"
    : "bg-[#f0f2f5]/80 backdrop-blur-xl border-white/50";

  return (
    <div className={`flex h-screen overflow-hidden font-sans transition-colors duration-300 ${themeClasses}`}>

      {/* Lightbox */}
      {viewingImage && (
        <div className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <button onClick={() => setViewingImage(null)} className="absolute top-4 right-4 text-white hover:opacity-70"><X size={32} /></button>
          <div className="relative max-w-5xl">
            <img src={viewingImage.url} alt="" className="max-h-[85vh] rounded shadow-2xl" />
            <div className="flex justify-center mt-4 gap-4">
              <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full text-sm backdrop-blur-sm transition"
                onClick={() => alert("Simulación: Para visión computacional real se requeriría un modelo multimodal.")}>
                <Sparkles size={16} /> Analizar con IA
              </button>
              <a href={viewingImage.url} download={viewingImage.name} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full text-sm backdrop-blur-sm transition">
                <Download size={16} /> Descargar
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Identificacion Modal */}
      {pendingChat && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className={`${settings.darkMode ? 'bg-[#202c33] text-white' : 'bg-white text-gray-900'} rounded-2xl w-full max-w-md shadow-2xl overflow-hidden`}>
            <div className="bg-[#00a884] p-6 text-white text-center"><Users size={40} className="mx-auto mb-3" /><h2 className="text-xl font-bold">Identificar Usuario</h2></div>
            <div className="p-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {pendingChat.participants.map(p => (<button key={p} onClick={() => finalizeInitialImport(p)} className={`w-full text-left p-3 rounded-lg mb-2 flex justify-between items-center ${settings.darkMode ? 'hover:bg-[#2a3942]' : 'hover:bg-gray-100'}`}><span className="font-semibold">{p}</span><ArrowLeft size={16} className="rotate-180 opacity-50" /></button>))}
              <button onClick={() => finalizeInitialImport(null)} className="w-full text-center p-2 text-sm text-[#00a884] hover:underline mt-2">Ver como espectador</button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <ChatList
        chats={chats}
        settings={settings}
        selectedChatId={selectedChatId}
        onSelectChat={(id) => { setSelectedChatId(id); setRightPanel('none'); }}
        onUpload={handleInitialUpload}
        onUpdateSearch={() => { }}
        onOpenSettings={() => setRightPanel('settings')}
      />

      {/* Main Area */}
      {selectedChat ? (
        <div className="flex flex-1 relative h-full">
          <div className="flex flex-col flex-1 h-full min-w-0">
            {/* Header */}
            <div className={`${headerBg} px-6 py-3 flex justify-between items-center h-16 border-b shrink-0 z-10 shadow-sm transition-colors duration-300`}>
              <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setRightPanel(rightPanel === 'ai' ? 'none' : 'ai')}>
                <button onClick={(e) => { e.stopPropagation(); setSelectedChatId(null); }} className="md:hidden p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><ArrowLeft size={24} /></button>
                <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-transparent group-hover:ring-[#00a884] transition shadow-sm">
                  <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(getChatTitle())}&background=random`} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col justify-center">
                  <h2 className="font-semibold text-[16px] leading-tight">{getChatTitle()}</h2>
                  <span className="text-[12px] opacity-60 truncate max-w-[200px]">{selectedChat.participants.join(', ')}</span>
                </div>
              </div>
              <div className="flex gap-4 opacity-70 items-center">
                <div className="w-[1px] h-6 bg-gray-400/30 mx-1"></div>
                <button className={`p-2 rounded-full transition hover:bg-black/5 dark:hover:bg-white/10 ${rightPanel === 'ai' ? 'text-[#00a884] bg-green-500/10' : ''}`} onClick={() => setRightPanel(rightPanel === 'ai' ? 'none' : 'ai')}>
                  <Brain size={20} />
                </button>
                <button className={`p-2 rounded-full transition hover:bg-black/5 dark:hover:bg-white/10 ${rightPanel === 'filter' ? 'text-[#00a884] bg-green-500/10' : ''}`} onClick={() => setRightPanel(rightPanel === 'filter' ? 'none' : 'filter')}>
                  <Search size={20} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={chatContainerRef} className={`flex-1 overflow-y-auto p-4 md:px-16 lg:px-32 relative custom-scrollbar ${fontSizeClass}`}
              style={{ backgroundColor: chatBgColor, backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundBlendMode: settings.darkMode ? 'overlay' : 'normal' }}>

              {filteredMessages.length === 0 && (
                <div className="flex justify-center mt-10 animate-in">
                  <div className="bg-[#fff9c4]/90 backdrop-blur-sm text-[#85741f] px-6 py-3 rounded-full text-sm shadow-sm flex items-center gap-3 border border-[#fff9c4]">
                    <Filter size={18} />
                    <span>Sin resultados para tu búsqueda.</span>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1 max-w-3xl mx-auto pb-6">
                {(() => {
                  let lastDate = null;
                  return filteredMessages.map((msg, idx) => {
                    const isMe = selectedChat.owner === msg.sender;
                    const prevMsg = filteredMessages[idx - 1];
                    const showDateDivider = !lastDate || msg.dateStr !== lastDate;
                    lastDate = msg.dateStr;

                    return (
                      <React.Fragment key={idx}>
                        {showDateDivider && (
                          <div className="flex justify-center my-6 sticky top-4 z-10 pointer-events-none">
                            <span className={`text-[12px] px-4 py-1.5 rounded-full shadow-sm font-semibold tracking-wide backdrop-blur-md transition-all ${settings.darkMode ? 'bg-[#182229]/60 text-gray-300 ring-1 ring-white/5' : 'bg-[#fff]/80 text-gray-600 ring-1 ring-black/5'}`}>
                              {msg.dateStr}
                            </span>
                          </div>
                        )}
                        <MessageBubble
                          msg={msg} isMe={isMe} prevMsg={prevMsg}
                          settings={settings} filters={filters}
                          onImageClick={setViewingImage}
                          onSenderClick={(s) => setFilters(p => ({ ...p, sender: s }))}
                        />
                      </React.Fragment>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Footer Input Placeholder */}
            <div className={`${headerBg} px-4 py-3 flex items-center gap-4 shrink-0`}>
              <Smile size={26} className="text-gray-500 cursor-pointer" />
              <Plus size={26} className="text-gray-500 cursor-pointer" />
              <div className={`flex-1 ${settings.darkMode ? 'bg-[#2a3942]' : 'bg-white'} rounded-lg px-4 py-2.5 flex items-center`}>
                <span className="opacity-40 text-sm select-none">Solo lectura...</span>
              </div>
              <Mic size={26} className="text-gray-500 cursor-pointer" />
            </div>
          </div>

          {/* Right Panel */}
          {rightPanel !== 'none' && (
            <AnalysisPanel
              type={rightPanel}
              onClose={() => setRightPanel('none')}
              stats={bigDataStats}
              settings={settings}
              groqApiKey={groqApiKey}
              setGroqApiKey={setGroqApiKey}
              aiQuery={aiQuery}
              setAiQuery={setAiQuery}
              handleAiQuery={handleAiQuery}
              isAiThinking={isAiThinking}
              aiResults={aiResults}
              jumpToMessage={jumpToMessage}
              filters={filters}
              onFilterChange={(k, v) => k === 'reset' ? setFilters({ search: '', dateStart: '', dateEnd: '', sender: 'all', mediaType: 'all' }) : setFilters(prev => ({ ...prev, [k]: v }))}
              onSettingsChange={(k, v) => setSettings(prev => ({ ...prev, [k]: v }))}
            />
          )}
        </div>
      ) : (
        <div className={`hidden md:flex flex-1 flex-col items-center justify-center relative overflow-hidden transition-colors duration-500 ${settings.darkMode ? 'bg-[#222e35]' : 'bg-[#f0f2f5]'}`}>
          {/* Background Decorations */}
          <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")' }}></div>
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-[#00a884] to-transparent opacity-50"></div>

          <div className="z-10 text-center p-10 animate-in">
            <div className="relative inline-block mb-8">
              <div className="absolute inset-0 bg-[#00a884] blur-3xl opacity-20 rounded-full"></div>
              <div className={`relative w-40 h-40 rounded-3xl rotate-3 flex items-center justify-center shadow-2xl transition-transform hover:rotate-6 duration-500 ${settings.darkMode ? 'bg-[#111b21]' : 'bg-white'}`}>
                <BarChart2 size={80} className="text-[#00a884]" />
              </div>
            </div>

            <h1 className={`text-4xl lg:text-5xl font-extralight mb-6 tracking-tight ${settings.darkMode ? 'text-gray-200' : 'text-[#41525d]'}`}>
              WhatsApp Analyzer <span className="font-bold text-[#00a884]">Pro AI</span>
            </h1>

            <div className="flex flex-col gap-3 items-center opacity-60 max-w-md mx-auto">
              <p className="text-sm uppercase tracking-widest font-semibold">Versión Big Data</p>
              <div className="h-1 w-20 bg-gradient-to-r from-transparent via-[#00a884] to-transparent rounded-full"></div>
              <p className="text-[13px] leading-relaxed mt-2">
                Visualiza, analiza y descubre patrones ocultos en tus conversaciones.<br />
                Arrastra un archivo ZIP para comenzar el análisis.
              </p>
            </div>
          </div>

          <div className="absolute bottom-8 text-[11px] opacity-30 flex gap-4">
            <span>Privacidad garantizada</span>
            <span>•</span>
            <span>Procesamiento local</span>
            <span>•</span>
            <span>Sin límites</span>
          </div>
        </div>
      )}
    </div>
  );
}
