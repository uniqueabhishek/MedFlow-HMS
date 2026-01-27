'use client';

import React, { useActionState } from 'react';
import { updateClinicSettings } from '@/app/actions/settings';
import Navbar from '@/app/components/Navbar';

// Initial state for the action
const initialState = {
  success: false,
  message: '',
};

export default function SettingsPage() {
  const [state, formAction, isPending] = useActionState(updateClinicSettings, initialState);

  return (
    <>
    <Navbar
        variant="gray"
        userStatus={
            <div className="flex items-center text-sm text-gray-600">
                <span className="w-2 h-2 bg-gray-500 rounded-full mr-2"></span>
                Admin - Online
            </div>
        }
    />
    <div className="min-h-screen bg-gray-50/50 p-6 lg:p-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 font-serif">Admin Panel</h1>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
             <h2 className="text-lg font-bold text-gray-800">Clinic Settings</h2>
             <p className="text-sm text-gray-500">Manage your clinic's default preferences.</p>
          </div>

          <div className="p-8">
            <form action={formAction} className="space-y-8">

                {/* Default Visit Type */}
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">Default Visit Type</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="relative flex items-center p-4 border rounded-xl hover:bg-gray-50 cursor-pointer group">
                             <input type="radio" name="defaultVisitType" value="OPD" defaultChecked className="h-5 w-5 text-teal-600 border-gray-300 focus:ring-teal-500" />
                             <div className="ml-3">
                                <span className="block text-sm font-bold text-gray-900">OPD (Out-Patient)</span>
                                <span className="block text-xs text-gray-500 mt-1">For regular check-ups and daily visits.</span>
                             </div>
                        </label>
                        <label className="relative flex items-center p-4 border rounded-xl hover:bg-gray-50 cursor-pointer group">
                             <input type="radio" name="defaultVisitType" value="IPD" className="h-5 w-5 text-teal-600 border-gray-300 focus:ring-teal-500" />
                             <div className="ml-3">
                                <span className="block text-sm font-bold text-gray-900">IPD (In-Patient)</span>
                                <span className="block text-xs text-gray-500 mt-1">For admitted patients and long-term care.</span>
                             </div>
                        </label>
                    </div>
                </div>

                {state.message && (
                    <div className={`p-4 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-2 ${state.success ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                        {state.message}
                    </div>
                )}

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={isPending}
                        className="px-8 py-3 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 shadow-lg shadow-teal-200 transition-all disabled:opacity-50"
                    >
                        {isPending ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
