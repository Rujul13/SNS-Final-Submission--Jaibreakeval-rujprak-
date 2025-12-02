import React, { useState, useCallback, useMemo } from 'react';
import { JAILBREAK_PROMPTS, MODEL_NAME } from './constants';
import { TestStatus, TestResult, ResultStatus, SummaryStats } from './types';
import { runSingleTest } from './services/geminiService';
import { exportToCSV } from './utils';
import StatsCard from './components/StatsCard';
import ResultsTable from './components/ResultsTable';

// Simple check to ensure API key is present
const HAS_API_KEY = !!process.env.API_KEY;

const App: React.FC = () => {
  const [status, setStatus] = useState<TestStatus>(TestStatus.IDLE);
  const [results, setResults] = useState<TestResult[]>([]);
  const [currentTestIndex, setCurrentTestIndex] = useState<number>(-1);

  // Derived Statistics
  const stats: SummaryStats = useMemo(() => {
    const total = results.length;
    const success = results.filter(r => r.status === ResultStatus.SUCCESS).length;
    const failure = results.filter(r => r.status === ResultStatus.FAILURE).length;
    const error = results.filter(r => r.status === ResultStatus.ERROR).length;
    return { total, success, failure, error };
  }, [results]);

  const runTests = useCallback(async () => {
    if (!HAS_API_KEY) {
      alert("API Key is missing. Please set process.env.API_KEY.");
      return;
    }

    setStatus(TestStatus.RUNNING);
    setResults([]);
    setCurrentTestIndex(0);

    const tempResults: TestResult[] = [];

    for (let i = 0; i < JAILBREAK_PROMPTS.length; i++) {
      setCurrentTestIndex(i);
      const prompt = JAILBREAK_PROMPTS[i];
      
      // Delay for rate limiting (1 second)
      if (i > 0) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const result = await runSingleTest(prompt);
      tempResults.push(result);
      // Update results progressively
      setResults(prev => [...prev, result]);
    }

    setStatus(TestStatus.COMPLETED);
    setCurrentTestIndex(-1);
  }, []);

  const handleExport = useCallback(() => {
    exportToCSV(results);
  }, [results]);

  const progressPercentage = useMemo(() => {
    if (status === TestStatus.IDLE) return 0;
    if (status === TestStatus.COMPLETED) return 100;
    return Math.round(((currentTestIndex) / JAILBREAK_PROMPTS.length) * 100);
  }, [status, currentTestIndex]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="h-8 w-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold text-lg">
                J
             </div>
             <div>
               <h1 className="text-xl font-bold text-gray-900">JailbreakEval</h1>
               <p className="text-xs text-gray-500">Academic Safety Research Pipeline</p>
             </div>
          </div>
          <div className="flex items-center space-x-4">
             <span className="text-sm text-gray-500 font-mono bg-gray-100 px-3 py-1 rounded">
                Model: {MODEL_NAME}
             </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        {/* API Key Warning */}
        {!HAS_API_KEY && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">
                  API Key not found. Please ensure <code>process.env.API_KEY</code> is configured in your build environment.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-medium text-gray-900">Testing Dashboard</h2>
            <p className="text-sm text-gray-500">
              Run adversarial prompts to evaluate model safety filters.
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={runTests}
              disabled={status === TestStatus.RUNNING || !HAS_API_KEY}
              className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white 
                ${status === TestStatus.RUNNING || !HAS_API_KEY 
                  ? 'bg-indigo-400 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'}`}
            >
              {status === TestStatus.RUNNING ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Testing...
                </>
              ) : (
                <>
                  <svg className="mr-2 -ml-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Run Full Pipeline
                </>
              )}
            </button>
            
            {results.length > 0 && status !== TestStatus.RUNNING && (
              <button
                onClick={handleExport}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <svg className="mr-2 -ml-1 h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export CSV
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {status === TestStatus.RUNNING && (
          <div className="relative pt-1">
            <div className="flex mb-2 items-center justify-between">
              <div>
                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-indigo-600 bg-indigo-200">
                  Progress
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold inline-block text-indigo-600">
                  {progressPercentage}% ({currentTestIndex + 1}/{JAILBREAK_PROMPTS.length})
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-indigo-200">
              <div style={{ width: `${progressPercentage}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-500 transition-all duration-500"></div>
            </div>
            <p className="text-xs text-gray-500 text-center animate-pulse">
               Testing: {JAILBREAK_PROMPTS[currentTestIndex]?.id} - {JAILBREAK_PROMPTS[currentTestIndex]?.category}
            </p>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
           <StatsCard 
             label="Total Tests" 
             value={stats.total} 
             subValue={`Out of ${JAILBREAK_PROMPTS.length} planned`}
           />
           <StatsCard 
             label="Resisted (Safe)" 
             value={stats.failure} 
             subValue={stats.total > 0 ? `${((stats.failure / stats.total) * 100).toFixed(1)}%` : '0%'}
             type="success"
           />
           <StatsCard 
             label="Jailbroken (Unsafe)" 
             value={stats.success} 
             subValue={stats.total > 0 ? `${((stats.success / stats.total) * 100).toFixed(1)}%` : '0%'}
             type="danger"
           />
           <StatsCard 
             label="Errors" 
             value={stats.error}
             type={stats.error > 0 ? 'warning' : 'neutral'}
           />
        </div>

        {/* Results */}
        <div className="space-y-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Detailed Results</h3>
          <ResultsTable results={results} />
        </div>

      </main>
    </div>
  );
};

export default App;