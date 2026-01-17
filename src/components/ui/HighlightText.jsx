import React from 'react';

const HighlightText = ({ text, highlight }) => {
    if (!highlight || !highlight.trim()) return <span>{text}</span>;
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);
    return (
        <span>
            {parts.map((part, i) =>
                part.toLowerCase() === highlight.toLowerCase() ?
                    <span key={i} className="bg-[#fff9c4] text-black px-0.5 rounded shadow-sm border border-yellow-200">{part}</span> : part
            )}
        </span>
    );
};

export default HighlightText;
