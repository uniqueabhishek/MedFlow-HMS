'use client';

import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import { getDayAppointments, getMonthAppointmentCounts } from '../../actions/appointment';
import type {
    AppointmentListItem,
    AppointmentCounts,
    EditingAppointment
} from '../../types';

// Import modular components
import {
    Calendar,
    AppointmentsList,
    QuickStats,
    TabNavigation,
    PatientRegistrationForm,
    RescheduleModal,
    type TabType
} from '../../components/reception';

interface ReceptionPageProps {
    settings: { defaultVisitType: string } | null;
}

export default function ReceptionPageContent({ settings }: ReceptionPageProps) {
    const [activeTab, setActiveTab] = useState<TabType>('schedule');
    const safeSettings = settings || { defaultVisitType: 'OPD' };
    const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
    const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date()); // Controls the MONTH view
    const [editingAppointment, setEditingAppointment] = useState<EditingAppointment | null>(null);
    const [scheduledAppointments, setScheduledAppointments] = useState<AppointmentListItem[]>([]); // For SELECTED DAY
    const [monthlyCounts, setMonthlyCounts] = useState<Record<number, AppointmentCounts>>({}); // For CALENDAR GRID
    const [refreshKey, setRefreshKey] = useState(0);

    // State for interactive calendar
    const [selectedDate, setSelectedDate] = useState(new Date()); // Controls SELECTED DAY

    // Fetch appointments for selected date (SIDEBAR)
    React.useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const data = await getDayAppointments(selectedDate);
                setScheduledAppointments(data);
            } catch (e) {
                console.error("Failed to fetch appointments", e);
            }
        };
        fetchAppointments();
    }, [selectedDate, refreshKey]);

    // Fetch monthly counts for calendar grid
    React.useEffect(() => {
        const fetchMonthly = async () => {
            try {
                const counts = await getMonthAppointmentCounts(currentDate.getFullYear(), currentDate.getMonth());
                setMonthlyCounts(counts);
            } catch (e) {
                console.error("Failed to fetch monthly counts", e);
            }
        };
        fetchMonthly();
    }, [currentDate, refreshKey]);

    const handleMonthChange = (offset: number) => {
        const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + offset));
        setCurrentDate(new Date(newDate));
    };

    const handleTabChange = (tab: TabType) => {
        setActiveTab(tab);
        if (tab === 'schedule') setSelectedDate(new Date());
    };

    const handleReschedule = (appointment: EditingAppointment) => {
        setEditingAppointment(appointment);
        setIsRescheduleModalOpen(true);
    };

    const handleCheckIn = (appointment: AppointmentListItem) => {
        alert(`Checked in ${appointment.name} for ${appointment.time}`);
    };

    // Close modal and refresh data
    const handleCloseModal = (shouldRefresh?: boolean) => {
        setIsPatientModalOpen(false);
        if (shouldRefresh) {
            setRefreshKey(prev => prev + 1);
        }
    };

    return (
        <>
            {/* Navigation */}
            <Navbar
                variant="teal"
                userStatus={
                    <div className="flex items-center text-sm text-gray-600 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                        Reception Desk - Online
                    </div>
                }
            />

            {/* Reception Header */}
            <header className="bg-gradient-to-r from-teal-600 to-teal-500 text-white py-8 shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-3xl font-bold mb-2">Reception Dashboard</h2>
                            <p className="text-teal-100 text-lg">Manage patients, appointments, and billing operations</p>
                        </div>
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setIsPatientModalOpen(true)}
                                className="bg-white text-teal-700 px-6 py-2.5 rounded-xl font-bold hover:bg-teal-50 transition-all shadow-lg flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-3-3v6m-9-16v16a2 2 0 002 2h16a2 2 0 002-2V4a2 2 0 00-2-2H4a2 2 0 00-2 2z"></path>
                                </svg>
                                Book Appointment
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen bg-gray-50/50">
                {/* Tab Navigation */}
                <TabNavigation activeTab={activeTab} onTabChange={handleTabChange} />

                {/* Content Area */}
                <div className="animate-fadeIn">
                    {activeTab === 'calendar' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Calendar Grid */}
                            <div className="lg:col-span-2">
                                <Calendar
                                    currentDate={currentDate}
                                    selectedDate={selectedDate}
                                    monthlyCounts={monthlyCounts}
                                    onMonthChange={handleMonthChange}
                                    onDateSelect={setSelectedDate}
                                />
                            </div>

                            {/* Quick Stats Sidebar */}
                            <div className="space-y-6">
                                <QuickStats
                                    selectedDate={selectedDate}
                                    appointments={scheduledAppointments}
                                />

                                {/* Upcoming Schedule for SELECTED DATE */}
                                <AppointmentsList
                                    appointments={scheduledAppointments}
                                    selectedDate={selectedDate}
                                    variant="sidebar"
                                    onReschedule={handleReschedule}
                                    onCheckIn={handleCheckIn}
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'patients' && (
                        <div className="bg-white p-12 text-center rounded-2xl border border-gray-100">
                            <h3 className="text-lg font-medium text-gray-900">Patient Directory</h3>
                            <p className="text-gray-500 mt-2">Connect to backend to see real patients here.</p>
                        </div>
                    )}

                    {activeTab === 'schedule' && (
                        <AppointmentsList
                            appointments={scheduledAppointments}
                            selectedDate={selectedDate}
                            variant="full"
                            onReschedule={handleReschedule}
                            onCheckIn={handleCheckIn}
                        />
                    )}

                    {activeTab === 'billing' && (
                        <div className="bg-white p-12 text-center rounded-2xl border border-gray-100">
                            <h3 className="text-lg font-medium text-gray-900">Billing</h3>
                            <p className="text-gray-500 mt-2">Billing module placeholder.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* New Appointment Entry Modal */}
            {isPatientModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
                        <PatientRegistrationForm
                            settings={safeSettings}
                            onClose={(shouldRefresh) => handleCloseModal(shouldRefresh)}
                        />
                    </div>
                </div>
            )}

            {/* Reschedule Modal */}
            {isRescheduleModalOpen && editingAppointment && (
                <RescheduleModal
                    isOpen={isRescheduleModalOpen}
                    onClose={() => {
                        setIsRescheduleModalOpen(false);
                        setEditingAppointment(null);
                    }}
                    onSuccess={() => setRefreshKey(prev => prev + 1)}
                    editingAppointment={editingAppointment}
                />
            )}
        </>
    );
}
