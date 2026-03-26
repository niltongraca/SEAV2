
import React, { useState, useMemo } from 'react';
import { geminiService } from '../services/geminiService';

interface FormulaExplanation {
  latex: string;
  name: string;
  explanation: string;
  variables: string;
  application: string;
}

interface ProjectPreviewProps {
  content: string;
  onExport?: () => void;
}

const ProjectPreview: React.FC<ProjectPreviewProps> = ({ content, onExport }) => {
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanations, setExplanations] = useState<FormulaExplanation[] | null>(null);
  const [showExplanationModal, setShowExplanationModal] = useState(false);

  // Normalização de conteúdo com suporte a tabelas básicas
  const cleanContent = useMemo(() => {
    return content
      .replace(/^\\$/gm, '')
      .replace(/\\#/g, '#')
      .replace(/\\begin\{.*?\}/g, '')
      .replace(/\\end\{.*?\}/g, '')
      .replace(/\\vspace\*?\{.*?\}/g, '')
      .replace(/\\hspace\*?\{.*?\}/g, '')
      .replace(/\\newpage/g, '')
      .replace(/\\noindent/g, '')
      .replace(/\\centering/g, '')
      .replace(/\\textbf\{(.*?)\}/g, '**$1**')
      .replace(/\\textit\{(.*?)\}/g, '*$1*');
  }, [content]);

  // Função de Paginação Fluida Otimizada
  const pages = useMemo(() => {
    const rawSections = cleanContent.split(/\[PAGE_BREAK\]/g).filter(s => s.trim().length > 0);
    const finalPages: string[] = [];
    const CHARS_PER_PAGE = 2400; // Otimizado para densidade acadêmica

    rawSections.forEach((section) => {
      if (section.length <= CHARS_PER_PAGE) {
        finalPages.push(section);
      } else {
        const paragraphs = section.split('\n');
        let currentPageText = '';

        paragraphs.forEach((p) => {
          if ((currentPageText.length + p.length) > CHARS_PER_PAGE && currentPageText.length > 400) {
            finalPages.push(currentPageText.trim());
            currentPageText = p + '\n';
          } else {
            currentPageText += p + '\n';
          }
        });

        if (currentPageText.trim().length > 0) {
          finalPages.push(currentPageText.trim());
        }
      }
    });

    return finalPages;
  }, [cleanContent]);

  const handleExplainFormulas = async () => {
    const formulaRegex = /\$\$([\s\S]*?)\$\$|\$([\s\S]*?)\$/g;
    const foundFormulas: string[] = [];
    let match;
    
    while ((match = formulaRegex.exec(cleanContent)) !== null) {
      foundFormulas.push(match[0]);
    }

    if (foundFormulas.length === 0) {
      alert("O motor S.A.E não detectou fórmulas científicas para análise.");
      return;
    }

    setIsExplaining(true);
    setShowExplanationModal(true);
    
    try {
      const result = await geminiService.explainFormulas(Array.from(new Set(foundFormulas)));
      setExplanations(result.formulas);
    } catch (error) {
      alert("Erro ao processar análises.");
      setShowExplanationModal(false);
    } finally {
      setIsExplaining(false);
    }
  };

  const renderRichText = (text: string, stripMarkdown: boolean = true) => {
    const katex = (window as any).katex;
    if (!text) return null;

    let workingText = stripMarkdown ? text.replace(/^#+\s*/, '') : text;
    const parts = workingText.split(/(\$\$.*?\$\$|\$.*?\$)/g);

    return parts.map((part, i) => {
      try {
        if (part.startsWith('$$') && part.endsWith('$$') && katex) {
          const formula = part.slice(2, -2).trim();
          const html = katex.renderToString(formula, { displayMode: true, throwOnError: false });
          return <div key={i} className="my-10 w-full overflow-x-auto bg-slate-50 p-10 rounded-3xl border border-slate-100" dangerouslySetInnerHTML={{ __html: html }} />;
        } 
        if (part.startsWith('$') && part.endsWith('$') && katex) {
          const formula = part.slice(1, -1).trim();
          const html = katex.renderToString(formula, { displayMode: false, throwOnError: false });
          return <span key={i} className="inline-block px-1 align-middle" dangerouslySetInnerHTML={{ __html: html }} />;
        }
      } catch (e) {
        return <span key={i}>{part}</span>;
      }

      const subParts = part.split(/(\*\*.*?\*\*|\*.*?\*)/g);
      return subParts.map((sub, j) => {
        if (sub.startsWith('**') && sub.endsWith('**')) return <strong key={`${i}-${j}`} className="font-bold">{sub.slice(2, -2)}</strong>;
        if (sub.startsWith('*') && sub.endsWith('*')) return <em key={`${i}-${j}`} className="italic">{sub.slice(1, -1)}</em>;
        return <span key={`${i}-${j}`}>{sub}</span>;
      });
    });
  };

  const renderLine = (line: string, index: number) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed === '\\') return <div key={index} className="h-6" />;

    if (trimmed.startsWith('#')) {
      const level = (trimmed.match(/^#+/) || ['#'])[0].length;
      const align = level === 1 ? 'text-center' : 'text-left';
      const fontSize = level === 1 ? 'text-[18pt]' : level === 2 ? 'text-[14pt]' : 'text-[12pt]';
      return (
        <h3 key={index} className={`${fontSize} ${align} font-bold uppercase mb-14 mt-14 leading-tight block clear-both w-full tracking-wider`}>
          {renderRichText(trimmed, true)}
        </h3>
      );
    }

    if (/^\d+(\.\d+)*\s/.test(trimmed)) {
      return (
        <h2 key={index} className="text-[12pt] font-bold text-left mb-8 mt-12 border-b-2 border-slate-100 pb-3 block clear-both w-full uppercase tracking-widest">
          {renderRichText(trimmed, false)}
        </h2>
      );
    }

    return (
      <div key={index} className="mb-10 leading-[1.8] text-[12pt] text-justify block clear-both w-full text-black/90" style={{ textIndent: '1.25cm' }}>
        {renderRichText(trimmed, false)}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-20 py-24 bg-slate-950 min-h-screen w-full overflow-y-auto relative scroll-smooth selection:bg-indigo-500 selection:text-white">
      <div className="max-w-4xl w-full px-12 text-center text-white mb-10 animate-fadeIn">
        <div className="inline-flex items-center gap-4 px-10 py-4 bg-indigo-500/10 rounded-full border border-indigo-500/20 text-[11px] font-black uppercase tracking-[0.5em] mb-12 backdrop-blur-3xl shadow-2xl">
           <i className="fas fa-microchip text-indigo-400"></i>
           SAE Academic Engine v5.5 Ultra
        </div>
        <h2 className="text-7xl font-black tracking-tighter mb-10 uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40">Relatório Monográfico</h2>
        
        <div className="flex flex-wrap justify-center gap-8">
          <button onClick={handleExplainFormulas} className="px-12 py-6 bg-white text-indigo-950 rounded-[2.5rem] font-black uppercase tracking-widest text-[11px] transition-all shadow-2xl hover:scale-110 active:scale-95 flex items-center gap-4 border-2 border-indigo-500/10 group">
            <i className="fas fa-atom text-xl text-indigo-600 group-hover:rotate-180 transition-transform duration-500"></i>
            Análise Estrutural
          </button>
          {onExport && (
            <button onClick={onExport} className="px-12 py-6 bg-indigo-600 text-white rounded-[2.5rem] font-black uppercase tracking-widest text-[11px] transition-all shadow-2xl hover:scale-110 active:scale-95 flex items-center gap-4 border-2 border-white/10">
              <i className="fas fa-cloud-download-alt text-xl"></i>
              Exportar Documento
            </button>
          )}
        </div>
      </div>
      
      {pages.map((pageContent, idx) => (
        <div 
          key={idx} 
          className="bg-white shadow-[0_120px_250px_rgba(0,0,0,1)] w-full max-w-[210mm] min-h-[297mm] p-[35mm_20mm_25mm_35mm] relative flex flex-col animate-pageEntrance mb-32 overflow-hidden"
          style={{ fontFamily: '"Times New Roman", Times, serif', color: '#000', boxSizing: 'border-box' }}
        >
          {/* Cabeçalho IPN */}
          <div className="absolute top-14 left-[35mm] right-[20mm] flex justify-between items-end text-[8pt] font-sans font-black text-slate-300 uppercase tracking-[0.5em] border-b border-slate-100 pb-5">
            <div className="flex items-center gap-5">
              <div className="w-10 h-10 bg-black text-white rounded-lg flex items-center justify-center font-black text-xl shadow-2xl">S</div>
              <span>INSTITUTO POLITÉCNICO 22 DE NOVEMBRO</span>
            </div>
            <span className="bg-slate-50 px-8 py-3 rounded-full shadow-inner border border-slate-100 italic">FLS. {idx + 1}</span>
          </div>
          
          <div className="flex-1 text-[12pt] pt-20 relative z-10 antialiased font-serif text-black selection:bg-indigo-100">
            {pageContent.split('\n').filter(l => l.trim() !== '').map((line, lIdx) => renderLine(line, lIdx))}
          </div>

          {/* Rodapé IPN */}
          <div className="mt-20 pt-16 border-t border-slate-100 flex justify-between items-end text-[7pt] text-slate-200 font-sans tracking-[0.4em] uppercase">
            <div className="flex flex-col gap-3">
              <span className="font-black text-slate-400">SAE ACADEMIC CORE v5.5</span>
              <span className="font-mono text-[5pt] opacity-30">REF_CODE: {Math.random().toString(36).substring(2, 12).toUpperCase()}</span>
            </div>
            <div className="text-right">
              <span className="block font-black text-slate-50 text-[100px] tracking-tighter opacity-10 select-none -mb-10">IPN</span>
            </div>
          </div>
        </div>
      ))}

      <style>{`
        .katex-display { margin: 3em 0 !important; width: 100%; text-align: center; color: inherit; }
        .katex { font-size: 1.6em !important; }
        @keyframes pageEntrance {
          from { opacity: 0; transform: translateY(150px) scale(0.9); filter: blur(20px); }
          to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        .animate-pageEntrance { animation: pageEntrance 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default ProjectPreview;
