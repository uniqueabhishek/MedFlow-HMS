'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavbarProps {
  variant: 'blue' | 'teal' | 'purple' | 'gray';
  userStatus: React.ReactNode;
  actions?: React.ReactNode;
}

export default function Navbar({ variant, userStatus, actions }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const themeColors = {
    blue: {
      text: 'text-blue-600',
      bg: 'bg-blue-50',
      hoverText: 'hover:text-blue-600',
      border: 'border-blue-100',
    },
    teal: {
      text: 'text-teal-600',
      bg: 'bg-teal-50',
      hoverText: 'hover:text-teal-600',
      border: 'border-teal-100',
    },
    purple: {
      text: 'text-purple-600',
      bg: 'bg-purple-50',
      hoverText: 'hover:text-purple-600',
      border: 'border-purple-100',
    },
    gray: {
      text: 'text-gray-600',
      bg: 'bg-gray-100',
      hoverText: 'hover:text-gray-900',
      border: 'border-gray-200',
    }
  };

  const currentTheme = themeColors[variant];

  const links = [
    { name: 'Doctor Dashboard', href: '/doctor', activeColor: 'blue' },
    { name: 'Reception', href: '/reception', activeColor: 'teal' },
    { name: 'Reports', href: '/reports', activeColor: 'purple' },
    { name: 'Admin', href: '/admin', activeColor: 'gray' }, // Admin usually gray or specific
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className={`text-2xl font-bold ${currentTheme.text}`}>MedFlow</h1>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                {links.map((link) => {
                   const isActive = pathname === link.href;
                   // Logic: If on the specific page, use the theme color. Else gray.
                   // The original code hardcoded specific active styles per page.
                   // We will use the current 'variant' to determine the "Active" feel or just highlight the current path.

                   let linkClass = "px-3 py-2 rounded-md text-sm font-medium transition-colors ";
                   if (isActive) {
                       // Active state
                       linkClass += `${currentTheme.bg} ${currentTheme.text}`;
                   } else {
                       // Inactive state
                       linkClass += `text-gray-600 ${currentTheme.hoverText}`;
                   }

                   return (
                    <Link key={link.name} href={link.href} className={linkClass}>
                      {link.name}
                    </Link>
                   );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
             {/* Desktop Right Side (User Status + Actions) */}
             <div className="hidden md:flex items-center space-x-4">
                 <div className="flex items-center text-sm text-gray-600">
                    {userStatus}
                 </div>
                 {actions}
             </div>

             {/* Mobile Menu Button */}
             <div className="md:hidden flex items-center">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
                >
                  <span className="sr-only">Open main menu</span>
                  {isMobileMenuOpen ? (
                    <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  )}
                </button>
             </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
             {links.map((link) => {
                 const isActive = pathname === link.href;
                 let linkClass = "block px-3 py-2 rounded-md text-base font-medium ";
                 if (isActive) {
                     linkClass += `${currentTheme.bg} ${currentTheme.text}`;
                 } else {
                     linkClass += `text-gray-700 hover:bg-gray-50 ${currentTheme.hoverText}`;
                 }
                 return (
                    <Link
                        key={link.name}
                        href={link.href}
                        className={linkClass}
                        onClick={() => setIsMobileMenuOpen(false)}
                    >
                        {link.name}
                    </Link>
                 );
             })}
          </div>
          <div className="pt-4 pb-4 border-t border-gray-200">
              <div className="flex items-center px-5 space-x-3">
                  {userStatus}
              </div>
              <div className="mt-3 px-2 space-y-1">
                  {actions}
              </div>
          </div>
        </div>
      )}
    </nav>
  );
}
