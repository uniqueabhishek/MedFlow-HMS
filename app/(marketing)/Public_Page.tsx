'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Typed from 'typed.js';

const CountUp = ({ end, duration = 2000, prefix = '', suffix = '' }: { end: number, duration?: number, prefix?: string, suffix?: string }) => {
  const [count, setCount] = useState(0);
  const countRef = useRef(null);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);

      // Easing function (easeOutExpo)
      const ease = (t: number) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

      setCount(Math.floor(end * ease(percentage)));

      if (progress < duration) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animationFrame = requestAnimationFrame(animate);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (countRef.current) {
      observer.observe(countRef.current);
    }

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      observer.disconnect();
    };
  }, [end, duration]);

  return <span ref={countRef}>{prefix}{count.toLocaleString()}{suffix}</span>;
};

export default function PublicPageContent() {
  const el = useRef(null);
  const [showInstall, setShowInstall] = useState(true);
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    const typed = new Typed(el.current, {
      strings: ['Clinics', 'Patients', 'Operations', 'Healthcare'],
      typeSpeed: 60,
      backSpeed: 60,
      loop: true,
      showCursor: true,
      cursorChar: '|'
    });

    return () => {
      typed.destroy();
    };
  }, []);

  return (
    <>

      <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center">
        <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl shadow-blue-900/10 rounded-full px-6 py-3 flex items-center gap-8 max-w-4xl mx-auto w-full justify-between transition-all hover:bg-white/90">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-teal-400 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-500/20 ring-2 ring-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight">MedFlow</span>
            </div>

            <div className="hidden md:flex items-center space-x-1 bg-gray-100/50 p-1.5 rounded-full border border-gray-100/50 backdrop-blur-md">
              {[
                { name: 'Doctor Dashboard', path: '#doctor-section', style: 'bg-blue-100 text-gray-900 hover:bg-blue-200 transition-colors' },
                { name: 'Reception', path: '#reception-section', style: 'bg-teal-100 text-gray-900 hover:bg-teal-200 transition-colors' },
                { name: 'Reports', path: '#reports-section', style: 'bg-purple-100 text-gray-900 hover:bg-purple-200 transition-colors' }
              ].map((item) => (
                <a key={item.name} href={item.path}
                   className={`px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300 relative group ${item.style}`}>
                  {item.name}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3">

              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50/50 rounded-full border border-green-100/50 backdrop-blur-sm ml-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-xs font-bold text-green-700 tracking-wide uppercase">
                  Online • {mounted ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                </span>
              </div>
            </div>
        </div>
      </nav>

      <div className="relative min-h-screen bg-[#F8FAFC] overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
        {/* Animated Medical Background */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
            {/* Medical Crosses */}
            <div className="absolute top-[10%] left-[5%] opacity-[0.03] animate-float">
                <svg width="300" height="300" viewBox="0 0 24 24" fill="currentColor" className="text-indigo-900"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
            </div>
            <div className="absolute top-[40%] right-[5%] opacity-[0.03] animate-float animation-delay-2000">
                <svg width="250" height="250" viewBox="0 0 24 24" fill="currentColor" className="text-emerald-900"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
            </div>
            {/* DNA Helix Abstract */}
            <div className="absolute -bottom-[10%] left-[20%] opacity-[0.04] animate-blob filter blur-sm">
                 <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-rose-900">
                     <path d="M7 21c-3.5 0-4-3.5-4-3.5M17 21c3.5 0 4-3.5 4-3.5M4 3.5s.5-3.5 4-3.5M20 3.5s-.5-3.5-4-3.5M4 7l16 10M20 7L4 17"/>
                 </svg>
            </div>
             {/* Pills */}
            <div className="absolute top-[20%] right-[30%] opacity-[0.03] animate-float animation-delay-4000 transform rotate-45">
                 <svg width="150" height="150" viewBox="0 0 24 24" fill="currentColor" className="text-slate-900">
                     <path d="M18.8 17.6L16 20.4C14.4 22 11.9 22 10.3 20.4L3.6 13.7C2 12.1 2 9.6 3.6 8L6.4 5.2"/>
                     <path d="M12.9 6.5L16.2 3.2C17.8 1.6 20.3 1.6 21.9 3.2L20.8 4.3L19.7 5.4L20.8 6.5L17.5 9.8"/>
                </svg>
            </div>
        </div>

        <main className="relative z-10 pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-24 max-w-7xl mx-auto">
            <div className="text-left animate-slideUp">
              <h1 className="text-6xl md:text-7xl font-bold text-gray-900 tracking-tight mb-8">
                Empowering <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-500 to-teal-400 animate-gradient-x">
                  <span ref={el}></span>
                </span>
              </h1>
              <p className="text-xl text-slate-500 max-w-2xl leading-relaxed font-medium mb-8">
                The all-in-one platform for modern healthcare providers. <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-500 font-semibold">Efficiency, accuracy, and care</span> combined in one beautiful interface.
              </p>
            </div>

            {/* Login Form */}
            <div className="relative z-10 animate-slideUp animation-delay-200">
               <div className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 border border-slate-100 p-8 md:p-10 max-w-md mx-auto lg:mx-0 lg:ml-auto">
                  <div className="flex justify-center mb-6">
                      <div className="w-12 h-12 bg-gradient-to-tr from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                      </div>
                  </div>
                  <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">Welcome Back</h2>
                  <p className="text-center text-slate-500 mb-8 font-medium">Sign in to access your dashboard</p>

                  <form className="space-y-5">
                      <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                          <input type="email" placeholder="doctor@medflow.com" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-600 placeholder:text-slate-400" />
                      </div>
                      <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                          <input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-600 placeholder:text-slate-400" />
                      </div>

                      <div className="flex items-center justify-between">
                          <label className="flex items-center cursor-pointer group">
                              <input type="checkbox" className="w-4 h-4 border-slate-300 rounded text-blue-600 focus:ring-blue-500/20 cursor-pointer" />
                              <span className="ml-2 text-sm text-slate-500 font-medium group-hover:text-slate-700 transition-colors">Remember me</span>
                          </label>
                          <a href="#" className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline">Forgot password?</a>
                      </div>

                      <button type="submit" className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transform hover:-translate-y-0.5 transition-all duration-200">
                          Sign In
                      </button>
                  </form>

                  <p className="mt-8 text-center text-sm font-medium text-slate-500">
                      Don't have an account? <Link href="/signup" className="text-blue-600 font-bold hover:text-blue-700 hover:underline">Sign up</Link>
                  </p>
               </div>

               {/* Decorative background elements behind form */}
               <div className="absolute -top-10 -right-10 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl -z-10 animate-blob"></div>
               <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-purple-400/20 rounded-full blur-3xl -z-10 animate-blob animation-delay-2000"></div>
            </div>
          </div>

          {/* Bento Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-24 auto-rows-[300px]">

            {/* Main Feature - Doctor */}
            {/* Main Feature - Doctor */}
            <div className="group md:col-span-2 relative bg-gradient-to-br from-blue-200/50 via-blue-100/50 to-indigo-200/50 backdrop-blur-xl rounded-[2.5rem] p-10 border border-blue-200 shadow-[0_8px_30px_rgb(59,130,246,0.1)] hover:shadow-[0_20px_40px_rgb(59,130,246,0.2)] transition-all duration-500 hover:scale-[1.02] overflow-hidden ring-1 ring-blue-300/50">
                <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-bl from-blue-400/10 to-transparent rounded-bl-[100%] transition-transform duration-700 group-hover:scale-110 blur-2xl"></div>
                <div className="relative z-10 h-full flex flex-col justify-between">
                    <div>
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-md shadow-blue-200/50 ring-4 ring-blue-50">
                             <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">Doctor's Suite</h2>
                        <p className="text-lg text-gray-500 max-w-md font-medium group-hover:text-blue-700/80 transition-colors">Comprehensive clinical tools for patient management, diagnosis, and prescription.</p>
                    </div>
                    <div className="flex items-center gap-4 pt-8">
                        <a href="#doctor-section" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm tracking-wide hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 flex items-center gap-2 group-hover:gap-3">
                            Discover More <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                        </a>
                    </div>
                </div>
            </div>

            {/* Side Feature - Reception */}
            {/* Side Feature - Reception */}
            <div className="group relative bg-gradient-to-br from-teal-200/50 via-teal-100/50 to-emerald-200/50 backdrop-blur-xl rounded-[2.5rem] p-10 border border-teal-200 shadow-[0_8px_30px_rgb(20,184,166,0.1)] hover:shadow-[0_20px_40px_rgb(20,184,166,0.2)] transition-all duration-500 hover:scale-[1.02] overflow-hidden flex flex-col justify-between ring-1 ring-teal-300/50">
                <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-gradient-to-bl from-teal-400/10 to-transparent rounded-bl-[100%] transition-transform duration-700 group-hover:scale-110 blur-2xl"></div>
                <div>
                     <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-teal-600 mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shadow-md shadow-teal-200/50 ring-4 ring-teal-50">
                         <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                     </div>
                     <h3 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">Front Desk</h3>
                     <p className="text-gray-500 truncate font-medium group-hover:text-teal-700/80 transition-colors">Appointments & Billing</p>
                </div>
                <a href="#reception-section" className="w-12 h-12 rounded-full border-2 border-teal-200 bg-white flex items-center justify-center text-teal-400 hover:bg-teal-500 hover:text-white hover:border-teal-500 transition-all ml-auto group-hover:scale-110 shadow-sm">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </a>
            </div>

            {/* Bottom Feature - Reports */}
            {/* Bottom Feature - Reports */}
            <div className="group relative bg-gradient-to-br from-purple-200/50 via-purple-100/50 to-fuchsia-200/50 backdrop-blur-xl rounded-[2.5rem] p-10 border border-purple-200 shadow-[0_8px_30px_rgb(168,85,247,0.1)] hover:shadow-[0_20px_40px_rgb(168,85,247,0.2)] transition-all duration-500 hover:scale-[1.02] overflow-hidden flex flex-col justify-between ring-1 ring-purple-300/50">
                <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-gradient-to-bl from-purple-400/10 to-transparent rounded-bl-[100%] transition-transform duration-700 group-hover:scale-110 blur-2xl"></div>
                 <div>
                     <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-purple-600 mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shadow-md shadow-purple-200/50 ring-4 ring-purple-50">
                         <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                     </div>
                     <h3 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">Analytics</h3>
                     <p className="text-gray-500 truncate font-medium group-hover:text-purple-700/80 transition-colors">Practice Insights</p>
                </div>
                <a href="#reports-section" className="w-12 h-12 rounded-full border-2 border-purple-200 bg-white flex items-center justify-center text-purple-400 hover:bg-purple-500 hover:text-white hover:border-purple-500 transition-all ml-auto group-hover:scale-110 shadow-sm">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </a>
            </div>

            {/* Live Stats Widget */}
             <div className="group md:col-span-2 relative bg-slate-900/95 rounded-[2.5rem] p-10 shadow-2xl shadow-indigo-900/20 text-white overflow-hidden ring-1 ring-white/10">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-b from-indigo-500/20 to-transparent rounded-full blur-3xl -mr-20 -mt-20"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between h-full gap-8">
                    <div>
                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-wider mb-4 backdrop-blur-md relative overflow-hidden">
                            <span className="w-2 h-2 bg-emerald-400 rounded-full mr-2 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.5)] z-10 relative"></span>
                            <span className="z-10 relative">Live System Status</span>
                            <div className="absolute inset-0 ekg-line opacity-20"></div>
                        </div>
                        <h3 className="text-3xl font-bold mb-2 tracking-tight">Practice Overview</h3>
                        <p className="text-slate-400 font-medium">Real-time data synchronization active.</p>
                    </div>
                    <div className="flex gap-10 text-center">
                        <div className="group/stat cursor-default">
                            <div className="text-5xl font-bold mb-2 tracking-tighter text-indigo-400">
                              <CountUp end={1248} />
                            </div>
                            <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">Patients</div>
                        </div>
                        <div className="w-px bg-white/10 h-16 self-center"></div>
                        <div className="group/stat cursor-default">
                            <div className="text-5xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-b from-emerald-300 to-emerald-500 tracking-tighter">
                              <CountUp end={24} />
                            </div>
                            <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">Today</div>
                        </div>
                        <div className="w-px bg-white/10 h-16 self-center"></div>
                         <div className="group/stat cursor-default">
                            <div className="text-5xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-b from-rose-300 to-rose-500 tracking-tighter">
                              <CountUp end={240000} prefix="₹" />
                            </div>
                            <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">Revenue</div>
                        </div>
                    </div>
                </div>
            </div>

          </div>

          {/* Why MedFlow Section */}
          <div className="mb-32 animate-slideUp">
              <div className="text-center mb-16">
                  <h2 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">Why Providers Trust MedFlow</h2>
                  <p className="text-xl text-slate-500 font-medium">Built for speed, designed for care.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-white/60 p-8 rounded-3xl shadow-xl shadow-indigo-100/50 border border-indigo-50 backdrop-blur-sm hover:-translate-y-1 transition-transform duration-300">
                      <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 shadow-sm">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3">Lightning Fast</h3>
                      <p className="text-slate-500 leading-relaxed">Optimized for speed. Load patient records, generate bills, and update charts in milliseconds.</p>
                  </div>
                  <div className="bg-white/60 p-8 rounded-3xl shadow-xl shadow-teal-100/50 border border-teal-50 backdrop-blur-sm hover:-translate-y-1 transition-transform duration-300">
                      <div className="w-14 h-14 bg-teal-100 rounded-2xl flex items-center justify-center text-teal-600 mb-6 shadow-sm">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3">Clinic Security</h3>
                      <p className="text-slate-500 leading-relaxed">Enterprise-grade encryption keeps your patient data safe and compliant with privacy standards.</p>
                  </div>
                  <div className="bg-white/60 p-8 rounded-3xl shadow-xl shadow-blue-100/50 border border-blue-50 backdrop-blur-sm hover:-translate-y-1 transition-transform duration-300">
                      <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6 shadow-sm">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3">AI Powered</h3>
                      <p className="text-slate-500 leading-relaxed">Smart diagnostics assistance and automated report analysis to support your clinical decisions.</p>
                  </div>
              </div>
          </div>

          {/* Doctor Showcase Section */}
          <div id="doctor-section" className="scroll-mt-32 mb-32">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                  <div className="order-2 lg:order-1">
                      <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-bold text-sm mb-6 border border-blue-200">
                          <span className="w-2 h-2 bg-blue-600 rounded-full mr-2 animate-pulse"></span>
                          Doctor's Suite
                      </div>
                      <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
                          Focus on Care,<br/>
                          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Not Paperwork.</span>
                      </h2>
                      <p className="text-xl text-slate-500 mb-8 leading-relaxed font-medium">
                          A unified dashboard designed for physicians. Manage appointments, patient history, and prescriptions in a single intuitive view. Our AI-assisted tools help you diagnose faster and more accurately.
                      </p>

                      <ul className="space-y-4 mb-10">
                          {['Smart Patient History', 'One-Click Prescriptions', 'Integrated Lab Reports'].map((item) => (
                              <li key={item} className="flex items-center text-gray-700 font-bold">
                                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mr-3 text-green-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                  </div>
                                  {item}
                              </li>
                          ))}
                      </ul>

                      <a href="#signup" className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-1 transition-all">
                          Get Started Now
                          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                      </a>
                  </div>
                  <div className="relative order-1 lg:order-2 group">
                      {/* Abstract UI Placeholder */}
                      <div className="relative z-10 bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-blue-500/10 border border-white p-2 overflow-hidden transform group-hover:scale-[1.02] transition-transform duration-700">
                          <div className="bg-slate-50/50 rounded-2xl overflow-hidden aspect-[4/3] flex flex-col border border-slate-100">
                                {/* Header Mockup */}
                                <div className="h-14 bg-white border-b border-slate-100 flex items-center px-6 gap-2 justify-between">
                                    <div className="flex gap-2">
                                        <div className="w-3 h-3 rounded-full bg-red-400/80"></div>
                                        <div className="w-3 h-3 rounded-full bg-yellow-400/80"></div>
                                        <div className="w-3 h-3 rounded-full bg-green-400/80"></div>
                                    </div>
                                    <div className="w-24 h-2 bg-slate-100 rounded-full"></div>
                                </div>
                                {/* Body Mockup */}
                                <div className="flex-1 p-8 relative">
                                    <div className="flex gap-6 h-full">
                                        <div className="w-1/3 space-y-4">
                                            <div className="w-full h-8 bg-blue-100/50 rounded-lg animate-pulse"></div>
                                            <div className="w-full h-24 bg-white rounded-xl shadow-sm border border-slate-100"></div>
                                            <div className="w-full h-24 bg-white rounded-xl shadow-sm border border-slate-100"></div>
                                        </div>
                                        <div className="flex-1 space-y-4">
                                            <div className="w-full h-12 bg-white rounded-xl shadow-sm border border-slate-100"></div>
                                            <div className="w-full h-full bg-white rounded-xl shadow-sm border border-slate-100 relative overflow-hidden">
                                                <div className="absolute top-4 left-4 right-4 h-2 bg-slate-100 rounded-full w-1/2"></div>
                                                <div className="absolute top-8 left-4 right-4 h-2 bg-slate-100 rounded-full w-3/4"></div>
                                                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-blue-50/50 to-transparent"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                          </div>
                      </div>
                      {/* Background Decor */}
                      <div className="absolute -top-10 -right-10 w-72 h-72 bg-blue-400/30 rounded-full blur-3xl animate-blob opacity-50"></div>
                      <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-purple-400/30 rounded-full blur-3xl animate-blob animation-delay-2000 opacity-50"></div>
                  </div>
              </div>
          </div>

          {/* Reception Showcase Section */}
          <div id="reception-section" className="scroll-mt-32 mb-32">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                   <div className="relative group order-1">
                      {/* Abstract UI Placeholder - Reception */}
                      <div className="relative z-10 bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-teal-500/10 border border-white p-2 overflow-hidden transform group-hover:scale-[1.02] transition-transform duration-700">
                          <div className="bg-slate-50/50 rounded-2xl overflow-hidden aspect-[4/3] flex flex-col border border-slate-100">
                                {/* Header Mockup */}
                                <div className="h-14 bg-white border-b border-slate-100 flex items-center px-6 gap-2 justify-between">
                                     <div className="w-24 h-2 bg-slate-100 rounded-full"></div>
                                      <div className="flex gap-2">
                                        <div className="w-8 h-8 rounded-full bg-teal-100"></div>
                                    </div>
                                </div>
                                {/* Body Mockup */}
                                <div className="flex-1 p-6 relative">
                                    <div className="grid grid-cols-7 gap-2 h-full">
                                         {[...Array(28)].map((_, i) => (
                                             <div key={i} className={`rounded-lg ${i === 4 || i === 12 || i === 15 ? 'bg-teal-100 border border-teal-200' : 'bg-white border border-slate-100'}`}></div>
                                         ))}
                                    </div>
                                    <div className="absolute bottom-6 right-6 w-12 h-12 bg-teal-500 rounded-full shadow-lg flex items-center justify-center text-white text-xl font-bold">+</div>
                                </div>
                          </div>
                      </div>
                      {/* Background Decor */}
                      <div className="absolute -top-10 -left-10 w-72 h-72 bg-teal-400/30 rounded-full blur-3xl animate-blob opacity-50"></div>
                      <div className="absolute -bottom-10 -right-10 w-72 h-72 bg-emerald-400/30 rounded-full blur-3xl animate-blob animation-delay-2000 opacity-50"></div>
                  </div>

                  <div className="order-2">
                      <div className="inline-flex items-center px-4 py-2 rounded-full bg-teal-100 text-teal-700 font-bold text-sm mb-6 border border-teal-200">
                          <span className="w-2 h-2 bg-teal-600 rounded-full mr-2 animate-pulse"></span>
                          Front Desk & Billing
                      </div>
                      <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
                          Effortless Flow,<br/>
                          <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-600">Perfectly Organized.</span>
                      </h2>
                      <p className="text-xl text-slate-500 mb-8 leading-relaxed font-medium">
                          Keep your clinic running like clockwork. Our intuitive calendar, instant billing, and patient queuing system ensure that your front desk never misses a beat.
                      </p>

                      <ul className="space-y-4 mb-10">
                          {['Drag-and-Drop Calendar', 'Secure Invoicing & Billing', 'Real-time Patient Queue'].map((item) => (
                              <li key={item} className="flex items-center text-gray-700 font-bold">
                                  <div className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center mr-3 text-teal-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                  </div>
                                  {item}
                              </li>
                          ))}
                      </ul>

                      <a href="#signup" className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-teal-500/30 hover:-translate-y-1 transition-all">
                          Start Free Trial
                          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                      </a>
                  </div>
              </div>
          </div>

          {/* Reports Showcase Section */}
          <div id="reports-section" className="scroll-mt-32 mb-32">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                  <div className="order-2 lg:order-1">
                      <div className="inline-flex items-center px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-bold text-sm mb-6 border border-purple-200">
                          <span className="w-2 h-2 bg-purple-600 rounded-full mr-2 animate-pulse"></span>
                          Analytics & Insights
                      </div>
                      <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
                          Data-Driven<br/>
                          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-fuchsia-600">Decisions.</span>
                      </h2>
                      <p className="text-xl text-slate-500 mb-8 leading-relaxed font-medium">
                          Unlock the power of your clinic's data. Visualize trends, track revenue, and understand patient demographics with our comprehensive reporting suite.
                      </p>

                      <ul className="space-y-4 mb-10">
                          {['Revenue Growth Tracking', 'Patient Demographics', 'Clinic Performance Metrics'].map((item) => (
                              <li key={item} className="flex items-center text-gray-700 font-bold">
                                  <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center mr-3 text-purple-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                  </div>
                                  {item}
                              </li>
                          ))}
                      </ul>

                      <a href="#signup" className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-purple-500/30 hover:-translate-y-1 transition-all">
                          See Live Demo
                          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                      </a>
                  </div>
                   <div className="relative group order-1 lg:order-2">
                      {/* Abstract UI Placeholder - Reports */}
                      <div className="relative z-10 bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-purple-500/10 border border-white p-2 overflow-hidden transform group-hover:scale-[1.02] transition-transform duration-700">
                          <div className="bg-slate-50/50 rounded-2xl overflow-hidden aspect-[4/3] flex flex-col border border-slate-100">
                                {/* Header Mockup */}
                                <div className="h-14 bg-white border-b border-slate-100 flex items-center px-6 justify-between">
                                     <div className="w-32 h-2 bg-slate-100 rounded-full"></div>
                                      <div className="w-20 h-8 bg-purple-100 rounded-lg"></div>
                                </div>
                                {/* Body Mockup */}
                                <div className="flex-1 p-8 relative flex gap-4 items-end">
                                     <div className="w-1/5 h-[40%] bg-purple-200 rounded-t-lg"></div>
                                     <div className="w-1/5 h-[60%] bg-purple-300 rounded-t-lg"></div>
                                     <div className="w-1/5 h-[80%] bg-purple-400 rounded-t-lg"></div>
                                     <div className="w-1/5 h-[50%] bg-purple-300 rounded-t-lg"></div>
                                     <div className="w-1/5 h-[90%] bg-purple-500 rounded-t-lg shadow-lg shadow-purple-500/20"></div>
                                </div>
                          </div>
                      </div>
                      {/* Background Decor */}
                      <div className="absolute -top-10 -right-10 w-72 h-72 bg-purple-400/30 rounded-full blur-3xl animate-blob opacity-50"></div>
                      <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-fuchsia-400/30 rounded-full blur-3xl animate-blob animation-delay-2000 opacity-50"></div>
                  </div>
              </div>
          </div>
        </main>
      </div>


       <div className={`install-prompt fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ${showInstall ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`} id="installPrompt">
         <div className="bg-white/80 backdrop-blur-xl border border-white/50 p-2 pr-6 rounded-full shadow-2xl flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
            </div>
            <div className="text-sm font-medium text-gray-900">Install MedFlow Desktop</div>
            <button id="installConfirm" className="text-blue-600 font-bold text-sm hover:text-blue-700">Install</button>
            <button id="installDismiss" onClick={() => setShowInstall(false)} className="text-gray-400 hover:text-gray-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
         </div>
       </div>

       {/* DEV NAVIGATION - Quick Access for Testing */}
       <div className="fixed bottom-6 right-6 z-[100] group">
          <button className="w-12 h-12 bg-gray-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
          </button>
          <div className="absolute bottom-16 right-0 bg-white/90 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-2xl p-4 w-48 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all transform origin-bottom-right scale-95 group-hover:scale-100">
             <div className="text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Dev Access</div>
             <div className="flex flex-col gap-2">
                <Link href="/doctor" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-blue-50 text-gray-700 hover:text-blue-600 text-sm font-medium transition-colors">
                   <div className="w-2 h-2 rounded-full bg-blue-500"></div> Doctor App
                </Link>
                <Link href="/reception" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-teal-50 text-gray-700 hover:text-teal-600 text-sm font-medium transition-colors">
                   <div className="w-2 h-2 rounded-full bg-teal-500"></div> Reception App
                </Link>
                <Link href="/reports" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-purple-50 text-gray-700 hover:text-purple-600 text-sm font-medium transition-colors">
                   <div className="w-2 h-2 rounded-full bg-purple-500"></div> Reports App
                </Link>
             </div>
          </div>
       </div>
    </>
  );
}
