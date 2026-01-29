'use client';

import React from 'react';
import type { AppointmentListItem, EditingAppointment } from '../../types';

interface AppointmentsListProps {
    appointments: AppointmentListItem[];
    selectedDate: Date;
    variant: 'sidebar' | 'full';
    onReschedule: (appointment: EditingAppointment) => void;
    onCheckIn: (appointment: AppointmentListItem) => void;
}

export default function AppointmentsList({
    appointments,
    selectedDate,
    variant,
    onReschedule,
    onCheckIn
}: AppointmentsListProps) {
    const handleReschedule = (appt: AppointmentListItem) => {
        onReschedule({
            id: appt.id,
            date: appt.date,
            patientName: appt.name
        });
    };

    if (variant === 'sidebar') {
        return (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Schedule</h3>
                        <p className="text-xs text-teal-600 font-medium">
                            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                        </p>
                    </div>
                    <button className="text-teal-600 text-sm font-medium hover:text-teal-700">View All</button>
                </div>
                <div className="space-y-4">
                    {appointments.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm">
                            No appointments for this day.
                        </div>
                    ) : appointments.map((appt) => (
                        <div key={appt.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 group">
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 w-12 text-center bg-teal-50 rounded-lg py-1">
                                    <span className="block text-xs font-bold text-teal-700">{appt.time.split(' ')[0]}</span>
                                    <span className="block text-[10px] text-teal-600 uppercase">{appt.time.split(' ')[1]}</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 text-sm">{appt.name}</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">{appt.doctor} • {appt.type}</p>
                                </div>
                            </div>
                            <div className="flex bg-white/50 rounded-lg overflow-hidden border border-gray-100 shadow-sm shrink-0">
                                <button
                                    onClick={() => handleReschedule(appt)}
                                    className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition-colors border-r border-gray-100"
                                >
                                    Reschedule
                                </button>
                                <button
                                    onClick={() => onCheckIn(appt)}
                                    className="px-3 py-1.5 bg-teal-50 text-teal-700 text-xs font-bold hover:bg-teal-100 transition-colors"
                                >
                                    Check In
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Full variant for Today's Schedule tab
    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Today's Appointments</h3>
                        <p className="text-sm text-gray-500">
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
                        <div className="bg-teal-50 text-teal-700 px-4 py-2 rounded-lg text-sm font-bold flex-grow text-center md:flex-grow-0">
                            Total: {appointments.length}
                        </div>
                        <div className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm font-bold flex-grow text-center md:flex-grow-0">
                            Completed: {appointments.filter(a => a.status === 'completed').length}
                        </div>
                    </div>
                </div>

                <div className="grid gap-4">
                    {appointments.length === 0 ? (
                        <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                            <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            <p className="font-medium">No appointments scheduled for today yet.</p>
                        </div>
                    ) : appointments.map((appt) => (
                        <div key={appt.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-teal-100 hover:shadow-md transition-all bg-white group gap-4">
                            <div className="flex items-center gap-6">
                                <div className="flex-shrink-0 w-16 text-center bg-teal-50 rounded-xl py-2 border border-teal-100">
                                    <span className="block text-sm font-bold text-teal-700">{appt.time.split(' ')[0]}</span>
                                    <span className="block text-xs text-teal-600 uppercase">{appt.time.split(' ')[1]}</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 text-lg">{appt.name}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-sm text-gray-500 flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                            </svg>
                                            {appt.id.split('-')[0]}
                                        </span>
                                        <span className="text-gray-300">•</span>
                                        <span className="text-sm text-gray-500">{appt.doctor}</span>
                                        <span className="text-gray-300">•</span>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${appt.type === 'IPD' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                            {appt.type}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 transition-opacity w-full md:w-auto justify-end">
                                <button
                                    onClick={() => handleReschedule(appt)}
                                    className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-bold transition-colors"
                                >
                                    Reschedule
                                </button>
                                <button
                                    onClick={() => onCheckIn(appt)}
                                    className="px-5 py-2 bg-teal-600 text-white rounded-lg text-sm font-bold hover:bg-teal-700 shadow-lg shadow-teal-200 transition-all transform hover:-translate-y-0.5"
                                >
                                    Check In
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
