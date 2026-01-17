const STOP_WORDS = new Set(['de', 'la', 'que', 'el', 'en', 'y', 'a', 'los', 'se', 'del', 'las', 'un', 'por', 'con', 'no', 'una', 'su', 'para', 'es', 'al', 'lo', 'como', 'más', 'o', 'pero', 'sus', 'le', 'ha', 'me', 'si', 'sin', 'sobre', 'este', 'ya', 'entre', 'cuando', 'todo', 'esta', 'ser', 'son', 'dos', 'también', 'fue', 'había', 'era', 'muy', 'años', 'hasta', 'desde', 'está', 'mi', 'porque', 'qué', 'solo', 'han', 'yo', 'hay', 'vez', 'puede', 'todos', 'así', 'nos', 'ni', 'parte', 'tiene', 'él', 'uno', 'donde', 'bien', 'tiempo', 'mismo', 'ese', 'ahora', 'cada', 'e', 'vida', 'otro', 'después', 'te', 'otro', 'esa', 'eso', 'omitted', 'media', 'image', 'video', 'audio', 'sticker', 'null']);

export const analyzeChatData = (messages, participants) => {
    const stats = {
        wordCloud: [],
        responseTimes: {},
        hourlyActivity: new Array(24).fill(0),
        avgLength: {}
    };

    const wordCounts = {};
    const responseTracker = { lastTime: 0, lastSender: null };
    const responseTimesRaw = {};
    const lengthRaw = {};

    participants.forEach(p => {
        responseTimesRaw[p] = [];
        lengthRaw[p] = [];
    });

    messages.forEach(msg => {
        if (msg.isSystem) return;

        // 1. Hourly Activity
        const date = new Date(msg.timestamp);
        stats.hourlyActivity[date.getHours()]++;

        // 2. Word Cloud
        if (msg.content) {
            const words = msg.content.toLowerCase().replace(/[^\w\sñáéíóú]/g, '').split(/\s+/);
            words.forEach(w => {
                if (w.length > 3 && !STOP_WORDS.has(w)) {
                    wordCounts[w] = (wordCounts[w] || 0) + 1;
                }
            });
            // 3. Length
            if (lengthRaw[msg.sender]) lengthRaw[msg.sender].push(msg.content.length);
        }

        // 4. Response Time
        if (responseTracker.lastSender && responseTracker.lastSender !== msg.sender && responseTracker.lastTime) {
            const diffMinutes = (msg.timestamp - responseTracker.lastTime) / 60000;
            if (diffMinutes < 120) {
                if (responseTimesRaw[msg.sender]) responseTimesRaw[msg.sender].push(diffMinutes);
            }
        }
        responseTracker.lastSender = msg.sender;
        responseTracker.lastTime = msg.timestamp;
    });

    stats.wordCloud = Object.entries(wordCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([text, value]) => ({ text, value }));

    participants.forEach(p => {
        const times = responseTimesRaw[p] || [];
        const lengths = lengthRaw[p] || [];
        stats.responseTimes[p] = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
        stats.avgLength[p] = lengths.length ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 0;
    });

    return stats;
};
