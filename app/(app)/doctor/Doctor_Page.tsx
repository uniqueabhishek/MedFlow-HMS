'use client';

import React from 'react';
import Link from 'next/link';

export default function DoctorPageContent() {
  return (
    <>
    {/* Navigation */}
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                    <div className="flex-shrink-0">
                        <h1 className="text-2xl font-bold text-blue-600">MedFlow</h1>
                    </div>
                    <div className="hidden md:block ml-10">
                        <div className="flex items-baseline space-x-4">
                            <Link href="/" className="text-gray-600 hover:text-blue-600 transition-colors">Dashboard</Link>
                            <Link href="/doctor" className="text-blue-600 font-medium">Doctor Dashboard</Link>
                            <Link href="/reception" className="text-gray-600 hover:text-blue-600 transition-colors">Reception</Link>
                            <Link href="/reports" className="text-gray-600 hover:text-blue-600 transition-colors">Reports</Link>
                        </div>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center text-sm text-gray-600">
                        <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                        Dr. Smith - Online
                    </div>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                        Profile
                    </button>
                </div>
            </div>
        </div>
    </nav>

    {/* Doctor Header */}
    <header className="doctor-header text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold mb-2">Dr. Sarah Smith</h2>
                    <p className="text-blue-100">General Physician • 15 years experience</p>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold mb-1" id="todayCount">12</div>
                    <div className="text-blue-100">Today's Appointments</div>
                </div>
            </div>
        </div>
    </header>

    {/* Main Content */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Appointments List */}
            <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-semibold text-gray-900">Today's Appointments</h3>
                            <div className="flex space-x-2">
                                <button className="filter-btn active px-3 py-1 rounded-lg text-sm font-medium bg-blue-100 text-blue-700" data-filter="all">
                                    All
                                </button>
                                <button className="filter-btn px-3 py-1 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100" data-filter="waiting">
                                    Waiting
                                </button>
                                <button className="filter-btn px-3 py-1 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100" data-filter="completed">
                                    Completed
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Complaint</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="appointmentsTable" className="bg-white divide-y divide-gray-200">
                                <tr>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">09:00 AM</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                                JD
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">John Doe</div>
                                                <div className="text-sm text-gray-500">M / 45</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">45</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">Fever & Body ache</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                            Completed
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button className="text-blue-600 hover:text-blue-900 mr-3">View</button>
                                        <button className="text-blue-600 hover:text-blue-900">Print</button>
                                    </td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">09:30 AM</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                                                RK
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">Rahul Kumar</div>
                                                <div className="text-sm text-gray-500">M / 28</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">28</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">Migraine</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                            Waiting
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button className="text-blue-600 hover:text-blue-900 mr-3">Casepaper</button>
                                    </td>
                                </tr>
                                <tr>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">10:00 AM</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">
                                                PS
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">Priya Sharma</div>
                                                <div className="text-sm text-gray-500">F / 32</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">32</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">Regular Checkup</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                            In Progress
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button className="text-blue-600 hover:text-blue-900">Details</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Quick Actions & Stats */}
            <div className="space-y-6">
                {/* Quick Actions */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                        <button id="newCasepaperBtn" className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                            </svg>
                            New Casepaper
                        </button>
                        <button className="w-full bg-green-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            View Prescriptions
                        </button>
                        <button className="w-full bg-purple-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors flex items-center justify-center">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                            Schedule Follow-up
                        </button>
                    </div>
                </div>

                {/* Today's Stats */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Stats</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Completed</span>
                            <span className="font-semibold text-green-600" id="completedCount">8</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">In Progress</span>
                            <span className="font-semibold text-blue-600" id="inProgressCount">2</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Waiting</span>
                            <span className="font-semibold text-yellow-600" id="waitingCount">2</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Avg. Consultation</span>
                            <span className="font-semibold text-gray-900" id="avgConsultation">15 min</span>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                    <div className="space-y-3" id="recentActivity">
                        <div className="flex items-start">
                            <div className="h-2 w-2 mt-2 rounded-full bg-green-500 mr-2"></div>
                            <div>
                                <p className="text-sm text-gray-900">Completed consultation for <span className="font-medium">John Doe</span></p>
                                <p className="text-xs text-gray-500">2 mins ago</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="h-2 w-2 mt-2 rounded-full bg-blue-500 mr-2"></div>
                            <div>
                                <p className="text-sm text-gray-900">New appointment scheduled</p>
                                <p className="text-xs text-gray-500">15 mins ago</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="h-2 w-2 mt-2 rounded-full bg-purple-500 mr-2"></div>
                            <div>
                                <p className="text-sm text-gray-900">Prescription updated for <span className="font-medium">Sarah Lee</span></p>
                                <p className="text-xs text-gray-500">1 hour ago</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    {/* Patient Details Sidebar and Modals handled by page logic or components would go here.
        For now key modals are kept in the page structure.
    */}
    </>
  );
}
