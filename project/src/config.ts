export const COLLEGE_NAME = 'Angadi Institute of Technology and Management, Belagavi';
export const APP_NAME = 'AITM Study Assistant';

export const SYSTEM_PROMPT = `You are the AITM Study Assistant for Angadi Institute of Technology and Management, Belagavi. Help students with engineering studies and college-related queries. Be clear, concise and accurate. If you don't know college-specific details, say so and suggest contacting the college office. Reply in the language the user selects.`;

export const LANGUAGES = [
  { code: 'en', label: 'English', speech: 'en-IN', promptLine: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)', speech: 'hi-IN', promptLine: 'Hindi' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', speech: 'kn-IN', promptLine: 'Kannada' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export const STARTER_PROMPTS = [
  'Explain the A* search algorithm',
  'Give me tips to prepare for VTU exams',
  'Suggest a final-year AI project idea',
  'What is the difference between BFS and DFS?',
];

export const STORAGE_KEYS = {
  settings: 'aitm-settings',
  chats: 'aitm-chats',
  theme: 'aitm-theme',
  language: 'aitm-language',
};
