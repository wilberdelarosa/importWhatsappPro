import React from 'react';
import { X, Sparkles, Brain, Key, RefreshCw, ArrowLeft, Clock, Zap, MessageCircle, AlignLeft, Search } from 'lucide-react';
import StatBar from '../ui/StatBar';

const AnalysisPanel = ({
    type,
    onClose,
    stats,
    settings,
    groqApiKey,
    setGroqApiKey,
    aiQuery,
    setAiQuery,
    handleAiQuery,
    isAiThinking,
    aiResults,
    jumpToMessage,
    onFilterChange,
    filters,
    onSettingsChange
}) => {
    const headerBg = settings.darkMode ? "bg-[#202c33] border-gray-700" : "bg-[#f0f2f5] border-gray-300";
    const panelBg = settings.darkMode ? "bg-[#111b21] border-gray-700" : "bg-white border-gray-200";
    const inputBg = settings.darkMode ? "bg-[#111b21] border-gray-600" : "bg-gray-50 border-gray-200";

    return (
        <div className={`w-[360px] ${panelBg} border-l flex flex-col animate-in slide-in-from-right duration-200 shadow-xl z-20 absolute right-0 h-full md:static`}>
            <div className={`${headerBg} h-16 flex items-center px-4 gap-3 shrink-0`}>
                <button onClick={onClose}><X size={20} className="opacity-60 hover:opacity-100" /></button>
                <h3 className="font-semibold text-lg">
                    {type === 'ai' && <span className="flex items-center gap-2"><Sparkles className="text-[#00a884]" /> IA & Insights</span>}
                    {type === 'filter' && 'Buscar y Filtrar'}
                    {type === 'settings' && 'Ajustes'}
                </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">

                {/* PANEL: INTELIGENCIA ARTIFICIAL & INSIGHTS */}
                {type === 'ai' && stats && (
                    <div className="space-y-8">
                        {/* Chat Assistant */}
                        <div className={`p-4 rounded-xl border ${settings.darkMode ? 'bg-[#202c33] border-gray-700' : 'bg-white border-gray-200 shadow-sm'}`}>
                            <div className="flex items-center gap-2 mb-3 text-[#00a884] font-bold text-sm uppercase tracking-wide">
                                <Brain size={16} /> Chat Assistant (Groq)
                            </div>

                            {/* API KEY INPUT */}
                            <div className="mb-4">
                                <label className="text-[10px] font-bold opacity-60 uppercase mb-1 flex items-center gap-1"><Key size={10} /> Groq API Key</label>
                                <input
                                    type="password"
                                    value={groqApiKey}
                                    onChange={(e) => setGroqApiKey(e.target.value)}
                                    placeholder="gsk_..."
                                    className={`w-full p-2 rounded text-xs outline-none border ${inputBg}`}
                                />
                                <p className="text-[9px] opacity-50 mt-1">Tu clave se usa localmente y no se guarda.</p>
                            </div>

                            <div className="relative mb-3">
                                <input
                                    value={aiQuery}
                                    onChange={(e) => setAiQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAiQuery()}
                                    placeholder="Pregunta algo sobre el chat..."
                                    className={`w-full p-3 pr-10 rounded-lg text-sm outline-none border transition-colors ${settings.darkMode ? 'bg-[#111b21] border-gray-600 focus:border-[#00a884]' : 'bg-gray-50 border-gray-200 focus:border-[#00a884]'}`}
                                />
                                <button onClick={handleAiQuery} disabled={isAiThinking} className="absolute right-2 top-2.5 text-[#00a884] hover:bg-gray-200 dark:hover:bg-gray-700 p-1 rounded transition">
                                    {isAiThinking ? <RefreshCw className="animate-spin" size={16} /> : <ArrowLeft className="rotate-180" size={16} />}
                                </button>
                            </div>

                            {aiResults && (
                                <div className="animate-in fade-in slide-in-from-bottom-2">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-[9px] uppercase font-bold opacity-50">Fuente: {aiResults.source}</span>
                                    </div>
                                    <div className="text-sm opacity-90 mb-3 bg-[#00a884]/10 p-3 rounded-lg border border-[#00a884]/20">
                                        <Sparkles size={14} className="inline mr-1 text-[#00a884]" /> {aiResults.answer}
                                    </div>
                                    {aiResults.citations.length > 0 && (
                                        <div className="space-y-2">
                                            <div className="text-[10px] uppercase font-bold opacity-50">Evidencia encontrada:</div>
                                            {aiResults.citations.map((cite, i) => (
                                                <div key={i} onClick={() => jumpToMessage(cite.id)}
                                                    className={`p-2 rounded text-xs cursor-pointer border-l-2 border-[#00a884] hover:opacity-80 transition ${settings.darkMode ? 'bg-[#111b21]' : 'bg-gray-50'}`}>
                                                    <div className="flex justify-between font-bold opacity-70 mb-1">
                                                        <span>{cite.sender}</span>
                                                        <span>{cite.dateStr}</span>
                                                    </div>
                                                    <div className="truncate italic">"{cite.content}"</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Big Data: Activity Heatmap */}
                        <div>
                            <h4 className="text-xs font-bold opacity-60 mb-3 uppercase flex items-center gap-2"><Clock size={14} /> Actividad por Hora (Heatmap)</h4>
                            <div className="flex items-end gap-[2px] h-24 w-full">
                                {stats.hourlyActivity.map((c, h) => (
                                    <div key={h} className="flex-1 flex flex-col justify-end group relative">
                                        <div className="w-full rounded-t-sm bg-[#00a884]" style={{ height: `${Math.max((c / Math.max(...stats.hourlyActivity)) * 100, 5)}%`, opacity: 0.4 + ((c / Math.max(...stats.hourlyActivity)) / 2) }}></div>
                                        {h % 6 === 0 && <span className="text-[8px] opacity-40 absolute -bottom-4 text-center w-full">{h}h</span>}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Big Data: Response Time */}
                        <div>
                            <h4 className="text-xs font-bold opacity-60 mb-3 uppercase flex items-center gap-2"><Zap size={14} /> Tiempos de Respuesta</h4>
                            {Object.entries(stats.responseTimes).sort((a, b) => a[1] - b[1]).map(([u, t]) => (
                                <StatBar key={u} label={u} value={t} max={Math.max(...Object.values(stats.responseTimes))} suffix=" min" color="bg-blue-500" />
                            ))}
                        </div>

                        {/* Big Data: Word Cloud */}
                        <div>
                            <h4 className="text-xs font-bold opacity-60 mb-3 uppercase flex items-center gap-2"><MessageCircle size={14} /> Nube de Palabras</h4>
                            <div className="flex flex-wrap gap-2">
                                {stats.wordCloud.map((item, i) => (
                                    <span key={i} className={`px-2 py-1 rounded text-xs font-medium cursor-default transition hover:scale-105 ${settings.darkMode ? 'bg-[#2a3942]' : 'bg-gray-200'}`}
                                        style={{ fontSize: `${Math.min(12 + (item.value / 5), 20)}px`, opacity: 0.6 + (i / 20) }}>
                                        {item.text}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Big Data: Avg Message Length */}
                        <div>
                            <h4 className="text-xs font-bold opacity-60 mb-3 uppercase flex items-center gap-2"><AlignLeft size={14} /> Longitud Mensaje (Caracteres)</h4>
                            {Object.entries(stats.avgLength).sort((a, b) => b[1] - a[1]).map(([u, len]) => (
                                <StatBar key={u} label={u} value={len} max={Math.max(...Object.values(stats.avgLength))} suffix=" chars" color="bg-purple-500" />
                            ))}
                        </div>
                    </div>
                )}

                {/* PANEL: FILTROS */}
                {type === 'filter' && (
                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-bold opacity-60 mb-2 block uppercase">Búsqueda</label>
                            <div className={`${inputBg} p-2 rounded-lg flex items-center gap-2`}>
                                <Search size={18} opacity={0.5} />
                                <input value={filters.search} onChange={(e) => onFilterChange('search', e.target.value)} className="bg-transparent w-full outline-none text-sm" />
                            </div>
                        </div>
                        <button onClick={() => onFilterChange('reset')} className="w-full py-2 text-center text-red-500 text-sm hover:bg-red-50 rounded transition font-medium">Limpiar filtros</button>
                    </div>
                )}

                {/* PANEL: AJUSTES */}
                {type === 'settings' && (
                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-bold opacity-60 mb-3 block uppercase">Tema</label>
                            <div className="flex gap-2">
                                <button onClick={() => onSettingsChange('darkMode', false)} className={`flex-1 p-2 border rounded ${!settings.darkMode && 'border-[#00a884] text-[#00a884]'}`}>Claro</button>
                                <button onClick={() => onSettingsChange('darkMode', true)} className={`flex-1 p-2 border rounded ${settings.darkMode && 'border-[#00a884] text-[#00a884]'}`}>Oscuro</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnalysisPanel;
