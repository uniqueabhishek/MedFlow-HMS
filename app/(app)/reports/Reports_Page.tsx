'use client';

import React from 'react';
import Link from 'next/link';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

export default function ReportsPageContent() {
  const [activeTab, setActiveTab] = React.useState('overview');

  // Mock Data
  const appointmentData = [
    { name: 'Mon', appointments: 15 },
    { name: 'Tue', appointments: 22 },
    { name: 'Wed', appointments: 30 },
    { name: 'Thu', appointments: 25 },
    { name: 'Fri', appointments: 18 },
    { name: 'Sat', appointments: 10 },
    { name: 'Sun', appointments: 5 },
  ];

  const revenueData = [
    { name: 'Week 1', revenue: 12000 },
    { name: 'Week 2', revenue: 19000 },
    { name: 'Week 3', revenue: 15000 },
    { name: 'Week 4', revenue: 22000 },
  ];

  const diagnosisData = [
    { name: 'Fever', value: 400 },
    { name: 'Cold', value: 300 },
    { name: 'Allergy', value: 300 },
    { name: 'Injury', value: 200 },
  ];

  const doctorPerformanceData = [
    { name: 'Dr. Smith', patients: 120 },
    { name: 'Dr. Johnson', patients: 98 },
    { name: 'Dr. Wilson', patients: 86 },
    { name: 'Dr. Brown', patients: 65 },
  ];

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042'];

  return (
    <>
    {/* Navigation */}
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                    <div className="flex-shrink-0">
                        <h1 className="text-2xl font-bold text-purple-600">MedFlow</h1>
                    </div>
                    <div className="hidden md:block ml-10">
                        <div className="flex items-baseline space-x-4">
                            <Link href="/" className="text-gray-600 hover:text-purple-600 transition-colors">Dashboard</Link>
                            <Link href="/doctor" className="text-gray-600 hover:text-purple-600 transition-colors">Doctor Dashboard</Link>
                            <Link href="/reception" className="text-gray-600 hover:text-purple-600 transition-colors">Reception</Link>
                            <Link href="/reports" className="text-purple-600 font-medium border-b-2 border-purple-600 pb-1">Reports</Link>
                        </div>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center text-sm text-gray-600">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                        Analytics Engine - Online
                    </div>
                    <button className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors shadow-md hover:shadow-lg">
                        Export All
                    </button>
                </div>
            </div>
        </div>
    </nav>

    {/* Reports Header */}
    <header className="reports-header text-white py-8 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold mb-2">Reports & Analytics</h2>
                    <p className="text-purple-100/90 text-lg">Comprehensive insights into your clinic operations</p>
                </div>
                <div className="text-right bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/20">
                    <div className="text-3xl font-bold mb-1" id="totalRecords">1,247</div>
                    <div className="text-purple-100 text-sm font-medium">Total Records Processed</div>
                </div>
            </div>
        </div>
    </header>

    {/* Main Content */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-50/50 min-h-screen">
        {/* Tab Navigation */}
        <div className="mb-8">
            <div className="flex space-x-1 bg-white rounded-xl p-1.5 shadow-sm border border-gray-200 inline-flex">
                {['overview', 'patients', 'casepapers', 'analytics'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab ? 'bg-purple-100 text-purple-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>
        </div>

        {/* Overview Tab Content */}
        {activeTab === 'overview' && (
            <div className="space-y-8 animate-fadeIn">
                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="metric-card group hover:-translate-y-1 transition-transform duration-300">
                        <div className="metric-value text-purple-600" id="totalPatientsMetric">1,247</div>
                        <div className="metric-label">Total Patients</div>
                        <div className="metric-change positive bg-green-50 text-green-700 px-2 py-1 rounded-md text-xs font-semibold mt-2 inline-block">↑ 12% this month</div>
                    </div>
                    <div className="metric-card group hover:-translate-y-1 transition-transform duration-300">
                        <div className="metric-value text-blue-600" id="totalAppointmentsMetric">3,456</div>
                        <div className="metric-label">Total Appointments</div>
                        <div className="metric-change positive bg-green-50 text-green-700 px-2 py-1 rounded-md text-xs font-semibold mt-2 inline-block">↑ 8% this month</div>
                    </div>
                    <div className="metric-card group hover:-translate-y-1 transition-transform duration-300">
                        <div className="metric-value text-green-600" id="totalRevenueMetric">₹12.4L</div>
                        <div className="metric-label">Total Revenue</div>
                        <div className="metric-change positive bg-green-50 text-green-700 px-2 py-1 rounded-md text-xs font-semibold mt-2 inline-block">↑ 15% this month</div>
                    </div>
                    <div className="metric-card group hover:-translate-y-1 transition-transform duration-300">
                        <div className="metric-value text-orange-600" id="avgConsultationMetric">18 min</div>
                        <div className="metric-label">Avg Consultation</div>
                        <div className="metric-change negative bg-red-50 text-red-700 px-2 py-1 rounded-md text-xs font-semibold mt-2 inline-block">↓ 2 min this month</div>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="chart-container">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                            <span className="w-1.5 h-6 bg-purple-500 rounded-full mr-3"></span>
                            Appointment Trends
                        </h3>
                        <div className="w-full h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={appointmentData}>
                                    <defs>
                                        <linearGradient id="colorAppointments" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0"/>
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                                    <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                    <Area type="monotone" dataKey="appointments" stroke="#8884d8" fillOpacity={1} fill="url(#colorAppointments)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="chart-container">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                            <span className="w-1.5 h-6 bg-green-500 rounded-full mr-3"></span>
                            Revenue Analysis
                        </h3>
                        <div className="w-full h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={revenueData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0"/>
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                                    <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                    <Bar dataKey="revenue" fill="#4ade80" radius={[4, 4, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Additional Analysis */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="chart-container">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                            <span className="w-1.5 h-6 bg-orange-500 rounded-full mr-3"></span>
                            Common Diagnoses
                        </h3>
                        <div className="w-full h-80">
                             <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={diagnosisData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {diagnosisData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                    <Legend verticalAlign="bottom" height={36}/>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                     <div className="chart-container">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                            <span className="w-1.5 h-6 bg-blue-500 rounded-full mr-3"></span>
                            Doctor Performance
                        </h3>
                        <div className="w-full h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart layout="vertical" data={doctorPerformanceData} margin={{top: 5, right: 30, left: 20, bottom: 5}}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0"/>
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 13, fontWeight: 500}} width={100} />
                                    <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                    <Bar dataKey="patients" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Placeholder for other tabs */}
        {activeTab !== 'overview' && (
             <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Under Construction</h3>
                <p className="text-gray-500">The {activeTab} module is currently being optimized for better performance.</p>
                <button onClick={() => setActiveTab('overview')} className="mt-6 text-purple-600 hover:text-purple-700 font-medium hover:underline">
                    Return to Overview
                </button>
             </div>
        )}
    </div>
    </>
  );
}
