'use client';

import React from 'react';

export type TabType = 'schedule' | 'calendar' | 'patients' | 'billing';

interface TabNavigationProps {
    activeTab: TabType;
    onTabChange: (tab: TabType) => void;
}

const TAB_LABELS: Record<TabType, string> = {
    schedule: "Today's Schedule",
    calendar: 'Appointment Calendar',
    patients: 'Patient Management',
    billing: 'Billing & Payments'
};

const TABS: TabType[] = ['schedule', 'calendar', 'patients', 'billing'];

export default function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
    return (
        <div className="mb-8">
            <div className="flex flex-wrap gap-2 md:space-x-1 md:flex-nowrap bg-white rounded-xl p-1.5 shadow-sm border border-gray-200">
                {TABS.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => onTabChange(tab)}
                        className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 capitalize ${
                            activeTab === tab
                                ? 'bg-teal-100 text-teal-800 shadow-sm'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        {TAB_LABELS[tab]}
                    </button>
                ))}
            </div>
        </div>
    );
}
