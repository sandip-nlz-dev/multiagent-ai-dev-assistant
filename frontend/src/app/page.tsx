"use client"
import React, { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [agentStatus, setAgentStatus] = useState<string>('Idle');
  const [logs, setLogs] = useState<string[]>([]);
  const [codeFiles, setCodeFiles] = useState<Record<string, string>>({});
  const [reviewerFeedback, setReviewerFeedback] = useState<string>('');
  
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Only connect if it's client side
    ws.current = new WebSocket('ws://localhost:8000/ws');
    
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.error) {
        setAgentStatus(`Error: ${data.error}`);
        setLogs(prev => [...prev, `[System]: Server encountered an error.`]);
        return;
      }

      console.log('Received WebSocket Data', data);
      const nodeName = Object.keys(data)[0];
      const stateUpdates = data[nodeName];
      
      if (nodeName && stateUpdates) {
        setAgentStatus(`Agent ${nodeName} finished working...`);
        
        if (stateUpdates.current_agent) {
          setAgentStatus(`Agent ${stateUpdates.current_agent} is now active.`);
        }
        
        if (stateUpdates.code_files) {
          setCodeFiles(stateUpdates.code_files);
        }
        
        if (stateUpdates.reviewer_feedback) {
          setReviewerFeedback(stateUpdates.reviewer_feedback);
        }
        
        // Check for state.messages additions
        setLogs(prev => [...prev, `[${nodeName}]: Task updated.`]);
      }
    };
    
    ws.current.onclose = () => {
      setAgentStatus('Disconnected from backend. Please refresh.');
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  const handleStart = () => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ action: 'start', prompt }));
      setAgentStatus('Agent planner is planning the task...');
      setLogs(['Starting the task...']);
      setCodeFiles({});
      setReviewerFeedback('');
    } else {
      setAgentStatus('Cannot start: No active connection to backend.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans p-8 flex flex-col md:flex-row gap-6">
      {/* Left Sidebar - Chat & Logs */}
      <div className="w-full md:w-1/3 flex flex-col gap-4 border-r border-gray-800 pr-6">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
          AI Dev Team
        </h1>
        <p className="text-gray-400 text-sm">Your personal multi-agent coding squad.</p>
        
        <div className="mt-4 flex flex-col gap-2">
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="E.g. Create a simple python script to fetch top news..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none h-32 text-gray-200"
          />
          <button 
            onClick={handleStart}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors cursor-pointer shadow-lg shadow-blue-500/20"
          >
            Start Build
          </button>
        </div>

        <div className="mt-6 flex-grow flex flex-col gap-2 bg-gray-900/50 p-4 rounded-xl border border-gray-800 overflow-y-auto max-h-[500px]">
          <h3 className="text-gray-400 font-semibold mb-2">Activity Stream</h3>
          
          <div className="flex items-center gap-2 mb-4 p-2 bg-gray-800 rounded text-sm text-yellow-300">
            <span className="relative flex h-3 w-3">
              {(agentStatus !== 'Idle' && !agentStatus.includes('finished')) && (
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
              )}
              <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
            </span>
            {agentStatus}
          </div>

          <div className="flex flex-col gap-2 space-y-2">
            {logs.map((log, i) => (
              <div key={i} className="text-xs text-gray-300 border-l-2 border-emerald-500 pl-2 py-1">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Content - Output & Work Space */}
      <div className="w-full md:w-2/3 flex flex-col gap-6">
        <div className="flex bg-gray-900 p-4 rounded-xl border border-gray-800 gap-4">
          <div className="flex-1">
            <h3 className="text-gray-400 text-sm font-semibold mb-2">Workspace Overview</h3>
            <div className="flex items-center space-x-4">
               <div className="bg-gray-800 px-4 py-2 rounded-lg text-sm flex gap-2">
                 <span className="text-blue-400 font-mono">{Object.keys(codeFiles).length}</span> Files Generated
               </div>
            </div>
          </div>
        </div>

        {reviewerFeedback && (
          <div className="bg-red-900/20 border border-red-800 p-4 rounded-xl">
             <h3 className="text-red-400 font-bold mb-2">Reviewer Feedback</h3>
             <pre className="text-xs text-red-200 whitespace-pre-wrap font-mono">
               {reviewerFeedback}
             </pre>
          </div>
        )}

        <div className="flex-grow bg-[#0d1117] rounded-xl border border-gray-800 overflow-hidden flex flex-col">
           <div className="bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center gap-2">
              <div className="flex gap-1.5">
                 <div className="w-3 h-3 rounded-full bg-red-500"></div>
                 <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                 <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
              <div className="ml-4 flex gap-4 text-sm text-gray-400 font-mono overflow-x-auto">
                 {Object.keys(codeFiles).map(file => (
                    <span key={file} className="cursor-pointer hover:text-white px-2 py-1 rounded bg-gray-800/50">{file}</span>
                 ))}
                 {Object.keys(codeFiles).length === 0 && <span>No files generated yet...</span>}
              </div>
           </div>
           <div className="p-4 text-sm font-mono text-gray-300 overflow-y-auto flex-grow h-full max-h-[650px]">
             {Object.entries(codeFiles).map(([filename, content]) => (
                <div key={filename} className="mb-8">
                  <div className="text-emerald-400 mb-2"># {filename}</div>
                  <pre className="text-gray-300">{content}</pre>
                </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
