import React, { useState } from 'react'
import Flashcard from './components/Flashcard'
import Quiz from './components/Quiz'
import { fetchVocabulary } from './utils/dataFetcher'

export default function App() {
  const [mode, setMode] = useState('flashcard')
  const [words, setWords] = useState([])
  return (
    <div className='min-h-screen p-8 bg-gradient-to-br from-purple-500 to-blue-500'>
      <h1 className='text-4xl font-bold text-white text-center mb-8'>Vocabulary Quiz</h1>
    </div>
  )
}
