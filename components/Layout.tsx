
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TOOLS } from '../constants';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
              S
            </div>
            <span className="text-xl font-bold text-gray-800">S.A.E</span>
          </Link>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <Link
            to="/"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              location.pathname === '/' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <i className="fas fa-th-large w-5"></i>
            <span className="font-medium">Dashboard</span>
          </Link>
          
          <div className="pt-4 pb-2 px-4">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Professores</span>
          </div>

          {TOOLS.map((tool) => (
            <Link
              key={tool.id}
              to={`/tool/${tool.id}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === `/tool/${tool.id}` 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <i className={`fas ${tool.icon} w-5`}></i>
              <span className="font-medium">{tool.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="bg-indigo-600 rounded-xl p-4 text-white">
            <h4 className="font-bold text-sm mb-1">Dica do Dia</h4>
            <p className="text-xs opacity-90">Use o Prof. Scanner para digitalizar suas anotações!</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-gray-800">
            {location.pathname === '/' ? 'Dashboard Estudantil' : TOOLS.find(t => `/tool/${t.id}` === location.pathname)?.name || 'S.A.E'}
          </h2>
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <i className="fas fa-bell"></i>
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
              U
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
