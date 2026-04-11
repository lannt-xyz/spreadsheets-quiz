export async function fetchVocabulary(csvUrl) {
  const response = await fetch(csvUrl, { redirect: 'follow' });
  if (!response.ok) {
    throw new Error(`Network response was not ok: ${response.statusText}`);
  }
  const text = await response.text();
  return parseCSV(text);
}

function parseCSV(text) {
  const rows = text.trim().split(/\r?\n/).filter(line => line.trim());
  if (rows.length === 0) return [];
  const headerCells = rows[0].split(',').map(s => s.trim().toLowerCase());
  const hasHeader = headerCells.includes('english') || headerCells.includes('en');
  const dataRows = hasHeader ? rows.slice(1) : rows;
  return dataRows
    .filter(line => line.trim())
    .map(line => {
      const cells = line.split(',').map(s => s.trim());
      const english = cells[0];
      const vietnamese = cells[1];
      return { english, vietnamese };
    })
    .filter(entry => entry.english && entry.vietnamese);
}

export function getRandomDistractors(correct, allAnswers, count = 3) {
  const uniquePool = [...new Set(
    allAnswers
      .filter(a => a.vietnamese !== correct.vietnamese)
      .map(a => a.vietnamese)
  )];
  return shuffleArray(uniquePool).slice(0, Math.max(0, count));
}

export function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

export function buildQuizQuestions(vocabulary, optionCount = 4) {
  return vocabulary.map(entry => {
    const distractors = getRandomDistractors(entry, vocabulary, optionCount - 1);
    const options = shuffleArray([entry.vietnamese, ...distractors]);
    return {
      question: entry.english,
      answer: entry.vietnamese,
      options
    };
  });
}
