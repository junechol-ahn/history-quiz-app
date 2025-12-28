import { NextResponse } from 'next/server';
import { getQuestions, saveQuestions, Question } from '@/lib/questions';

export const dynamic = 'force-dynamic';

export async function GET() {
  const questions = getQuestions();
  return NextResponse.json(questions);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { question, answer, explanation } = body;

    if (!question || !answer) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const questions = getQuestions();
    const newId = questions.length > 0 ? Math.max(...questions.map(q => q.id)) + 1 : 1;
    
    const newQuestion: Question = {
      id: newId,
      question,
      answer,
      explanation: explanation || null
    };

    questions.push(newQuestion);
    saveQuestions(questions);

    return NextResponse.json(newQuestion, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    const questionId = parseInt(id, 10);
    let questions = getQuestions();
    questions = questions.filter(q => q.id !== questionId);
    saveQuestions(questions);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 });
  }
}
