'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CodeBlock } from '@/components/CodeBlock';
import { BLOODBRIDGE_APIS } from '@/lib/api-data';
import {
  BookOpen,
  Key,
  Search,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

export default function DocsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('overview');

  const filteredApis = BLOODBRIDGE_APIS.filter(
    (api) =>
      api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      api.endpoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      api.shortDescription.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-6">
            <div className="sticky top-24 space-y-6">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search APIs & Spec..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 transition-colors shadow-sm"
                />
              </div>

              {/* Docs Navigation Links */}
              <nav className="space-y-6 text-xs">
                <div>
                  <div className="font-mono text-[11px] text-slate-500 uppercase tracking-wider font-bold mb-2 px-2">
                    Getting Started
                  </div>
                  <ul className="space-y-1">
                    <li>
                      <a
                        href="#overview"
                        onClick={() => setActiveSection('overview')}
                        className={`block px-3 py-2 rounded-lg transition-colors font-medium ${
                          activeSection === 'overview'
                            ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        API Architecture Overview
                      </a>
                    </li>
                    <li>
                      <a
                        href="#authentication"
                        onClick={() => setActiveSection('authentication')}
                        className={`block px-3 py-2 rounded-lg transition-colors font-medium ${
                          activeSection === 'authentication'
                            ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        Authentication & Headers
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <div className="font-mono text-[11px] text-slate-500 uppercase tracking-wider font-bold mb-2 px-2">
                    Core Intelligence Endpoints
                  </div>
                  <ul className="space-y-1">
                    {filteredApis.map((api) => (
                      <li key={api.id}>
                        <a
                          href={`#${api.id}`}
                          onClick={() => setActiveSection(api.id)}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg transition-colors font-medium ${
                            activeSection === api.id
                              ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate">{api.name.replace(' API', '')}</span>
                          <span className="text-[9px] font-mono text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded font-bold">
                            {api.method}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </nav>
            </div>
          </aside>

          {/* Main Documentation Content Area */}
          <main className="lg:col-span-9 space-y-16">
            {/* Overview Header */}
            <section id="overview" className="space-y-4 pb-8 border-b border-slate-200">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-semibold">
                <BookOpen className="w-3.5 h-3.5" />
                <span>BloodBridge AI REST v1.0 Reference</span>
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Developer Documentation
              </h1>
              <p className="text-slate-600 text-sm leading-relaxed max-w-3xl font-normal">
                BloodBridge AI provides a suite of stateless HTTP APIs designed to integrate into existing hospital inventory systems, blood bank software, and electronic health record (EHR) platforms.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs font-medium">
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                  <div className="text-slate-500">Base URL</div>
                  <div className="text-slate-900 font-mono font-semibold mt-1">https://api.bloodbridge.ai</div>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                  <div className="text-slate-500">Content-Type</div>
                  <div className="text-slate-900 font-mono font-semibold mt-1">application/json</div>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                  <div className="text-slate-500">Response Format</div>
                  <div className="text-slate-900 font-mono font-semibold mt-1">JSON (RFC 8259)</div>
                </div>
              </div>
            </section>

            {/* Authentication Guide */}
            <section id="authentication" className="space-y-4 pb-8 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Key className="w-5 h-5 text-blue-600" />
                Authentication & Headers
              </h2>
              <p className="text-slate-600 text-xs leading-relaxed">
                Authenticate all requests by providing your BloodBridge secret API key in the <code className="text-blue-700 bg-blue-50 px-1 py-0.5 rounded font-mono border border-blue-200">Authorization</code> HTTP header using standard Bearer authentication.
              </p>

              <CodeBlock
                code={`Authorization: Bearer bb_live_89f1a7d89201fba829`}
                language="http"
                filename="HTTP Request Header"
              />
            </section>

            {/* Endpoints Specification */}
            <section className="space-y-16">
              {filteredApis.map((api) => (
                <div key={api.id} id={api.id} className="space-y-6 pt-4 border-t border-slate-200 first:border-0 first:pt-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-3 mb-1">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 border border-emerald-300 text-emerald-800 font-mono text-xs font-bold">
                          {api.method}
                        </span>
                        <span className="text-sm font-mono text-slate-800 font-semibold">{api.endpoint}</span>
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900 mt-1">{api.name}</h2>
                    </div>

                    <Link
                      href="/signup"
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-mono font-semibold border border-blue-200 transition-colors w-fit shadow-sm"
                    >
                      <span>Test Endpoint</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed font-normal">{api.fullDescription}</p>

                  {/* Code Examples Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <div className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 font-bold">
                        Request Payload Schema
                      </div>
                      <CodeBlock
                        code={JSON.stringify(api.requestBody, null, 2)}
                        language="json"
                        filename="request_body.json"
                      />
                    </div>

                    <div>
                      <div className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 font-bold">
                        Expected 200 OK Response
                      </div>
                      <CodeBlock
                        code={JSON.stringify(api.responseBody, null, 2)}
                        language="json"
                        filename="response.json"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </section>
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}
