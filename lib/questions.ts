import fs from 'fs';
import path from 'path';

export interface Question {
  id: number;
  question: string;
  answer: 'O' | 'X';
  explanation: string | null;
}

const dataPath = path.join(process.cwd(), 'data/questions.json');

export function getQuestions(): Question[] {
  if (!fs.existsSync(dataPath)) {
    return [];
  }
  const fileContent = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(fileContent);
}

export function saveQuestions(questions: Question[]) {
  // Ensure directory exists
  const dir = path.dirname(dataPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(dataPath, JSON.stringify(questions, null, 2), 'utf-8');
}
