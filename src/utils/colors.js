export const getSenderColor = (name) => {
    const colors = [
        "text-red-500", "text-orange-500", "text-amber-500", "text-green-500",
        "text-emerald-500", "text-teal-500", "text-cyan-500", "text-blue-500",
        "text-indigo-500", "text-violet-500", "text-purple-500", "text-pink-500"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
};
