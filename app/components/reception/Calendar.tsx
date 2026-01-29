'use client';

import React from 'react';
import type { AppointmentCounts } from '../../types';
import { getDaysInMonth, isToday, isSelectedDay } from '../../utils/date-helpers';

interface CalendarProps {
    currentDate: Date;
    selectedDate: Date;
    monthlyCounts: Record<number, AppointmentCounts>;
    onMonthChange: (offset: number) => void;
    onDateSelect: (date: Date) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar({
    currentDate,
    selectedDate,
    monthlyCounts,
    onMonthChange,
    onDateSelect
}: CalendarProps) {
    const days = getDaysInMonth(currentDate);

    const getAppointmentInfo = (day: number | null) => {
        if (!day) return null;

        const stats = monthlyCounts[day];
        if (!stats) return null;

        // Determine color based on status
        let type = 'scheduled';
        if (stats.waiting > 0) type = 'waiting';
        else if (stats.completed === stats.total && stats.total > 0) type = 'completed';

        return {
            day,
            count: stats.total,
            type
        };
    };

    const handleDateClick = (day: number | null) => {
        if (day) {
            onDateSelect(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                    {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
                </h3>
                <div className="flex space-x-2">
                    <button
                        onClick={() => onMonthChange(-1)}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                        aria-label="Previous month"
                    >
                        ←
                    </button>
                    <button
                        onClick={() => onMonthChange(1)}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                        aria-label="Next month"
                    >
                        →
                    </button>
                </div>
            </div>

            {/* Calendar Weekday Headers */}
            <div className="grid grid-cols-7 mb-2">
                {WEEKDAYS.map((day) => (
                    <div key={day} className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide py-2">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 border-t border-l border-gray-200 bg-white shadow-sm rounded-lg overflow-hidden">
                {days.map((day, index) => {
                    const appt = getAppointmentInfo(day);
                    const isTodayDay = day !== null && isToday(day, currentDate);
                    const isSelected = day !== null && isSelectedDay(day, currentDate, selectedDate);

                    return (
                        <div
                            key={index}
                            onClick={() => handleDateClick(day)}
                            className={`min-h-[120px] p-2 border-r border-b border-gray-200 transition-colors group relative flex flex-col items-start justify-start
                                ${day ? 'cursor-pointer hover:bg-gray-50' : 'bg-gray-50/20'}
                                ${isTodayDay ? '!bg-teal-50/30' : ''}
                                ${isSelected ? '!bg-teal-50 ring-2 ring-inset ring-teal-500 z-10' : ''}
                            `}
                        >
                            {day && (
                                <>
                                    <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
                                        isTodayDay
                                            ? 'text-teal-700 font-bold bg-teal-100/50'
                                            : 'text-gray-700 group-hover:bg-gray-200'
                                    } ${isSelected ? 'bg-teal-600 !text-white' : ''}`}>
                                        {day}
                                    </span>

                                    {appt && (
                                        <div className={`mt-2 w-full text-xs px-2 py-1.5 rounded-md border-l-2 shadow-sm ${
                                            appt.type === 'waiting' ? 'bg-yellow-50 border-yellow-500 text-yellow-700' :
                                            appt.type === 'completed' ? 'bg-green-50 border-green-500 text-green-700' :
                                            'bg-blue-50 border-blue-500 text-blue-700'
                                        }`}>
                                            <span className="font-semibold block">{appt.count} Appts</span>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
