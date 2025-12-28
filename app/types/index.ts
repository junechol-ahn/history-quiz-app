export interface Question {
  id: number;
  question: string;
  answer: 'O' | 'X';
  explanation: string | null;
}
