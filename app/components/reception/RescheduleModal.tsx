'use client';

import React, { useActionState } from 'react';
import { rescheduleAppointmentAction, type AppointmentState } from '../../actions/appointment';
import type { EditingAppointment } from '../../types';
import { getSafeDateValue, getSafeTimeValue } from '../../utils/date-helpers';

const initialBookingState: AppointmentState = {
    success: false,
    message: ''
};

interface RescheduleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editingAppointment: EditingAppointment;
}

export default function RescheduleModal({
    isOpen,
    onClose,
    onSuccess,
    editingAppointment
}: RescheduleModalProps) {
    const [rescheduleState, rescheduleAction, isReschedulePending] = useActionState(rescheduleAppointmentAction, initialBookingState);

    // Time Validation State
    const [selectedDateVal, setSelectedDateVal] = React.useState(getSafeDateValue(editingAppointment.date));
    const [selectedHour, setSelectedHour] = React.useState(getSafeTimeValue(editingAppointment.date).split(':')[0]);

    // Check if selected date is today to apply time restrictions
    const isToday = selectedDateVal === getSafeDateValue();
    const currentHour = new Date().getHours();
    const currentMinute = new Date().getMinutes();

    // Effect to close on success
    React.useEffect(() => {
        if (rescheduleState.success) {
            onClose();
            onSuccess();
        }
    }, [rescheduleState.success, onClose, onSuccess]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="text-xl font-bold text-gray-900">Reschedule Appointment</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
                </div>
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    <form className="space-y-4" action={rescheduleAction}>
                        <input type="hidden" name="appointmentId" value={editingAppointment.id} />
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Patient Name</label>
                            <input
                                type="text"
                                defaultValue={editingAppointment.patientName || ''}
                                readOnly
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-gray-50 text-gray-700 font-medium cursor-not-allowed opacity-75"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Date</label>
                                <input
                                    name="date"
                                    type="date"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                    defaultValue={selectedDateVal}
                                    min={new Date().toISOString().split('T')[0]}
                                    required
                                    onClick={(e) => e.currentTarget.showPicker()}
                                    onChange={(e) => setSelectedDateVal(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Time</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <select
                                        name="hour"
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all bg-white"
                                        defaultValue={selectedHour}
                                        onChange={(e) => setSelectedHour(e.target.value)}
                                    >
                                        {Array.from({ length: 24 }, (_, i) => {
                                            const hour = i.toString().padStart(2, '0');
                                            const isPastHour = isToday && i < currentHour;
                                            return (
                                                <option key={i} value={hour} disabled={isPastHour} className={isPastHour ? 'bg-gray-100 text-gray-400' : ''}>
                                                    {hour}
                                                </option>
                                            );
                                        })}
                                    </select>
                                    <select
                                        name="minute"
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all bg-white"
                                        defaultValue={getSafeTimeValue(editingAppointment.date).split(':')[1]}
                                    >
                                        {Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0')).map(min => {
                                            const isPastMinute = isToday && parseInt(selectedHour) === currentHour && parseInt(min) < currentMinute;
                                            return (
                                                <option key={min} value={min} disabled={isPastMinute} className={isPastMinute ? 'bg-gray-100 text-gray-400' : ''}>
                                                    {min}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={isReschedulePending}
                            className="w-full bg-teal-600 text-white font-bold py-3.5 rounded-xl hover:bg-teal-700 transition-colors shadow-lg shadow-teal-100 mt-2 disabled:opacity-70"
                        >
                            {isReschedulePending ? 'Processing...' : 'Reschedule'}
                        </button>
                        {rescheduleState.message && !rescheduleState.success && (
                            <p className="text-red-500 text-sm text-center">{rescheduleState.message}</p>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}
