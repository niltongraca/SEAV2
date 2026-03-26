
export enum ToolType {
  MATH = 'math',
  PHYSICS = 'physics',
  CHEMISTRY = 'chemistry',
  BIOLOGY = 'biology',
  HISTORY = 'history',
  GEOGRAPHY = 'geography',
  LITERATURE = 'literature',
  PHILOSOPHY = 'philosophy',
  SOCIOLOGY = 'sociology',
  LANGUAGES = 'languages',
  ARTS = 'arts',
  CODING = 'coding',
  STUDY_PLANNER = 'planner',
  SUMMARY_GEN = 'summary',
  SCHOOL_PROJECT = 'project',
  THESIS = 'thesis',
  SCANNER = 'scanner',
  CHAT = 'chat',
  VOICE = 'voice',
  HUMANIZER = 'humanizer'
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  thinking?: string;
  sources?: Array<{ title: string; uri: string }>;
  image?: string;
  isProject?: boolean;
}

export interface ProfTool {
  id: ToolType;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export interface ProjectParams {
  workModel: 'standard' | 'miniTcc';
  theme: string;
  discipline: string;
  subthemes: string;
  standard: string;
  includeAbstract: boolean;
  workType: 'individual' | 'group';
  studentName?: string;
  schoolNumber?: string;
  groupMembers?: string;
  groupNumber?: string;
  classRoom: string; // Classe (Ex: 10ª Classe)
  turma: string;      // Turma (Ex: A, B, C)
  sala: string;       // Sala (Ex: Sala 12)
  schoolLevel: string;
  institutionName: string;
  country: string;
  advisorName?: string;
  degreeName?: string; // Curso
  methodology?: string;
  objectives?: string;
  includeDedication: boolean;
  dedicationText?: string;
  includeAcknowledgments: boolean;
  acknowledgmentsText?: string;
  includeEpigraph: boolean;
  epigraphText?: string;
  includeSummary: boolean;
  summaryText?: string;
  targetTotalPages: number;
  introPageTarget: number;
  devPageTarget: number;
  conclusionPageTarget: number;
  teacherName?: string;
  workDate: string;
  depthLevel: 'basic' | 'standard' | 'advanced';
  language: string;
  includeCitations: boolean;
}
