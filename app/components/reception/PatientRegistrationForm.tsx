'use client';

import React, { useState, useActionState } from 'react';
import { createPatientAndCasepaper, searchPatient, type ActionState as PatientActionState } from '../../actions/patient';
import type { PatientSearchResult, SearchStatus } from '../../types';
import { getSafeDateValue } from '../../utils/date-helpers';

const initialState: PatientActionState = {
    success: false,
    message: '',
};

interface PatientRegistrationFormProps {
    settings: { defaultVisitType: string };
    onClose: (shouldRefresh?: boolean) => void;
}

export default function PatientRegistrationForm({
    settings,
    onClose
}: PatientRegistrationFormProps) {
    const [state, formAction, isPending] = useActionState(createPatientAndCasepaper, initialState);

    // Time Validation State
    const [selectedDateVal, setSelectedDateVal] = useState(getSafeDateValue());
    const [selectedHour, setSelectedHour] = useState(new Date().getHours().toString().padStart(2, '0'));

    // Check if selected date is today to apply time restrictions
    const isToday = selectedDateVal === getSafeDateValue();
    const currentHour = new Date().getHours();
    const currentMinute = new Date().getMinutes();

    // Local ephemeral state for search
    const [searchQuery, setSearchQuery] = useState('');
    const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle');
    const [searchResults, setSearchResults] = useState<PatientSearchResult[]>([]);
    const [searchedPatient, setSearchedPatient] = useState<PatientSearchResult['patient'] | null>(null);
    const [searchedCasepapers, setSearchedCasepapers] = useState<PatientSearchResult['casepapers']>([]);

    // Debounced search effect with abort controller to prevent race conditions
    React.useEffect(() => {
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
                <button onClick={() => onClose()} className="text-gray-400 hover:text-gray-600 transition-colors">
                    <span className="sr-only">Close</span>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar">
                {state.success ? (
                    <div className="text-center py-8">
                        <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                        </div>
                        <h4 className="text-2xl font-bold text-gray-900 mb-2">
                            Appointment Booked Successfully
                        </h4>
                        <p className="text-gray-600 mb-6">
                            Appointment scheduled for <span className="font-bold text-gray-900">{state.data?.patientName}</span>
                        </p>

                        <div className="bg-teal-50 border border-teal-100 rounded-xl p-6 max-w-sm mx-auto mb-8">
                            <p className="text-sm text-teal-600 uppercase font-semibold tracking-wide mb-1">Appointment Details</p>
                            <p className="text-lg font-medium text-teal-800">
                                {state.data?.appointmentDate} at {state.data?.appointmentTime}
                            </p>
                            <p className="text-sm text-teal-600 mt-1">
                                {state.data?.doctor} - {state.data?.appointmentType}
                            </p>
                        </div>

                        <div className="flex justify-center">
                            <button onClick={() => onClose(true)} className="px-6 py-2.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 shadow-lg shadow-teal-200">
                                Done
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
                                    autoFocus
                                    placeholder="Search by Name or Phone (min 3 chars)..."
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all pl-12 font-medium"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <span className="absolute left-4 top-3.5 text-gray-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                                    </svg>
                                </span>

                                {searchStatus === 'searching' && (
                                    <div className="absolute right-4 top-3.5">
                                        <svg className="animate-spin h-5 w-5 text-teal-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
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
                                    {searchResults.map((res) => (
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
                                            <svg className="w-5 h-5 text-gray-300 group-hover:text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                                            </svg>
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
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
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
                                            <span className="shrink-0 px-3 py-1.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-lg">
                                                Fill form below to book
                                            </span>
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
                                    <textarea name="complaint" required rows={3} placeholder="Describe main symptoms or reason for visit..." className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"></textarea>
                                </div>

                                {/* Appointment Date & Time Selection */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Appointment Date <span className="text-red-500">*</span></label>
                                        <input
                                            name="appointmentDate"
                                            type="date"
                                            required
                                            defaultValue={getSafeDateValue()}
                                            min={getSafeDateValue()}
                                            onChange={(e) => setSelectedDateVal(e.target.value)}
                                            onClick={(e) => e.currentTarget.showPicker()}
                                            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Time <span className="text-red-500">*</span></label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <select
                                                name="appointmentHour"
                                                required
                                                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all bg-white"
                                                defaultValue={new Date().getHours().toString().padStart(2, '0')}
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
                                                name="appointmentMinute"
                                                required
                                                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all bg-white"
                                                defaultValue="00"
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

                                {/* Doctor and Appointment Type Selection */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Doctor</label>
                                        <select
                                            name="doctor"
                                            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all bg-white"
                                        >
                                            <option value="Dr. Sarah Smith">Dr. Sarah Smith</option>
                                            <option value="Dr. John Doe">Dr. John Doe</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                                        <select
                                            name="appointmentType"
                                            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all bg-white"
                                        >
                                            <option value="Consultation">Consultation</option>
                                            <option value="Follow-up">Follow-up</option>
                                            <option value="General Checkup">General Checkup</option>
                                            <option value="Emergency">Emergency</option>
                                        </select>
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
                                    <button type="button" onClick={() => onClose()} className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50">Cancel</button>
                                    <button
                                        type="submit"
                                        disabled={isPending}
                                        className="px-6 py-2.5 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 shadow-lg shadow-teal-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                    >
                                        {isPending ? 'Processing...' : 'Book Visit'}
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
