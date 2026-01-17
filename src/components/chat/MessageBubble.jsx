import React from 'react';
import { Check, Maximize2, FileText, Play } from 'lucide-react';
import HighlightText from '../ui/HighlightText';
import { getSenderColor } from '../../utils/colors';

const MessageBubble = ({ msg, isMe, prevMsg, settings, filters, onImageClick, onSenderClick }) => {
    const nameColor = getSenderColor(msg.sender || '');
    const isSequence = prevMsg && prevMsg.sender === msg.sender && (msg.timestamp - prevMsg.timestamp < 60000);

    // Premium Theme Classes
    const isDark = settings.darkMode;
    const messageIn = isDark
        ? "bg-[#202c33] text-gray-100 shadow-md"
        : "bg-white text-gray-900 shadow-sm";

    const messageOut = isDark
        ? "bg-[#005c4b] text-gray-100 shadow-md"
        : "bg-[#d9fdd3] text-gray-900 shadow-sm";

    // Dynamic corners for sequencing
    const roundedClass = isMe
        ? `${isSequence ? 'rounded-tr-lg' : 'rounded-tr-none'} rounded-2xl rounded-tl-2xl rounded-bl-2xl rounded-br-2xl`
        : `${isSequence ? 'rounded-tl-lg' : 'rounded-tl-none'} rounded-2xl rounded-tr-2xl rounded-br-2xl rounded-bl-2xl`;

    return (
        <div id={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} ${isSequence ? 'mt-[2px]' : 'mt-2'} group relative`}>

            {/* Bubble */}
            <div className={`relative px-2 pt-2 pb-2 max-w-[85%] md:max-w-[70%] lg:max-w-[60%] border border-black/5 dark:border-white/5 ${isMe ? messageOut : messageIn} ${roundedClass} transition-shadow duration-200 hover:shadow-lg`}>

                {/* Sender Name (Group Chat Style) */}
                {!isMe && !isSequence && (
                    <div className={`text-[13px] font-bold mb-1 px-1 ${nameColor} cursor-pointer hover:underline decoration-2 underline-offset-2`} onClick={() => onSenderClick(msg.sender)}>
                        {msg.sender}
                    </div>
                )}

                {/* Media Attachments */}
                {msg.attachment && (
                    <div className="mb-1 rounded-lg overflow-hidden bg-black/5 dark:bg-white/5 relative group/media ring-1 ring-black/5 dark:ring-white/5">
                        {msg.attachment.type === 'image' && (
                            <div className="relative overflow-hidden cursor-pointer" onClick={() => onImageClick(msg.attachment)}>
                                <img src={msg.attachment.url} alt="attachment" className="w-full max-h-[400px] object-cover hover:scale-[1.02] transition-transform duration-500 ease-out" />
                                <div className="absolute inset-0 bg-black/20 group-hover/media:bg-black/30 transition flex items-center justify-center opacity-0 group-hover/media:opacity-100 backdrop-blur-[1px]">
                                    <Maximize2 className="text-white drop-shadow-lg" size={32} />
                                </div>
                            </div>
                        )}
                        {msg.attachment.type === 'video' && <video controls src={msg.attachment.url} className="w-full max-h-[350px] bg-black" />}
                        {msg.attachment.type === 'audio' && (
                            <div className="flex items-center gap-3 p-3 min-w-[260px]">
                                <div className="w-10 h-10 rounded-full bg-[#fa5c5c] flex items-center justify-center text-white shrink-0 shadow-sm">
                                    <Play size={20} fill="currentColor" />
                                </div>
                                <div className="flex-1 flex flex-col gap-1">
                                    <audio controls src={msg.attachment.url} className="w-full h-8" />
                                </div>
                            </div>
                        )}
                        {msg.attachment.type === 'document' && (
                            <a href={msg.attachment.url} download={msg.attachment.name} className={`flex items-center gap-4 p-4 ${isDark ? 'bg-[#2a3942] hover:bg-[#32454f]' : 'bg-[#f7f8fa] hover:bg-[#f0f2f5]'} transition group/doc`}>
                                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 text-red-500 rounded-lg flex items-center justify-center shrink-0">
                                    <FileText size={24} />
                                </div>
                                <div className="overflow-hidden">
                                    <div className="font-semibold truncate text-[14px] group-hover/doc:text-[#00a884] transition-colors">{msg.attachment.name}</div>
                                    <div className="text-[11px] opacity-60 font-medium uppercase tracking-wide">{Math.ceil(msg.attachment.size / 1024)} KB • {msg.attachment.type.toUpperCase()}</div>
                                </div>
                            </a>
                        )}
                    </div>
                )}

                {/* Text Content */}
                {msg.content && (
                    <div className="leading-relaxed whitespace-pre-wrap break-words px-1.5 pb-1 text-[15px] selection:bg-[#00a884] selection:text-white relative z-10">
                        <HighlightText text={msg.content} highlight={filters.search} />
                        {/* Spacer for metadata float */}
                        <span className="inline-block w-16 h-3 select-none"></span>
                    </div>
                )}

                {/* Metadata (Time + Checks) */}
                <div className="absolute bottom-1 right-2 flex items-center gap-1 select-none opacity-70 group-hover:opacity-100 transition-opacity">
                    <span className={`text-[11px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{msg.time}</span>
                    {isMe && <Check size={16} strokeWidth={2} className="text-[#53bdeb]" />}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
