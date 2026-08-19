'use client';

import React, { useState } from 'react';
import { BLOODBRIDGE_APIS, ApiDefinition } from '@/lib/api-data';
import { CodeBlock } from './CodeBlock';
import { callBloodBridgeApi } from '@/lib/api-client';
import { Play, CheckCircle2, ArrowRight, Terminal } from 'lucide-react';
import Link from 'next/link';

export function InteractivePlayground() {
  const [selectedApiId, setSelectedApiId] = useState<string>(BLOODBRIDGE_APIS[0].id);
  const [activeTab, setActiveTab] = useState<'response' | 'curl' | 'js' | 'python'>('response');
  const [isSimulating, setIsSimulating] = useState(false);
  const [lastLatency, setLastLatency] = useState<number | null>(38);
  const [liveResponse, setLiveResponse] = useState<any | null>(null);

  const activeApi: ApiDefinition = BLOODBRIDGE_APIS.find((a) => a.id === selectedApiId) || BLOODBRIDGE_APIS[0];

  const handleSimulateRequest = async () => {
    setIsSimulating(true);
    const start = Date.now();
    try {
      const res = await callBloodBridgeApi(activeApi.endpoint, activeApi.requestBody);
      const elapsed = Date.now() - start;
      setLastLatency(elapsed > 0 ? elapsed : 32);
      setLiveResponse(res);
      setActiveTab('response');
    } catch {
      setLiveResponse(activeApi.responseBody);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <section id="playground" className="py-16 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-semibold mb-3">
              <Terminal className="w-3.5 h-3.5" />
              <span>Developer API Explorer</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Predictive AI APIs built for hospital integration
            </h2>
            <p className="text-slate-600 text-sm mt-2 max-w-2xl">
              Simple REST endpoints under <code className="text-blue-700 font-mono font-semibold">/api/v1/</code>. Standard JSON payloads. Connect your existing inventory system in minutes.
            </p>
          </div>
        </div>

        {/* API Endpoint Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5 mb-6">
          {BLOODBRIDGE_APIS.map((api) => {
            const isSelected = api.id === selectedApiId;
            return (
              <button
                key={api.id}
                onClick={() => {
                  setSelectedApiId(api.id);
                  setLiveResponse(null);
                }}
                className={`p-3.5 rounded-xl text-left transition-all border ${
                  isSelected
                    ? 'bg-blue-50 border-blue-600 text-slate-900 shadow-sm font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <div className="text-[11px] font-mono font-bold text-blue-600 mb-1 flex items-center gap-1">
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[9px]">{api.method}</span>
                  <span className="truncate">{api.endpoint.replace('/api/v1', '')}</span>
                </div>
                <div className="text-xs font-semibold truncate text-slate-900">{api.name.replace(' API', '')}</div>
              </button>
            );
          })}
        </div>

        {/* Main Console Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm">
          {/* Left Column: API Overview & Request JSON */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <span className="px-2.5 py-1 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800 font-mono text-xs font-bold">
                  {activeApi.method}
                </span>
                <span className="text-sm font-mono text-slate-800 font-semibold">{activeApi.endpoint}</span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">{activeApi.name}</h3>
                <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{activeApi.fullDescription}</p>
              </div>

              {/* Request Parameters Header */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-slate-500 uppercase tracking-wider font-semibold">
                    Sample Request Body (JSON)
                  </span>
                  <button
                    onClick={handleSimulateRequest}
                    disabled={isSimulating}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isSimulating ? 'Calling API...' : 'Run Live Test'}</span>
                  </button>
                </div>
                <CodeBlock
                  code={JSON.stringify(activeApi.requestBody, null, 2)}
                  language="json"
                  filename="request.json"
                />
              </div>
            </div>

            {/* Subscriptions CTA Banner */}
            <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center justify-between shadow-sm">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-900">Ready to test with your inventory?</div>
                <div className="text-[11px] text-slate-500">Generate your sandbox API key in 10 seconds.</div>
              </div>
              <Link
                href="/signup"
                className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-1 shrink-0"
              >
                <span>Get Key</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Right Column: Code Tabs & Live Prediction Output */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            {/* Tab Controls */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex space-x-1 bg-slate-200/70 p-1 rounded-xl border border-slate-300">
                <button
                  onClick={() => setActiveTab('response')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'response'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Live AI Response
                </button>
                <button
                  onClick={() => setActiveTab('curl')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'curl'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  cURL
                </button>
                <button
                  onClick={() => setActiveTab('js')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'js'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Node.js SDK
                </button>
                <button
                  onClick={() => setActiveTab('python')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'python'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Python
                </button>
              </div>

              {lastLatency && (
                <div className="hidden sm:flex items-center space-x-2 text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>200 OK • {lastLatency}ms</span>
                </div>
              )}
            </div>

            {/* Display Pane */}
            <div className="flex-1 min-h-[360px]">
              {activeTab === 'response' && (
                <CodeBlock
                  code={JSON.stringify(liveResponse || activeApi.responseBody, null, 2)}
                  language="json"
                  filename="200_OK_prediction_response.json"
                />
              )}
              {activeTab === 'curl' && (
                <CodeBlock code={activeApi.curlSnippet} language="bash" filename="curl_example.sh" />
              )}
              {activeTab === 'js' && (
                <CodeBlock code={activeApi.jsSnippet} language="typescript" filename="index.ts" />
              )}
              {activeTab === 'python' && (
                <CodeBlock code={activeApi.pySnippet} language="python" filename="app.py" />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
