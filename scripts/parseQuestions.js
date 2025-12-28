const fs = require('fs');
const path = require('path');

const inputFile = path.join(__dirname, '../../questions.txt');
const outputDir = path.join(__dirname, '../data');
const outputFile = path.join(outputDir, 'questions.json');

// Ensure data directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const content = fs.readFileSync(inputFile, 'utf-8');
const lines = content.split('\n');

const questions = [];
// Regex mismatch caused previous failure.
// Format: "Question Text (O) - Explanation" or "Question Text (X)"
// No line numbers.
const regex = /^(.+?)\s*\((O|X)\)(?:\s*-\s*(.*))?$/;

let idCounter = 1;

lines.forEach((line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  const match = trimmed.match(regex);
  if (match) {
    const [_, question, answer, explanation] = match;
    questions.push({
      id: idCounter++,
      question: question.trim(),
      answer: answer,
      explanation: explanation ? explanation.trim() : null,
    });
  }
});

fs.writeFileSync(outputFile, JSON.stringify(questions, null, 2), 'utf-8');
console.log(`Successfully parsed ${questions.length} questions to ${outputFile}`);
