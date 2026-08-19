'use client';

import React, { useState } from 'react';
import { Terminal, Code, CheckCircle, Clock, Key, FileText, X, ChevronDown, ChevronUp } from 'lucide-react';

interface ApiRequestPanelProps {
  endpoint: string;
  method?: string;
  apiKey: string;
  requestId?: string;
  statusCode?: number;
  latencyMs?: number;
  rawResponse?: any;
  requestPayload?: any;
}

export function ApiRequestPanel({
  endpoint,
  method = 'POST',
  apiKey,
  requestId = 'req_pending',
  statusCode = 200,
  latencyMs = 45,
  rawResponse
}: ApiRequestPanelProps) {
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const maskedKey = apiKey
    ? `${apiKey.slice(0, 10)}••••••••••••`
    : 'bb_live_unconfigured';

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-900/60 font-mono text-xs overflow-hidden transition-all">
      {/* Collapsed Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 text-slate-300">
        <div className="flex items-center space-x-2">
          <span className="px-2 py-0.5 rounded bg-blue-600/80 text-white font-bold text-[10px]">
            {method}
          </span>
          <span className="font-semibold text-slate-200">{endpoint}</span>
          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
            {statusCode} OK ({latencyMs}ms)
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowJsonModal(true)}
            className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-sans font-semibold transition-colors flex items-center gap-1"
          >
            <Code className="w-3 h-3" />
            <span>Raw JSON</span>
          </button>
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-slate-400 hover:text-white"
            title="Toggle Developer Info"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Details (Collapsible) */}
      {isExpanded && (
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-300">
          <div>
            <span className="text-slate-500 uppercase text-[9px]">Authorization: </span>
            <span className="text-blue-400 font-bold">Bearer {maskedKey}</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase text-[9px]">Request ID: </span>
            <span className="text-blue-400 font-bold">{requestId}</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase text-[9px]">Model Engine: </span>
            <span className="text-emerald-400 font-bold">{rawResponse?.model || 'Deterministic Rule Engine'}</span>
          </div>
        </div>
      )}

      {/* Raw JSON Inspector Modal */}
      {showJsonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 font-sans text-left">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-mono">Raw FastAPI Response Payload</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Returned by <code className="text-blue-400">{endpoint}</code>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowJsonModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 font-mono text-xs text-slate-200">
              <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto text-emerald-400 leading-relaxed">
                {JSON.stringify(rawResponse || { message: 'No response data available' }, null, 2)}
              </pre>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowJsonModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
