
import React from 'react';
import { Link } from 'react-router-dom';
import { ProfTool } from '../types';

const ToolCard: React.FC<{ tool: ProfTool }> = ({ tool }) => {
  return (
    <Link 
      to={`/tool/${tool.id}`}
      className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-300 transform hover:-translate-y-1"
    >
      <div className={`w-12 h-12 ${tool.color} rounded-xl flex items-center justify-center text-white mb-4 shadow-sm group-hover:scale-110 transition-transform`}>
        <i className={`fas ${tool.icon} text-xl`}></i>
      </div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">{tool.name}</h3>
      <p className="text-sm text-gray-500 leading-relaxed mb-4">
        {tool.description}
      </p>
      <div className="flex items-center text-indigo-600 text-xs font-bold uppercase tracking-wider gap-2">
        Acessar Ferramenta
        <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
      </div>
    </Link>
  );
};

export default ToolCard;
