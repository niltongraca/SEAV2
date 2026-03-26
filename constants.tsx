
import { ToolType, ProfTool } from './types';

export const TOOLS: ProfTool[] = [
  {
    id: ToolType.MATH,
    name: 'Prof. Matemática',
    icon: 'fa-calculator',
    description: 'Estilo PhotoMath: Escaneie cálculos, equações ou problemas e veja a resolução passo a passo com explicações detalhadas em LaTeX.',
    color: 'bg-blue-600'
  },
  {
    id: ToolType.PHYSICS,
    name: 'Prof. Física',
    icon: 'fa-atom',
    description: 'Especialista em Física: Resolva problemas complexos de mecânica, ótica e eletricidade com análise vetorial, diagramas de forças e fórmulas detalhadas.',
    color: 'bg-orange-600'
  },
  {
    id: ToolType.CHEMISTRY,
    name: 'Prof. Química',
    icon: 'fa-flask',
    description: 'Especialista em Química: Auxílio em balanceamento de equações, estequiometria, química orgânica e análise de reações moleculares.',
    color: 'bg-cyan-600'
  },
  {
    id: ToolType.BIOLOGY,
    name: 'Prof. Biologia',
    icon: 'fa-dna',
    description: 'Ciências Biológicas: Análise de sistemas orgânicos, genética, botânica e identificação de estruturas em diagramas celulares.',
    color: 'bg-emerald-500'
  },
  {
    id: ToolType.HISTORY,
    name: 'Prof. História',
    icon: 'fa-landmark',
    description: 'Historiador Virtual: Análise crítica de contextos históricos, cronologias, impérios e interpretação de fontes documentais.',
    color: 'bg-amber-700'
  },
  {
    id: ToolType.GEOGRAPHY,
    name: 'Prof. Geografia',
    icon: 'fa-earth-americas',
    description: 'Geopolítica e Meio Ambiente: Análise de mapas, climatologia, demografia e questões socioambientais globais.',
    color: 'bg-sky-500'
  },
  {
    id: ToolType.LITERATURE,
    name: 'Prof. Literatura',
    icon: 'fa-pen-fancy',
    description: 'Letras e Escrita: Análise de obras literárias, métrica poética, figuras de linguagem e auxílio estrutural em redações.',
    color: 'bg-rose-500'
  },
  {
    id: ToolType.PHILOSOPHY,
    name: 'Prof. Filosofia',
    icon: 'fa-lightbulb',
    description: 'Pensamento Crítico: Explore a história da filosofia, ética, lógica e os principais pensadores da antiguidade à contemporaneidade.',
    color: 'bg-purple-800'
  },
  {
    id: ToolType.SOCIOLOGY,
    name: 'Prof. Sociologia',
    icon: 'fa-users',
    description: 'Ciências Sociais: Entenda estruturas sociais, movimentos, cultura, desigualdade e a dinâmica das sociedades modernas.',
    color: 'bg-indigo-900'
  },
  {
    id: ToolType.LANGUAGES,
    name: 'Prof. Inglês',
    icon: 'fa-language',
    description: 'Poliglota Virtual: Tradução, gramática, conversação e interpretação de textos em inglês e outros idiomas estrangeiros.',
    color: 'bg-red-600'
  },
  {
    id: ToolType.ARTS,
    name: 'Prof. Artes',
    icon: 'fa-palette',
    description: 'História da Arte: Analise movimentos artísticos, técnicas de pintura, escultura e a evolução estética através dos séculos.',
    color: 'bg-pink-600'
  },
  {
    id: ToolType.CODING,
    name: 'Prof. Programação',
    icon: 'fa-code',
    description: 'Lógica e Código: Aprenda algoritmos, estruturas de dados e linguagens como Python, JavaScript, Java e C++.',
    color: 'bg-zinc-900'
  },
  {
    id: ToolType.STUDY_PLANNER,
    name: 'Plano de Estudos',
    icon: 'fa-calendar-check',
    description: 'Organização Eficiente: Gere cronogramas de estudo personalizados com base no seu tempo disponível e metas de aprendizado.',
    color: 'bg-teal-600'
  },
  {
    id: ToolType.SUMMARY_GEN,
    name: 'Gerador de Resumos',
    icon: 'fa-file-lines',
    description: 'Síntese Inteligente: Transforme textos longos ou capítulos de livros em resumos concisos e tópicos de estudo essenciais.',
    color: 'bg-amber-600'
  },
  {
    id: ToolType.SCHOOL_PROJECT,
    name: 'Gerador de Trabalhos',
    icon: 'fa-book-open-reader',
    description: 'Criação de trabalhos escolares completos com citações, sumário e pesquisa web em tempo real através do S.A.E Engine.',
    color: 'bg-green-600'
  },
  {
    id: ToolType.THESIS,
    name: 'Gerador de TCC/TFC',
    icon: 'fa-graduation-cap',
    description: 'Escrita acadêmica de alto nível: Auxílio total na estruturação, metodologia, objetivos e referências bibliográficas padrão ABNT.',
    color: 'bg-indigo-700'
  },
  {
    id: ToolType.SCANNER,
    name: 'Prof. Scanner',
    icon: 'fa-camera-viewfinder',
    description: 'Analise fotos de provas, diagramas complexos ou textos e receba resumos e resoluções instantâneas.',
    color: 'bg-purple-600'
  },
  {
    id: ToolType.VOICE,
    name: 'Prof. Voz',
    icon: 'fa-microphone-lines',
    description: 'Aprendizado Auditivo: Interaja via fala com transcrição em tempo real e respostas em áudio natural.',
    color: 'bg-rose-600'
  },
  {
    id: ToolType.CHAT,
    name: 'Assistente Geral',
    icon: 'fa-robot',
    description: 'O seu braço direito no estudo: Esclareça dúvidas rápidas sobre qualquer matéria de forma ágil.',
    color: 'bg-slate-800'
  },
  {
    id: ToolType.HUMANIZER,
    name: 'Humanizador S.A.E',
    icon: 'fa-user-check',
    description: 'Transforme textos gerados por IA em conteúdos com tom natural, humano e fluido, removendo padrões robóticos e melhorando a legibilidade.',
    color: 'bg-orange-500'
  }
];
