import React, { useState, useEffect, useCallback, useRef } from 'react';
import { validateNumber } from './api';

const GlobeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
  </svg>
);

const Header: React.FC = () => (
  <header className="flex justify-between items-center mb-4">
    <button className="bg-slate-700 px-4 py-2 rounded-md font-bold text-white shadow-md hover:bg-slate-600 transition-colors">
      CHECK.FB.TOOLS
    </button>
    <button className="flex items-center space-x-2 bg-slate-700 px-4 py-2 rounded-md text-white shadow-md hover:bg-slate-600 transition-colors">
      <GlobeIcon className="w-5 h-5" />
      <span>English</span>
    </button>
  </header>
);

const AccountCheckerPanel: React.FC = () => {
  const [accountList, setAccountList] = useState('');
  const [results, setResults] = useState('');
  const [accountCount, setAccountCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const timerRef = useRef<number | null>(null);
  const cancelCheckRef = useRef<boolean>(false);

  useEffect(() => {
    const lines = accountList.split('\n').filter(line => line.trim() !== '');
    setAccountCount(lines.length);
  }, [accountList]);
  
  const stopChecking = useCallback(() => {
    setIsChecking(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  },[]);
  
  useEffect(() => {
    return () => {
      stopChecking();
    };
  }, [stopChecking]);

  const handleCheck = async () => {
    if (isChecking) return;
    
    setIsChecking(true);
    setProgress(0);
    setElapsedTime(0);
    setResults('');
    cancelCheckRef.current = false;

    const accounts = accountList.split('\n').filter(line => line.trim() !== '');
    const totalAccounts = accounts.length;

    if (totalAccounts === 0) {
      setResults('Please add numbers to check.');
      setIsChecking(false);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setElapsedTime(prevTime => prevTime + 1);
    }, 1000);

    let checkedCount = 0;
    for (const account of accounts) {
        if (cancelCheckRef.current) {
            setResults(prev => prev + '\nCheck cancelled by user.');
            break;
        }

        const result = await validateNumber(account.trim());
        if (result.startsWith('Error:')) {
            setResults(prev => prev + `\n${result}\nPlease ensure your backend proxy server is running.`);
            cancelCheckRef.current = true; // Stop checking if server fails
        }

        checkedCount++;
        
        setResults(prev => prev + `${account.trim()} -> ${result}\n`);
        
        const newProgress = Math.round((checkedCount / totalAccounts) * 100);
        setProgress(newProgress);
    }
    
    if (!cancelCheckRef.current) {
        setResults(prev => prev + `\nCheck complete!`);
    }

    stopChecking();
  };

  const handleClear = () => {
    setAccountList('');
    setResults('');
    setProgress(0);
    setElapsedTime(0);
    if(isChecking) {
        cancelCheckRef.current = true;
    }
    stopChecking();
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="bg-slate-700 p-4 rounded-lg">
      <label htmlFor="account-list" className="text-sm text-slate-300 mb-2 block">
        Account list: {accountCount} pcs.
      </label>
      <textarea
        id="account-list"
        value={accountList}
        onChange={(e) => setAccountList(e.target.value)}
        className="w-full h-64 bg-slate-800 border-2 border-cyan-500 rounded-md p-3 text-slate-200 resize-y focus:outline-none focus:ring-2 focus:ring-cyan-400 font-mono text-sm"
        placeholder="Numbers"
      />
      <div className="flex items-center space-x-4 my-4">
        <button
          onClick={handleCheck}
          disabled={isChecking}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-8 rounded-md transition-colors disabled:bg-green-800 disabled:cursor-not-allowed"
        >
          {isChecking ? 'Checking...' : 'Check'}
        </button>
        <button
          onClick={handleClear}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-8 rounded-md transition-colors"
        >
          Clear
        </button>
      </div>
      <div className="text-sm text-slate-400 mb-2">
        Check result: {progress}% • {formatTime(elapsedTime)} sec.
      </div>
      <textarea
        id="results"
        readOnly
        value={results}
        className="w-full h-48 bg-slate-800 border border-slate-600 rounded-md p-3 text-slate-200 resize-y focus:outline-none focus:ring-1 focus:ring-slate-500 font-mono text-sm"
        placeholder="Results will be shown here..."
      />
    </div>
  );
};

function App() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-3xl mx-auto">
        <div className="bg-slate-800/50 backdrop-blur-sm p-5 rounded-lg shadow-2xl ring-1 ring-white/10">
          <Header />
          <main>
            <AccountCheckerPanel />
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;