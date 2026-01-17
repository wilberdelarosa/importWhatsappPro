import React from 'react';

const StatBar = ({ label, value, max, color = "bg-green-500", suffix = "" }) => {
    const percentage = max > 0 ? Math.round((value / max) * 100) : 0;
    return (
        <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
                <span className="font-medium truncate pr-2">{label}</span>
                <span className="text-gray-500">{value}{suffix}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden dark:bg-gray-700">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${percentage}%` }}></div>
            </div>
        </div>
    );
};

export default StatBar;
