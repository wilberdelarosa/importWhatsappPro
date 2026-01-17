export const parseDate = (dateStr) => {
    const parts = dateStr.split('/');
    if (parts.length === 3) {
        const num1 = parseInt(parts[0]);
        const num2 = parseInt(parts[1]);
        const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
        return new Date(year, num2 - 1, num1);
    }
    return new Date();
};

export const parseMessageLine = (line) => {
    const regexes = [
        /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s(\d{1,2}:\d{2}(?::\d{2})?\s?(?:[ap]\.?\s?m\.?|AP)?)\s?-\s(.*?):\s(.*)/i,
        /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s(\d{1,2}:\d{2}:\d{2}\s?(?:[AP]M)?)\]\s(.*?):\s(.*)/i
    ];
    let match = null;
    for (let regex of regexes) { match = line.match(regex); if (match) break; }

    if (match) {
        const dateObj = parseDate(match[1]);
        return {
            dateStr: match[1],
            timestamp: dateObj.getTime(),
            time: match[2],
            sender: match[3],
            content: match[4].trim(),
            type: 'text',
            isSystem: false,
            id: Math.random().toString(36).substr(2, 9)
        };
    }

    const systemKeywords = ['seguridad', 'cifrados', 'creó el grupo', 'añadió a', 'cambió', 'eliminó', 'salió', 'joined', 'left', 'changed'];
    if (systemKeywords.some(k => line.toLowerCase().includes(k))) {
        return { content: line, type: 'system', isSystem: true, timestamp: 0, id: Math.random().toString(36).substr(2, 9) };
    }
    return null;
};

export const getMediaType = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic'].includes(ext)) return 'image';
    if (['mp4', 'mov', 'avi', 'mkv'].includes(ext)) return 'video';
    if (['mp3', 'opus', 'aac', 'wav', 'm4a', 'ogg'].includes(ext)) return 'audio';
    if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt', 'ppt', 'pptx', 'csv'].includes(ext)) return 'document';
    return 'unknown';
};
