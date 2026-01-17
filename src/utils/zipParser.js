import JSZip from 'jszip';
import { parseMessageLine } from './parsers';
import { getMediaType } from './parsers';

export const parseZipContext = async (file, selectedChat) => {
    const zip = new JSZip();
    await zip.loadAsync(file);
    let chatText = "";
    const mediaMap = {};
    const filePromises = [];
    const blobUrls = [];

    zip.forEach((path, entry) => {
        if (path.endsWith('.txt') && path.includes('Chat')) {
            filePromises.push(entry.async("string").then(t => chatText = t));
        } else if (!path.endsWith('/') && !path.startsWith('__MACOSX')) {
            filePromises.push(entry.async("blob").then(b => {
                const url = URL.createObjectURL(b);
                blobUrls.push(url);
                mediaMap[path.split('/').pop()] = {
                    url,
                    type: getMediaType(path),
                    size: b.size,
                    name: path.split('/').pop()
                };
            }));
        }
    });

    await Promise.all(filePromises);
    if (!chatText) throw new Error("ZIP inválido: No se encontró archivo de chat .txt");

    const lines = chatText.split('\n');
    const messages = [];
    let current = null;

    lines.forEach(line => {
        const clean = line.replace(/[\u200e\u200f]/g, "");
        const parsed = parseMessageLine(clean);

        if (parsed) {
            if (current) messages.push(current);
            let att = null;
            let txt = parsed.content;
            const fName = parsed.content.split(' (')[0].trim();
            const key = Object.keys(mediaMap).find(k => parsed.content.includes(k) || (fName.length > 5 && k.includes(fName)));

            if (key && (parsed.content.length < 150 || parsed.content.includes('adjunto'))) {
                att = mediaMap[key];
                parsed.type = att.type;
                txt = txt.replace(key, "").replace("(archivo adjunto)", "").trim();
            }
            current = { ...parsed, content: txt, attachment: att };
        } else if (current && !current.isSystem) {
            current.content += `\n${clean}`;
        }
    });

    if (current) messages.push(current);

    // Filter out bad messages
    const participants = [...new Set(messages.filter(m => m.sender && !m.isSystem).map(m => m.sender))];

    return { messages, participants, name: file.name.replace('.zip', ''), blobUrls };
};
