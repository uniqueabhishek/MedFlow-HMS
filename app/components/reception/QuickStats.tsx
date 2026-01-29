'use client';

import React from 'react';
import type { AppointmentListItem } from '../../types';

interface QuickStatsProps {
    selectedDate: Date;
    appointments: AppointmentListItem[];
}

export default function QuickStats({ selectedDate, appointments }: QuickStatsProps) {
    const completedCount = appointments.filter(a => a.status === 'completed').length;
    const waitingCount = appointments.filter(a => a.status === 'waiting' || a.status === 'scheduled').length;

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">Quick Stats</h3>
                <span className="text-xs text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded-md">
                    {selectedDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                </span>
            </div>
            <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="text-gray-600">Total</span>
                    <span className="font-bold text-gray-900 text-lg">{appointments.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl">
                    <span className="text-green-700">Completed</span>
                    <span className="font-bold text-green-700 text-lg">{completedCount}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-xl">
                    <span className="text-yellow-700">Waiting</span>
                    <span className="font-bold text-yellow-700 text-lg">{waitingCount}</span>
                </div>
            </div>
        </div>
    );
}
