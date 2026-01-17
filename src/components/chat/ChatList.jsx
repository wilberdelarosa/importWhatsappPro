import React from 'react';
import { User, Settings, Search, Upload, MessageSquare } from 'lucide-react';

const ChatList = ({ chats, selectedChatId, onSelectChat, onUpload, onUpdateSearch, settings, onOpenSettings }) => {
    // Premium Design Tokens
    const isDark = settings.darkMode;

    // Dynamic Classes
    const containerClasses = isDark
        ? "bg-[#111b21] border-r border-[#2a3942]"
        : "bg-white border-r border-gray-200";

    const headerClasses = isDark
        ? "bg-[#202c33]/90 backdrop-blur-md sticky top-0 z-10"
        : "bg-[#f0f2f5]/90 backdrop-blur-md sticky top-0 z-10";

    const searchContainerClasses = isDark
        ? "bg-[#111b21]"
        : "bg-[#ffffff]";

    const searchInputClasses = isDark
        ? "bg-[#202c33] text-gray-200 placeholder-gray-500 focus:ring-1 focus:ring-[#00a884]"
        : "bg-[#f0f2f5] text-gray-800 placeholder-gray-500 focus:ring-1 focus:ring-[#00a884]";

    const activeItemClass = isDark
        ? "bg-[#2a3942] border-l-4 border-[#00a884]"
        : "bg-[#f0f2f5] border-l-4 border-[#00a884]";

    const inactiveItemClass = isDark
        ? "hover:bg-[#202c33] border-l-4 border-transparent"
        : "hover:bg-[#f5f6f6] border-l-4 border-transparent";

    return (
        <div className={`${selectedChatId ? 'hidden md:flex' : 'flex'} w-full md:w-[400px] flex-col h-full ${containerClasses} transition-colors duration-300`}>

            {/* Header */}
            <div className={`${headerClasses} h-16 px-4 flex justify-between items-center shadow-sm shrink-0`}>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#00a884] to-[#00cf95] p-[2px]">
                        <div className={`w-full h-full rounded-full flex items-center justify-center ${isDark ? 'bg-[#111b21]' : 'bg-white'}`}>
                            <User size={20} className="text-[#00a884]" />
                        </div>
                    </div>
                    <h2 className={`font-bold text-lg ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>Chats</h2>
                </div>
                <div className="flex gap-3">
                    <button className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition">
                        <MessageSquare size={20} className="opacity-60" />
                    </button>
                    <button onClick={onOpenSettings} className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition">
                        <Settings size={20} className="opacity-60" />
                    </button>
                </div>
            </div>

            {/* Search & Filter */}
            <div className={`p-3 shrink-0 ${searchContainerClasses} border-b ${isDark ? 'border-[#2a3942]' : 'border-gray-100'}`}>
                <div className={`${searchInputClasses} rounded-full px-4 py-2 flex items-center gap-3 transition-all duration-300`}>
                    <Search size={18} className="opacity-50" />
                    <input
                        type="text"
                        placeholder="Buscar o empezar un nuevo chat"
                        className="bg-transparent w-full outline-none text-sm font-medium"
                        onChange={(e) => onUpdateSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {chats.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center opacity-60 animate-in">
                        <div className="w-20 h-20 bg-[#00a884]/10 rounded-full flex items-center justify-center mb-6">
                            <Upload size={32} className="text-[#00a884]" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Comienza ahora</h3>
                        <p className="text-sm max-w-[200px] leading-relaxed">Arrastra tu archivo .zip de WhatsApp aquí para visualizarlo.</p>

                        <label className="mt-8 relative group cursor-pointer">
                            <div className="absolute -inset-1 bg-gradient-to-r from-[#00a884] to-[#00cf95] rounded-full blur opacity-25 group-hover:opacity-75 transition duration-500"></div>
                            <div className="relative px-6 py-2.5 bg-[#00a884] text-white rounded-full text-sm font-bold shadow-lg flex items-center gap-2 hover:scale-105 transition-transform active:scale-95">
                                <Upload size={16} /> Subir Archivo
                            </div>
                            <input type="file" accept=".zip" onChange={onUpload} className="hidden" />
                        </label>
                    </div>
                ) : (
                    <div className="flex flex-col py-2">
                        {chats.map(chat => (
                            <div
                                key={chat.id}
                                onClick={() => onSelectChat(chat.id)}
                                className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all duration-200 relative group ${selectedChatId === chat.id ? activeItemClass : inactiveItemClass}`}
                            >
                                <div className="relative">
                                    <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-transparent group-hover:ring-[#00a884]/30 transition">
                                        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(chat.name)}&background=random&color=fff`} className="w-full h-full object-cover" alt="" />
                                    </div>
                                    {/* Online indicator simulation */}
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-[#111b21] rounded-full"></div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center mb-1">
                                        <h3 className={`font-semibold text-[15px] truncate ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{chat.name}</h3>
                                        <span className={`text-[12px] font-medium ${selectedChatId === chat.id ? 'text-[#00a884]' : 'opacity-50'}`}>{chat.lastTime}</span>
                                    </div>
                                    <p className={`text-[13px] truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{chat.preview}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatList;
