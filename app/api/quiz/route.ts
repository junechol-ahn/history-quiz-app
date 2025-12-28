import { NextResponse } from 'next/server';
import { getQuestions, Question } from '@/lib/questions';

export const dynamic = 'force-dynamic'; // To ensure we get random questions each time

export async function GET() {
  try {
    const allQuestions = getQuestions();
    
    // Shuffle and pick 10
    const shuffled = [...allQuestions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 10);

    return NextResponse.json(selected);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 });
  }
}
