'use client';

import React, { useState, useActionState } from 'react';
import Link from 'next/link';
import { createPatientAndCasepaper, searchPatient, type ActionState as PatientActionState } from '../../actions/patient';
import { bookAppointment, rescheduleAppointmentAction, getDayAppointments, getMonthAppointmentCounts, type AppointmentState } from '../../actions/appointment';
import type {
  AppointmentListItem,
  AppointmentCounts,
  PrefilledPatient,
  EditingAppointment,
  PatientSearchResult,
  RegistrationData,
  SearchStatus
} from '../../types';

const initialState: PatientActionState = {
  success: false,
  message: '',
}

const initialBookingState: AppointmentState = {
    success: false,
    message: ''
}

export default function ReceptionPageContent({ settings }: { settings: { defaultVisitType: string } | null }) {
  const [activeTab, setActiveTab] = useState('schedule');
  const safeSettings = settings || { defaultVisitType: 'OPD' };
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [appointmentModalKey, setAppointmentModalKey] = useState(0); // Force remount of modal to reset form state
  const [currentDate, setCurrentDate] = useState(new Date()); // Controls the MONTH view
  const [prefilledPatient, setPrefilledPatient] = useState<PrefilledPatient | null>(null);
  const [editingAppointment, setEditingAppointment] = useState<EditingAppointment | null>(null);
  const [scheduledAppointments, setScheduledAppointments] = useState<AppointmentListItem[]>([]); // For SELECTED DAY
  const [monthlyCounts, setMonthlyCounts] = useState<Record<number, AppointmentCounts>>({}); // For CALENDAR GRID
  const [bookingDefaults, setBookingDefaults] = useState<{date?: string, time?: string} | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Form State - moved into components
  // const [bookingState, bookingAction, isBookingPending] = useActionState(bookAppointment, initialBookingState);
  // const [rescheduleState, rescheduleAction, isReschedulePending] = useActionState(rescheduleAppointmentAction, initialBookingState);

  /* State for interactive calendar */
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

  // Helper to get days in month with padding
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + offset));
    setCurrentDate(new Date(newDate));
  };

  const days = getDaysInMonth(currentDate);

  /* Derive Calendar Counts from REAL DATA */
  const appointmentsCallback = (day: number | null) => {
      if (!day) return null;

      const stats = monthlyCounts[day];
      if (!stats) return null;

      // Determine color based on simple heuristic
      // if any waiting -> yellow
      // if all completed (and >0) -> green
      // else blue (scheduled)
      let type = 'scheduled';
      if (stats.waiting > 0) type = 'waiting';
      else if (stats.completed === stats.total && stats.total > 0) type = 'completed';

      return {
          day: day,
          count: stats.total,
          type: type
      };
  };

  // Close modal and reset state wrapper (if we had complex reset logic)
  const handleCloseModal = () => {
      setIsPatientModalOpen(false);
      // Ideally we should reset the form state here, but useActionState doesn't expose reset easily
      // without key-resetting the component. For now we accept persisting state until refresh.
  }

  const handleBookAppointment = (data: RegistrationData) => {
      console.log("Book Appointment Data:", data);
      if (!data) return;
      // Pass both patient ID and name for reliable booking
      setPrefilledPatient({
          name: data.patientName || '',
          id: data.patientId || ''
      });
      setBookingDefaults({
          date: data.appointmentDate,
          time: data.appointmentTime?.slice(0, 5) // Ensure HH:mm format to remove seconds
      });
      setEditingAppointment(null); // Ensure no residual edit state
      setAppointmentModalKey(prev => prev + 1); // Force fresh state
      setIsPatientModalOpen(false);
      setIsAppointmentModalOpen(true);
  };

  return (
    <>
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-teal-600">MedFlow</h1>
              </div>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-4">
                  <Link href="/" className="text-gray-600 hover:text-teal-600 transition-colors px-3 py-2 rounded-md text-sm font-medium">Dashboard</Link>
                  <Link href="/doctor" className="text-gray-600 hover:text-teal-600 transition-colors px-3 py-2 rounded-md text-sm font-medium">Doctor Dashboard</Link>
                  <Link href="/reception" className="text-teal-600 bg-teal-50 px-3 py-2 rounded-md text-sm font-medium">Reception</Link>
                  <Link href="/reports" className="text-gray-600 hover:text-teal-600 transition-colors px-3 py-2 rounded-md text-sm font-medium">Reports</Link>
                  <Link href="/admin" className="text-gray-600 hover:text-teal-600 transition-colors px-3 py-2 rounded-md text-sm font-medium">Admin</Link>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-gray-600 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Reception Desk - Online
              </div>
            </div>
          </div>
        </div>
      </nav>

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
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-3-3v6m-9-16v16a2 2 0 002 2h16a2 2 0 002-2V4a2 2 0 00-2-2H4a2 2 0 00-2 2z"></path></svg>
                Book Appointment
              </button>
              {/* Future Schedule Button Removed as per request */}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen bg-gray-50/50">
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-white rounded-xl p-1.5 shadow-sm border border-gray-200 inline-flex">
            {['schedule', 'calendar', 'patients', 'billing'].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                    setActiveTab(tab);
                    if (tab === 'schedule') setSelectedDate(new Date());
                }}
                className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 capitalize ${
                  activeTab === tab
                    ? 'bg-teal-100 text-teal-800 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {tab === 'calendar' ? 'Appointment Calendar' : tab === 'schedule' ? "Today's Schedule" : tab === 'patients' ? 'Patient Management' : 'Billing & Payments'}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="animate-fadeIn">
          {activeTab === 'calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Calendar Grid */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">
                      {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="flex space-x-2">
                       <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">←</button>
                       <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">→</button>
                    </div>
                  </div>

                  {/* Calendar Headers */}
                  <div className="grid grid-cols-7 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                      <div key={day} className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide py-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 border-t border-l border-gray-200 bg-white shadow-sm rounded-lg overflow-hidden">
                    {days.map((day, index) => {
                       const appt = appointmentsCallback(day);
                       const isToday = day === new Date().getDate() &&
                                       currentDate.getMonth() === new Date().getMonth() &&
                                       currentDate.getFullYear() === new Date().getFullYear();
                       const isSelected = day === selectedDate.getDate() &&
                                          currentDate.getMonth() === selectedDate.getMonth() &&
                                          currentDate.getFullYear() === selectedDate.getFullYear();

                       return (
                        <div key={index}
                             onClick={() => day && setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                             className={`min-h-[120px] p-2 border-r border-b border-gray-200 transition-colors group relative flex flex-col items-start justify-start
                             ${day ? 'cursor-pointer hover:bg-gray-50' : 'bg-gray-50/20'}
                             ${isToday && day ? '!bg-teal-50/30' : ''}
                             ${isSelected && day ? '!bg-teal-50 ring-2 ring-inset ring-teal-500 z-10' : ''}
                             `}>
                          {day && (
                            <>
                              <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
                                 isToday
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
              </div>

               {/* Quick Stats Sidebar */}
              <div className="space-y-6">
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
                        <span className="font-bold text-gray-900 text-lg">{scheduledAppointments.length}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl">
                        <span className="text-green-700">Completed</span>
                        <span className="font-bold text-green-700 text-lg">
                            {scheduledAppointments.filter(a => a.status === 'completed').length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-xl">
                        <span className="text-yellow-700">Waiting</span>
                        <span className="font-bold text-yellow-700 text-lg">
                            {scheduledAppointments.filter(a => a.status === 'waiting' || a.status === 'scheduled').length}
                        </span>
                      </div>
                   </div>
                </div>

                {/* Upcoming Schedule for SELECTED DATE */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                   <div className="flex items-center justify-between mb-4">
                       <div>
                           <h3 className="text-lg font-bold text-gray-900">Schedule</h3>
                           <p className="text-xs text-teal-600 font-medium">{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                       </div>
                       <button className="text-teal-600 text-sm font-medium hover:text-teal-700">View All</button>
                   </div>
                   <div className="space-y-4">
                       {scheduledAppointments.length === 0 ? (
                            <div className="text-center py-8 text-gray-400 text-sm">
                                No appointments for this day.
                            </div>
                       ) : scheduledAppointments.map((appt) => (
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
                                       onClick={() => {
                                           setEditingAppointment({
                                               id: appt.id,
                                               date: appt.date,
                                               patientName: appt.name
                                           });
                                           setPrefilledPatient({ name: appt.name });
                                           setIsAppointmentModalOpen(true);
                                       }}
                                       className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition-colors border-r border-gray-100"
                                   >
                                       Reschedule
                                   </button>
                                   <button
                                       onClick={() => alert(`Checked in ${appt.name} for ${appt.time}`)}
                                       className="px-3 py-1.5 bg-teal-50 text-teal-700 text-xs font-bold hover:bg-teal-100 transition-colors"
                                   >
                                       Check In
                                   </button>
                               </div>
                           </div>
                       ))}
                   </div>
                </div>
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
             <div className="space-y-6">
                 <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">Today's Appointments</h3>
                            <p className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                         <div className="flex gap-3">
                             <div className="bg-teal-50 text-teal-700 px-4 py-2 rounded-lg text-sm font-bold">
                                 Total: {scheduledAppointments.length}
                             </div>
                             <div className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm font-bold">
                                 Completed: {scheduledAppointments.filter(a => a.status === 'completed').length}
                             </div>
                         </div>
                    </div>

                    <div className="grid gap-4">
                        {scheduledAppointments.length === 0 ? (
                             <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                                 <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                 <p className="font-medium">No appointments scheduled for today yet.</p>
                             </div>
                        ) : scheduledAppointments.map((appt) => (
                            <div key={appt.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-teal-100 hover:shadow-md transition-all bg-white group">
                                <div className="flex items-center gap-6">
                                    <div className="flex-shrink-0 w-16 text-center bg-teal-50 rounded-xl py-2 border border-teal-100">
                                        <span className="block text-sm font-bold text-teal-700">{appt.time.split(' ')[0]}</span>
                                        <span className="block text-xs text-teal-600 uppercase">{appt.time.split(' ')[1]}</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-lg">{appt.name}</h4>
                                        <div className="flex items-center gap-3 mt-1">
                                            <span className="text-sm text-gray-500 flex items-center gap-1">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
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
                                <div className="flex items-center gap-3 transition-opacity">
                                    <button
                                        onClick={() => {
                                            setEditingAppointment({
                                                id: appt.id,
                                                date: appt.date,
                                                patientName: appt.name
                                            });
                                            setPrefilledPatient({ name: appt.name });
                                            setAppointmentModalKey(prev => prev + 1);
                                            setIsAppointmentModalOpen(true);
                                        }}
                                        className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-bold transition-colors"
                                    >
                                        Reschedule
                                    </button>
                                    <button
                                        onClick={() => alert(`Checked in ${appt.name} for ${appt.time}`)}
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
          )}

          {activeTab === 'billing' && (
             <div className="bg-white p-12 text-center rounded-2xl border border-gray-100">
               <h3 className="text-lg font-medium text-gray-900">Billing</h3>
               <p className="text-gray-500 mt-2">Billing module placeholder.</p>
             </div>
          )}
        </div>
      </div>

       {/* New Casepaper Modal */}
       {isPatientModalOpen && (
         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
                <PatientRegistrationForm
                    onSuccess={() => {
                        console.log('Patient registration successful');
                        // Don't auto-close - let user click "Book Appointment" button
                    }}
                    onBookAppointment={handleBookAppointment}
                    settings={safeSettings}
                    onClose={() => setIsPatientModalOpen(false)}
                />
             </div>
          </div>
       )}

      {/* Appointment Modal */}
      {isAppointmentModalOpen && (
          <AppointmentModal
            key={appointmentModalKey}
            isOpen={isAppointmentModalOpen}
            onClose={() => {
                setIsAppointmentModalOpen(false);
                setEditingAppointment(null); // Reset
                setPrefilledPatient(null);
                setBookingDefaults(null);
            }}
            onSuccess={() => setRefreshKey(prev => prev + 1)}
            prefilledPatient={prefilledPatient}
            editingAppointment={editingAppointment}
            defaultDate={bookingDefaults?.date}
            defaultTime={bookingDefaults?.time}
          />
      )}
    </>
  );

}

// Helper to safely get YYYY-MM-DD
function getSafeDateValue(dateVal?: any) {
    try {
        const d = dateVal ? new Date(dateVal) : new Date();
        if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];

        // Manual formatting to avoid timezone shifts from toISOString()
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch (e) {
        return '';
    }
}

// Helper to safely get HH:mm
function getSafeTimeValue(dateVal?: any) {
    try {
        const d = dateVal ? new Date(dateVal) : new Date();
        if (isNaN(d.getTime())) return "09:00";

        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    } catch (e) {
        return "09:00";
    }
}

function PatientRegistrationForm({
    onSuccess,
    onBookAppointment,
    settings,
    onClose
}: {
    onSuccess: () => void,
    onBookAppointment: (data: RegistrationData) => void,
    settings: { defaultVisitType: string },
    onClose: () => void
}) {
    const [state, formAction, isPending] = useActionState(createPatientAndCasepaper, initialState);

    // Local ephemeral state for search
    const [searchQuery, setSearchQuery] = useState('');
    const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle');
    const [searchResults, setSearchResults] = useState<PatientSearchResult[]>([]);
    const [searchedPatient, setSearchedPatient] = useState<PatientSearchResult['patient'] | null>(null);
    const [searchedCasepapers, setSearchedCasepapers] = useState<PatientSearchResult['casepapers']>([]);

    // Debounced search effect with abort controller to prevent race conditions
     React.useEffect(() => {
        const abortController = new AbortController();
        let isActive = true;

        const timer = setTimeout(async () => {
             if (searchQuery.length >= 3) {
                 setSearchStatus('searching');
                 try {
                     const result = await searchPatient(searchQuery);

                     // Only update state if this request wasn't aborted
                     if (!isActive) return;

                     if (result.success && result.results.length > 0) {
                         if (result.results.length === 1) {
                             handleSelectPatient(result.results[0]);
                         } else {
                             setSearchResults(result.results);
                             setSearchStatus('multiple-found');
                             setSearchedPatient(null);
                         }
                     } else {
                         setSearchedPatient(null);
                         setSearchedCasepapers([]);
                         setSearchStatus('not-found');
                     }
                 } catch (e) {
                     if (!isActive) return;
                     console.error(e);
                     setSearchStatus('not-found');
                 }
             } else {
                 setSearchStatus('idle');
                 setSearchedPatient(null);
                 setSearchedCasepapers([]);
                 setSearchResults([]);
             }
        }, 500); // 500ms debounce

        return () => {
            isActive = false;
            clearTimeout(timer);
            abortController.abort();
        };
    }, [searchQuery]);

    const handleSelectPatient = (data: PatientSearchResult) => {
        setSearchedPatient(data.patient);
        setSearchedCasepapers(data.casepapers || []);
        setSearchStatus('found');
        setSearchResults([]); // Clear list
    };

    return (
        <>
            {/* Modal Header inside the component to access state */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                 <h3 className="text-xl font-bold text-gray-900">
                     {state.success ? 'Appointment Booked' : 'New Appointment Entry'}
                 </h3>
                 <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                   <span className="sr-only">Close</span>
                   <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                 </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar">
                {state.success ? (
                     <div className="text-center py-8">
                         <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                         </div>
                         <h4 className="text-2xl font-bold text-gray-900 mb-2">
                             {state.data?.isExisting ? 'Existing File Found' : 'Casepaper Generated'}
                         </h4>
                         <p className="text-gray-600 mb-6">
                            {state.data?.isExisting ? 'Opened casepaper for ' : 'New casepaper created for '}
                            <span className="font-bold text-gray-900">{state.data?.patientName}</span>
                         </p>

                         <div className="bg-teal-50 border border-teal-100 rounded-xl p-6 max-w-sm mx-auto mb-8">
                            <p className="text-sm text-teal-600 uppercase font-semibold tracking-wide mb-1">Case Paper Number</p>
                            <p className="text-3xl font-mono font-bold text-teal-800 break-all">{state.data?.casepaperId ? state.data.casepaperId.split('-')[0] : 'N/A'}...</p>
                         </div>

                         <div className="flex justify-center gap-3">
                            <button onClick={onClose} className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50">Close</button>
                            <button
                                onClick={() => state.data && onBookAppointment(state.data as RegistrationData)}
                                disabled={!state.data}
                                className="px-6 py-2.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 shadow-lg shadow-teal-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Book Appointment
                            </button>
                         </div>
                     </div>
                ) : (
                    <form action={formAction} className="space-y-6">
                        {/* Search Input Always Visible */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Search Patient <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <input
                                    type="text"
                                    autoComplete="off"
                                    placeholder="Search by Name or Phone (min 3 chars)..."
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all pl-12 font-medium"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <span className="absolute left-4 top-3.5 text-gray-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                                </span>

                                {searchStatus === 'searching' && (
                                    <div className="absolute right-4 top-3.5">
                                        <svg className="animate-spin h-5 w-5 text-teal-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    </div>
                                )}
                                {(searchStatus === 'found') && (
                                    <button type="button" onClick={() => { setSearchStatus('idle'); setSearchQuery(''); setSearchedPatient(null); }} className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600">
                                       ✕
                                    </button>
                                )}
                            </div>

                            {/* Search Results List */}
                            {searchStatus === 'multiple-found' && (
                                <div className="mt-2 border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white max-h-60 overflow-y-auto">
                                    <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                                        Select a Patient
                                    </div>
                                    {searchResults.map((res: any) => (
                                        <button
                                            key={res.patient.id}
                                            type="button"
                                            onClick={() => handleSelectPatient(res)}
                                            className="w-full px-4 py-3 text-left hover:bg-teal-50 transition-colors border-b border-gray-100 last:border-0 flex justify-between items-center group"
                                        >
                                            <div>
                                                <div className="font-bold text-gray-900 group-hover:text-teal-700">{res.patient.name}</div>
                                                <div className="text-xs text-gray-500 mt-0.5">{res.patient.phone} • {res.patient.gender}, {res.patient.age}y</div>
                                            </div>
                                            <svg className="w-5 h-5 text-gray-300 group-hover:text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                        </button>
                                    ))}
                                     <button
                                        type="button"
                                        onClick={() => { setSearchStatus('not-found'); }}
                                        className="w-full px-4 py-3 text-center text-sm font-bold text-teal-600 hover:bg-teal-50 transition-colors"
                                    >
                                        + Create New Patient "{searchQuery}"
                                    </button>
                                </div>
                            )}

                            <p className="text-xs text-gray-500 mt-2 ml-1">
                                {searchStatus === 'idle' && 'Start typing to search...'}
                                {searchStatus === 'searching' && 'Searching database...'}
                                {searchStatus === 'found' && 'Patient found! Details pre-filled.'}
                                {searchStatus === 'not-found' && 'Patient not found. Please fill registration details.'}
                            </p>
                        </div>



                        {/* Recent Casepapers for Found Patient */}
                        {searchStatus === 'found' && searchedCasepapers && searchedCasepapers.length > 0 && (
                             <div className="bg-teal-50 border border-teal-100 rounded-xl p-6 animate-in fade-in slide-in-from-top-4 mb-8">
                                 <h4 className="flex items-center gap-2 text-sm font-bold text-teal-800 uppercase tracking-wide mb-4">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    Recent Casepapers
                                 </h4>
                                 <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                     {searchedCasepapers.map((cp) => (
                                         <div key={cp.id} className="bg-white rounded-lg p-4 border border-teal-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                             <div>
                                                 <div className="flex items-center gap-2 mb-1">
                                                     <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                                        {new Date(cp.createdAt).toLocaleDateString()}
                                                     </span>
                                                      <span className="text-xs font-mono text-gray-400">#{cp.id.split('-')[0]}</span>
                                                 </div>
                                                 <p className="text-sm font-medium text-gray-900 line-clamp-1">
                                                     {cp.complaint || 'No complaint recorded'}
                                                 </p>
                                             </div>
                                             <button
                                                 type="button"
                                                 onClick={() => searchedPatient && onBookAppointment({
                                                    patientName: searchedPatient.name,
                                                    patientId: searchedPatient.id,
                                                    casepaperId: cp.id,
                                                    isNewPatient: false,
                                                    isExisting: true
                                                 })}
                                                 className="shrink-0 px-4 py-2 bg-teal-100/50 hover:bg-teal-100 text-teal-700 text-sm font-bold rounded-lg transition-colors border border-teal-200"
                                              >
                                                 Book Follow-up
                                             </button>
                                         </div>
                                     ))}
                                 </div>
                             </div>
                        )}

                        {/* Registration / Details Form */}
                        {(searchStatus === 'not-found' || searchStatus === 'found') && (
                            <div className="animate-in fade-in slide-in-from-top-4 space-y-6">
                                {/* Patient ID for existing patients */}
                                {searchStatus === 'found' && searchedPatient?.id && (
                                    <input type="hidden" name="patientId" value={searchedPatient.id} />
                                )}

                                {/* Phone Input - always visible, hidden if patient found */}
                                {searchStatus === 'found' ? (
                                     <input type="hidden" name="phone" value={searchedPatient?.phone || ''} />
                                ) : (
                                    <div>
                                         <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number <span className="text-red-500">*</span></label>
                                         <div className="relative">
                                            <input
                                                name="phone"
                                                type="tel"
                                                required
                                                defaultValue={searchQuery.match(/^\d+$/) ? searchQuery : ''}
                                                placeholder="10 digit mobile number"
                                                pattern="[\d\s\-\+\(\)]{10,15}"
                                                title="Enter a valid 10-digit phone number (spaces, dashes, +91 are allowed)"
                                                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all pl-12 tracking-widest font-medium"
                                            />
                                            <span className="absolute left-4 top-3.5 text-gray-400 font-medium">+91</span>
                                         </div>
                                         <p className="text-xs text-gray-500 mt-1 ml-1">You can enter with or without +91, spaces are OK</p>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Age <span className="text-red-500">*</span></label>
                                    <input
                                        name="age"
                                        type="number"
                                        required
                                        min="0"
                                        max="120"
                                        defaultValue={searchedPatient?.age || ''}
                                        key={searchedPatient?.age ? `age-${searchedPatient.id}` : 'age-new'}
                                        placeholder="e.g. 34"
                                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender <span className="text-red-500">*</span></label>
                                    {searchStatus === 'found' ? (
                                        <div className="px-4 py-3 bg-gray-100 border border-gray-300 rounded-xl text-gray-700 font-medium">
                                            {searchedPatient?.gender || 'Not specified'}
                                            <input type="hidden" name="gender" value={searchedPatient?.gender || ''} />
                                        </div>
                                    ) : (
                                        <div className="flex gap-6 mt-2">
                                             {['Male', 'Female', 'Other'].map((g) => (
                                                <label key={g} className="flex items-center space-x-2 cursor-pointer group">
                                                  <div className="relative flex items-center justify-center">
                                                    <input
                                                        type="radio"
                                                        name="gender"
                                                        value={g}
                                                        required
                                                        defaultChecked={searchedPatient?.gender === g}
                                                        className="appearance-none w-5 h-5 border-2 border-gray-300 rounded-full checked:border-teal-600 checked:border-[6px] transition-all duration-200 cursor-pointer"
                                                    />
                                                  </div>
                                                  <span className="text-gray-700 font-medium group-hover:text-teal-700 transition-colors">{g}</span>
                                                </label>
                                             ))}
                                        </div>
                                    )}
                                </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name <span className="text-red-500">*</span></label>
                                        {searchStatus === 'found' ? (
                                            <div className="px-4 py-3 bg-gray-100 border border-gray-300 rounded-xl text-gray-700 font-medium">
                                                {searchedPatient?.name || 'Unknown'}
                                                <input type="hidden" name="name" value={searchedPatient?.name || ''} />
                                            </div>
                                        ) : (
                                            <input
                                                name="name"
                                                type="text"
                                                required
                                                defaultValue={searchedPatient?.name || (isNaN(Number(searchQuery)) ? searchQuery : '')}
                                                key={searchedPatient?.name ? `name-${searchedPatient.id}` : 'name-new'}
                                                placeholder="Patient Name"
                                                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                            />
                                        )}
                                    </div>
                                     <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Email <span className="text-gray-400 font-normal">(Optional)</span></label>
                                        <input
                                            name="email"
                                            type="email"
                                            defaultValue={searchedPatient?.email || ''}
                                            key={searchedPatient?.email ? `email-${searchedPatient.id}` : 'email-new'}
                                            placeholder="patient@example.com"
                                            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Current Address</label>
                                    <textarea name="address" rows={2} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"></textarea>
                                </div>

                                 <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Complaint / Reason for Visit <span className="text-red-500">*</span></label>
                                    <textarea name="complaint" required rows={3} placeholder="Describe main symptoms or reason for visit..." className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"                        ></textarea>
                                </div>

                                {/* Appointment Date & Time Selection */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Appointment Date <span className="text-red-500">*</span></label>
                                        <input
                                            name="appointmentDate"
                                            type="date"
                                            required
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Time <span className="text-red-500">*</span></label>
                                        <input
                                            name="appointmentTime"
                                            type="time"
                                            required
                                            step="60"
                                            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Visit Type Selection */}
                                <div>
                                     <label className="block text-sm font-medium text-gray-700 mb-2">Visit Type</label>
                                     <div className="flex gap-4">
                                         <label className="flex items-center space-x-2 cursor-pointer">
                                             <input
                                                 type="radio"
                                                 name="visitType"
                                                 value="OPD"
                                                 defaultChecked={settings.defaultVisitType === 'OPD'}
                                                 className="text-teal-600 focus:ring-teal-500"
                                             />
                                             <span className="text-gray-900 font-medium">OPD</span>
                                         </label>
                                         <label className="flex items-center space-x-2 cursor-pointer">
                                             <input
                                                 type="radio"
                                                 name="visitType"
                                                 value="IPD"
                                                 defaultChecked={settings.defaultVisitType === 'IPD'}
                                                 className="text-teal-600 focus:ring-teal-500"
                                             />
                                             <span className="text-gray-900 font-medium">IPD</span>
                                         </label>
                                     </div>
                                </div>

                                <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                                    <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50">Cancel</button>
                                    <button
                                        type="submit"
                                        disabled={isPending}
                                        className="px-6 py-2.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 shadow-lg shadow-teal-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                    >
                                        {isPending ? 'Processing...' : (searchStatus === 'found' ? 'Book Visit' : 'Book Visit')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {state.message && !state.success && (
                            <p className="text-red-500 text-sm text-center font-medium">{state.message}</p>
                        )}
                    </form>
                )}
            </div>
        </>
    );
}

function AppointmentModal({
    isOpen,
    onClose,
    onSuccess,
    prefilledPatient,
    editingAppointment,
    defaultDate,
    defaultTime
}: {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    prefilledPatient: PrefilledPatient | null;
    editingAppointment?: EditingAppointment | null;
    defaultDate?: string;
    defaultTime?: string;
}) {
    // Always call hooks at the top level
    const [bookingState, bookingAction, isBookingPending] = useActionState(bookAppointment, initialBookingState);
    const [rescheduleState, rescheduleAction, isReschedulePending] = useActionState(rescheduleAppointmentAction, initialBookingState);

    // Determine Mode
    const isReschedule = !!editingAppointment;

    // Select relevant state/action based on mode
    const currentAction = isReschedule ? rescheduleAction : bookingAction;
    const currentState = isReschedule ? rescheduleState : bookingState;
    const currentPending = isReschedule ? isReschedulePending : isBookingPending;

    // Effect to close on success
    React.useEffect(() => {
        if (currentState.success) {
             onClose();
             onSuccess();
        }
    }, [currentState.success, onClose, onSuccess]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="text-xl font-bold text-gray-900">{isReschedule ? 'Reschedule Appointment' : 'Book Appointment'}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
                </div>
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    <form className="space-y-4" action={currentAction}>
                        {isReschedule && editingAppointment && (
                            <input type="hidden" name="appointmentId" value={editingAppointment.id} />
                        )}
                        {!isReschedule && prefilledPatient?.id && (
                            <input type="hidden" name="patientId" value={prefilledPatient.id} />
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Patient Name</label>
                            <input
                                name="patientName"
                                type="text"
                                defaultValue={prefilledPatient?.name || ''}
                                readOnly={isReschedule} // Lock name in reschedule mode
                                className={`w-full border border-gray-300 rounded-lg px-4 py-3 bg-gray-50 text-gray-700 font-medium focus:ring-0 ${isReschedule ? 'cursor-not-allowed opacity-75' : ''}`}
                                placeholder="Patient Name"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    name="date"
                                    type="date"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                    // Default to editing date or today
                                    defaultValue={editingAppointment?.date ? getSafeDateValue(editingAppointment.date) : (defaultDate || getSafeDateValue())}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                                <input
                                    name="time"
                                    type="time"
                                    step="60"
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                    defaultValue={editingAppointment?.date ? getSafeTimeValue(editingAppointment.date) : (defaultTime || getSafeTimeValue())}
                                    required
                                />
                            </div>
                        </div>
                        {!isReschedule && (
                            <>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Doctor</label>
                            <select name="doctor" className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all">
                                <option value="Dr. Sarah Smith">Dr. Sarah Smith</option>
                                <option value="Dr. John Doe">Dr. John Doe</option>
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select name="type" className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all">
                                <option value="Consultation">Consultation</option>
                                <option value="Follow-up">Follow-up</option>
                                <option value="General Checkup">General Checkup</option>
                            </select>
                        </div>
                            </>
                        )}
                        <button
                            type="submit"
                            disabled={currentPending}
                            className="w-full bg-teal-600 text-white font-bold py-3.5 rounded-xl hover:bg-teal-700 transition-colors shadow-lg shadow-teal-100 mt-2 disabled:opacity-70"
                        >
                            {currentPending ? 'Processing...' : (isReschedule ? 'Reschedule' : 'Confirm Booking')}
                        </button>
                        {currentState.message && !currentState.success && (
                            <p className="text-red-500 text-sm text-center">{currentState.message}</p>
                        )}
                    </form>
                </div>
            </div>
        </div>
    )
}
