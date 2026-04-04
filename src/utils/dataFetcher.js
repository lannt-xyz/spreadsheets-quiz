export async function fetchVocabulary(csvUrl) {
  const response = await fetch(csvUrl)
  const text = await response.text()
  return parseCSV(text)
}
function parseCSV(text) {
  return text.split('\n').slice(1)
    .filter(line => line.trim())
    .map(line => {
      const [english, vietnamese] = line.split(',').map(s => s.trim())
      return { english, vietnamese }
    })
}
export function getRandomDistractors(correct, allAnswers, count = 3) {
  return allAnswers.filter(a => a !== correct).sort(() => Math.random() - 0.5).slice(0, count)
}
export function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}
