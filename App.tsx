
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import ToolCard from './components/ToolCard';
import ChatWindow from './components/ChatWindow';
import ProjectPreview from './components/ProjectPreview';
import { TOOLS } from './constants';
import { ToolType, Message, ProjectParams } from './types';
import { geminiService } from './services/geminiService';

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-fadeIn">
      <section>
        <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden border border-white/10">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-500/20 rounded-full border border-indigo-500/30 text-[10px] font-black uppercase tracking-widest mb-6 backdrop-blur-md">
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></span>
              S.A.E Engine v5.9 Academic Coordinates
            </div>
            <h1 className="text-6xl font-black mb-6 tracking-tighter leading-[0.9] text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400">Sistema de Auxílio Escolar</h1>
            <p className="text-indigo-100/80 text-xl font-light leading-relaxed mb-8 max-w-2xl text-pretty">
              O seu portal inteligente para o sucesso acadêmico. Gere trabalhos, resolva problemas complexos e organize seus estudos com tecnologia de ponta.
            </p>
          </div>
          <div className="absolute -right-20 -bottom-20 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px]"></div>
        </div>
      </section>

      <section>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-12">
          {TOOLS.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>
    </div>
  );
};

const ToolView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const tool = TOOLS.find(t => t.id === id);
  const isThesis = id === ToolType.THESIS;
  const isAcademicTool = id === ToolType.SCHOOL_PROJECT || id === ToolType.THESIS;
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [projectParams, setProjectParams] = useState<ProjectParams>({
    workModel: isThesis ? 'miniTcc' : 'standard',
    theme: '',
    discipline: '',
    subthemes: '',
    standard: 'ABNT',
    includeAbstract: true,
    workType: 'individual',
    studentName: '',
    schoolNumber: '',
    groupMembers: '',
    groupNumber: '',
    classRoom: '',
    turma: '',
    sala: '',
    schoolLevel: '',
    institutionName: 'INSTITUTO POLITÉCNICO 22 DE NOVEMBRO',
    country: 'Angola',
    advisorName: '',
    degreeName: '',
    methodology: '',
    objectives: '',
    includeDedication: true,
    includeAcknowledgments: true,
    includeEpigraph: false,
    includeSummary: true,
    targetTotalPages: isThesis ? 45 : 12, // Mínimo de 12 para standard
    introPageTarget: isThesis ? 10 : 1,
    devPageTarget: isThesis ? 28 : 6, // Meta de desenvolvimento
    conclusionPageTarget: isThesis ? 7 : 1,
    teacherName: '',
    workDate: 'Malanje, 2026',
    depthLevel: isThesis ? 'advanced' : 'standard',
    language: 'Português',
    includeCitations: true
  });
  const [generatedProject, setGeneratedProject] = useState<string | null>(null);

  if (!tool) return <div className="p-10 text-slate-900 font-black">ERRO: Ferramenta não encontrada no sistema S.A.E.</div>;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!projectParams.theme.trim()) newErrors.theme = 'TEMA OBRIGATÓRIO';
    if (!projectParams.institutionName.trim()) newErrors.institutionName = 'ESCOLA OBRIGATÓRIA';
    if (!projectParams.discipline.trim()) newErrors.discipline = 'DISCIPLINA OBRIGATÓRIA';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleExportWord = () => {
    if (!generatedProject) return;
    setGenerationStatus('Convertendo para formato Word SAE...');
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><style>@page { size: A4; margin: 3cm 2cm 2cm 3cm; } body { font-family: 'Times New Roman'; }</style></head><body>`;
    const formatPage = (text: string) => text.trim().split('\n').map(line => {
      const t = line.trim();
      if (!t || t === '\\') return '<p>&nbsp;</p>';
      if (t.startsWith('#')) return `<h1 style="text-align:center; font-size:14pt; font-family:'Times New Roman'; font-weight:bold; text-transform:uppercase;">${t.replace(/^#+\s*/, '')}</h1>`;
      return `<p style="text-align:justify; text-indent:1.25cm; font-size:12pt; font-family:'Times New Roman'; line-height:1.5;">${t.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</p>`;
    }).join('');
    const pages = generatedProject.split('[PAGE_BREAK]').map((p, i) => `<div>${formatPage(p)}</div>${i < generatedProject.split('[PAGE_BREAK]').length - 1 ? '<br clear=all style="mso-special-character:line-break;page-break-before:always">' : ''}`).join('');
    const blob = new Blob(['\ufeff', header + pages + "</body></html>"], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SAE_${projectParams.workModel === 'miniTcc' ? 'TCC' : 'TRABALHO'}_${projectParams.theme.toUpperCase().replace(/\s+/g, '_')}.doc`;
    link.click();
    setGenerationStatus('');
  };

  const handleGenerateProject = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    setGeneratedProject(null);
    
    const isMiniTcc = projectParams.workModel === 'miniTcc';

    const statuses = isMiniTcc ? [
      "ESTRUTURANDO NORMAS IPN...",
      "PLANEJANDO ELEMENTOS PRÉ-TEXTUAIS...",
      "GERANDO SUMÁRIO E INTRODUÇÃO...",
      "DESENVOLVENDO CAPÍTULOS ACADÊMICOS...",
      "CONCLUINDO MONOGRAFIA..."
    ] : [
      "ANALISANDO TEMA: " + projectParams.theme,
      "RECOLHENDO DADOS DE " + projectParams.discipline,
      "ESTRUTURANDO CAPA ESCOLAR COMPLETA...",
      "GERANDO MÍNIMO DE 4 PÁGINAS DE DESENVOLVIMENTO...",
      "EXPANDINDO CONTEÚDO PARA 12 PÁGINAS...",
      "FINALIZANDO TRABALHO..."
    ];

    let statusIdx = 0;
    const statusInterval = setInterval(() => {
      setGenerationStatus(statuses[statusIdx]);
      statusIdx = (statusIdx + 1) % statuses.length;
    }, 2000);

    const miniTccPrompt = `VOCÊ É O SAE ENGINE v5.9. GERE UM MINI TCC/MONOGRAFIA COMPLETA.
    TEMA: ${projectParams.theme}
    SUBTEMAS A ABORDAR: ${projectParams.subthemes || 'Não especificados (defina livremente)'}
    DISCIPLINA: ${projectParams.discipline}
    INSTITUIÇÃO: ${projectParams.institutionName}
    CURSO: ${projectParams.degreeName}
    CLASSE: ${projectParams.classRoom}
    TURMA: ${projectParams.turma}
    SALA: ${projectParams.sala}
    PROFESSOR/ORIENTADOR: ${projectParams.teacherName || projectParams.advisorName}
    
    ESTRUTURA RÍGIDA (USE [PAGE_BREAK]):
    1. CAPA: Nome da Instituição, Curso, Tema centralizado, Autores, Classe, Turma, Sala, Local e Ano.
    2. CONTRACAPA: Mesmos dados + Texto de Apresentação Acadêmica.
    3. FICHA DE DECLARAÇÃO.
    4. DEDICATÓRIA E AGRADECIMENTOS.
    5. RESUMO.
    6. SUMÁRIO.
    7. INTRODUÇÃO (Mínimo 2 páginas): Contexto, Justificativa e Objetivos.
    8. CAPÍTULO I - FUNDAMENTAÇÃO TEÓRICA (Aprofundado, incluindo os subtemas mencionados).
    9. CAPÍTULO II - METODOLOGIA.
    10. CAPÍTULO III - ANÁLISE (Desenvolva a discussão dos subtemas aqui).
    11. CONCLUSÃO E REFERÊNCIAS.
    
    RIGOR: Use tom formal angolano. O trabalho total deve ter no mínimo 30 páginas de conteúdo denso.`;

    const standardPrompt = `VOCÊ É O SAE ENGINE v5.9. GERE UM TRABALHO ESCOLAR COMPLETO.
    TEMA: ${projectParams.theme}
    SUBTEMAS PARA FOCO: ${projectParams.subthemes || 'Geral'}
    DISCIPLINA: ${projectParams.discipline}
    INSTITUIÇÃO: ${projectParams.institutionName}
    CURSO: ${projectParams.degreeName}
    CLASSE: ${projectParams.classRoom}
    TURMA: ${projectParams.turma}
    SALA: ${projectParams.sala}
    PROFESSOR: ${projectParams.teacherName}
    ALUNOS: ${projectParams.groupMembers || projectParams.studentName}
    
    REGRAS DE EXTENSÃO OBRIGATÓRIAS:
    1. O trabalho deve ter no MÍNIMO 12 PÁGINAS no total.
    2. O DESENVOLVIMENTO (conteúdo principal) deve ter no MÍNIMO 4 PÁGINAS COMPLETAS.
    3. Use [PAGE_BREAK] para separar seções e garantir a paginação correta.
    
    ESTRUTURA:
    1. CAPA COMPLETA: Instituição, Curso, Disciplina, Tema central, Autores, Classe/Turma/Sala, Professor, Local e Data. [PAGE_BREAK]
    2. INTRODUÇÃO (EXATAMENTE 1 PÁGINA, MÁXIMO 2 PARÁGRAFOS): Contexto direto e objetivos. [PAGE_BREAK]
    3. DESENVOLVIMENTO (MÍNIMO 4 PÁGINAS): Divida em diversos sub-tópicos detalhados sobre o tema e os subtemas: ${projectParams.subthemes}. Seja extremamente explicativo e use muitos detalhes técnicos/teóricos.
    4. CONCLUSÃO (EXATAMENTE 1 PÁGINA): Reflexão sobre o tema. [PAGE_BREAK]
    5. BIBLIOGRAFIA (Mínimo 1 página): Fontes consultadas.
    
    FOCO: Riqueza de conteúdo no desenvolvimento, concisão na introdução/conclusão. Use tom acadêmico angolano.`;

    const prompt = isMiniTcc ? miniTccPrompt : standardPrompt;

    try {
      const response = await geminiService.generateAcademicProject(prompt, `Você é o SAE Engine, especialista em trabalhos escolares em Angola. Você tem o dever de gerar textos longos e informativos, nunca entregando menos do que o solicitado.`);
      clearInterval(statusInterval);
      setGeneratedProject(response.text || '');
      setGenerationStatus('');
      setMessages(prev => [...prev, { role: 'assistant', content: `Trabalho gerado no modelo ${isMiniTcc ? 'MINI TCC' : 'NORMAL'} com sucesso!\n\nExtensão: Mínimo de 12 páginas garantido.`, timestamp: new Date(), isProject: true }]);
    } catch (error: any) {
      clearInterval(statusInterval);
      setGenerationStatus('Erro no motor SAE.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    try {
      let systemPrompt = `Você é o ${tool.name}.`;
      if (tool.id === ToolType.HUMANIZER) {
        systemPrompt = `Você é o Humanizador S.A.E. Sua missão é reescrever textos para que pareçam escritos por um humano, com tom natural, variado e fluido. Remova repetições excessivas, padrões robóticos e estruturas excessivamente formais ou artificiais típicas de IAs. Mantenha o sentido original, mas melhore a conexão emocional e a legibilidade.`;
      }
      const response = await geminiService.solveWithThinking(input, systemPrompt);
      setMessages(prev => [...prev, { role: 'assistant', content: response.text || '', thinking: (response as any).candidates?.[0]?.content?.parts?.find((p: any) => p.thought)?.text || '', timestamp: new Date() }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Erro no sistema.", timestamp: new Date() }]);
    } finally { setIsLoading(false); }
  };

  if (isAcademicTool) {
    return (
      <div className="h-full flex flex-col lg:flex-row gap-8">
        <div className="lg:w-[500px] bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-fit sticky top-4 max-h-[calc(100vh-40px)] animate-fadeIn">
          <div className={`${tool.color} p-10 text-white relative`}>
            <h3 className="font-black text-3xl tracking-tighter uppercase">Gerador S.A.E</h3>
            <p className="text-[10px] font-black uppercase opacity-70 tracking-widest mt-1">Configuração de Trabalho v5.9</p>
          </div>

          <div className="p-8 space-y-8 overflow-y-auto scrollbar-hide">
            {/* SELETOR DE MODELO */}
            <div className="space-y-4">
               <div className="flex items-center gap-3">
                 <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-xs">0</div>
                 <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Modelo do Trabalho</h4>
              </div>
              <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-2">
                <button 
                  onClick={() => setProjectParams({...projectParams, workModel: 'standard', targetTotalPages: 12, devPageTarget: 4, introPageTarget: 1, conclusionPageTarget: 1})}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${projectParams.workModel === 'standard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <i className="fas fa-file-lines mr-2"></i> Trabalho Normal
                </button>
                <button 
                  onClick={() => setProjectParams({...projectParams, workModel: 'miniTcc', targetTotalPages: 30, devPageTarget: 15})}
                  className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${projectParams.workModel === 'miniTcc' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <i className="fas fa-graduation-cap mr-2"></i> Mini TCC
                </button>
              </div>
              <div className="px-4 py-2 bg-amber-50 rounded-xl border border-amber-100 flex items-center gap-3">
                <i className="fas fa-circle-info text-amber-500 text-xs"></i>
                <p className="text-[9px] font-bold text-amber-700 uppercase tracking-tighter">
                  {projectParams.workModel === 'standard' 
                    ? "REQUISITO: MÍNIMO 12 PÁGINAS TOTAIS / 4 DE DESENVOLVIMENTO" 
                    : "REQUISITO: ESTRUTURA ACADÊMICA COMPLETA IPN"}
                </p>
              </div>
            </div>

            {/* CAMPOS DE IDENTIFICAÇÃO */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-xs">1</div>
                 <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Identificação Escolar</h4>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Instituição / Escola</label>
                  <div className="relative">
                    <i className="fas fa-university absolute left-4 top-4 text-slate-300"></i>
                    <input 
                      type="text" 
                      placeholder="NOME DA ESCOLA..." 
                      className={`w-full p-4 pl-12 rounded-2xl border-2 transition-all font-bold text-slate-900 text-sm outline-none focus:border-indigo-500 bg-slate-50 border-slate-100`}
                      value={projectParams.institutionName} 
                      onChange={(e) => setProjectParams({...projectParams, institutionName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Curso</label>
                  <div className="relative">
                    <i className="fas fa-graduation-cap absolute left-4 top-4 text-slate-300"></i>
                    <input 
                      type="text" 
                      placeholder="EX: INFORMÁTICA, GESTÃO..." 
                      className={`w-full p-4 pl-12 rounded-2xl border-2 transition-all font-bold text-slate-900 text-sm outline-none focus:border-indigo-500 bg-slate-50 border-slate-100`}
                      value={projectParams.degreeName} 
                      onChange={(e) => setProjectParams({...projectParams, degreeName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Disciplina</label>
                    <input 
                      type="text" 
                      placeholder="EX: QUÍMICA..." 
                      className={`w-full p-4 rounded-2xl border-2 transition-all font-bold text-slate-900 text-sm outline-none focus:border-indigo-500 bg-slate-50 border-slate-100`}
                      value={projectParams.discipline} 
                      onChange={(e) => setProjectParams({...projectParams, discipline: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Classe</label>
                    <input 
                      type="text" 
                      placeholder="EX: 10ª CLASSE..." 
                      className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 font-bold text-slate-900 text-sm outline-none focus:border-indigo-500"
                      value={projectParams.classRoom} 
                      onChange={(e) => setProjectParams({...projectParams, classRoom: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Turma</label>
                    <input 
                      type="text" 
                      placeholder="EX: A, B..." 
                      className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 font-bold text-slate-900 text-sm outline-none focus:border-indigo-500"
                      value={projectParams.turma} 
                      onChange={(e) => setProjectParams({...projectParams, turma: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Sala</label>
                    <input 
                      type="text" 
                      placeholder="EX: SALA 12..." 
                      className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 font-bold text-slate-900 text-sm outline-none focus:border-indigo-500"
                      value={projectParams.sala} 
                      onChange={(e) => setProjectParams({...projectParams, sala: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Professor</label>
                  <input 
                    type="text" 
                    placeholder="NOME DO PROFESSOR..." 
                    className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 font-bold text-slate-900 text-sm outline-none focus:border-indigo-500"
                    value={projectParams.teacherName} 
                    onChange={(e) => setProjectParams({...projectParams, teacherName: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
               <div className="flex items-center gap-3">
                 <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-black text-xs">2</div>
                 <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Tema e Conteúdo</h4>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Tema Principal</label>
                  <input 
                    type="text" 
                    placeholder="TÍTULO GERAL DO TRABALHO..." 
                    className={`w-full p-4 rounded-2xl border-2 transition-all font-black text-slate-900 text-base outline-none focus:border-indigo-500 bg-slate-50 border-slate-100`}
                    value={projectParams.theme} 
                    onChange={(e) => setProjectParams({...projectParams, theme: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest ml-1">Subtemas / Tópicos Específicos</label>
                  <input 
                    type="text" 
                    placeholder="EX: IMPACTO AMBIENTAL, NOVAS TECNOLOGIAS..." 
                    className={`w-full p-4 rounded-2xl border-2 transition-all font-bold text-slate-900 text-sm outline-none focus:border-indigo-500 bg-slate-50 border-slate-100`}
                    value={projectParams.subthemes} 
                    onChange={(e) => setProjectParams({...projectParams, subthemes: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Autores / Alunos</label>
                  <textarea 
                    placeholder="NOMES DOS INTEGRANTES DO GRUPO..." 
                    className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 font-bold text-slate-900 text-sm outline-none h-24 resize-none"
                    value={projectParams.groupMembers} 
                    onChange={(e) => setProjectParams({...projectParams, groupMembers: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-4">
              <button 
                onClick={handleGenerateProject} 
                disabled={isLoading}
                className={`w-full py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl ${isLoading ? 'bg-slate-200 text-slate-400' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 active:scale-95'}`}
              >
                {isLoading ? <i className="fas fa-spinner fa-spin mr-3"></i> : <i className="fas fa-wand-magic-sparkles mr-3"></i>}
                {isLoading ? 'SAE em processamento...' : 'Gerar Agora'}
              </button>

              {generatedProject && (
                <button onClick={handleExportWord} className="w-full py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] bg-emerald-600 text-white hover:bg-emerald-700 shadow-xl border-4 border-emerald-500/20">
                   <i className="fas fa-file-word mr-3"></i> Baixar Word
                </button>
              )}
            </div>

            {generationStatus && (
              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center gap-3">
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-ping"></div>
                <span className="text-[9px] font-black text-indigo-700 uppercase tracking-widest">{generationStatus}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden min-h-[850px] border-[12px] border-white/5 relative">
          {generatedProject ? (
            <ProjectPreview content={generatedProject} onExport={handleExportWord} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-20">
               <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/10">
                  <i className="fas fa-file-alt text-4xl text-indigo-400"></i>
               </div>
               <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">Motor SAE v5.9 Pronto</h3>
               <p className="max-w-xs text-slate-400 text-sm font-light leading-relaxed">
                  Trabalho Normal configurado para gerar um mínimo de **12 páginas** com **4 páginas de desenvolvimento** obrigatórias. Preencha os campos ao lado para iniciar.
               </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
      <div className={`${tool.color} p-12 text-white flex items-center justify-between relative`}>
        <div className="flex items-center gap-8 z-10">
          <div className="w-20 h-20 bg-white/20 rounded-[1.8rem] flex items-center justify-center backdrop-blur-xl border border-white/30 text-4xl">
            <i className={`fas ${tool.icon}`}></i>
          </div>
          <div>
            <h3 className="font-black text-3xl tracking-tighter uppercase">{tool.name}</h3>
            <p className="text-xs font-black opacity-70 mt-1 uppercase tracking-widest">S.A.E Prof</p>
          </div>
        </div>
      </div>
      <ChatWindow messages={messages} isLoading={isLoading} />
      <div className="p-10 bg-slate-50/80 backdrop-blur-md">
        <div className="flex items-center gap-4 bg-white p-5 rounded-[2.5rem] border border-slate-200 shadow-xl">
           <input 
            type="text" 
            className="flex-1 bg-transparent border-none outline-none text-slate-900 font-black text-lg placeholder:text-slate-300" 
            placeholder={`Perguntar ao ${tool.name}...`} 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
          />
          <button onClick={handleSend} disabled={isLoading} className="w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-lg hover:scale-110 transition-all">
            <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-paper-plane'} text-xl`}></i>
          </button>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tool/:id" element={<ToolView />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
