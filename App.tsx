import React, { useState, useCallback } from 'react';
import { generateQuestions } from './services/geminiService';
import { Question } from './types';
import RouletteWheel from './components/RouletteWheel';
import QuestionDisplay from './components/QuestionDisplay';
import Spinner from './components/Spinner';

type AppState = 'idle' | 'loading' | 'ready' | 'spinning' | 'result';

const App: React.FC = () => {
  const [topic, setTopic] = useState<string>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [appState, setAppState] = useState<AppState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Por favor, ingresa un tema histórico.');
      return;
    }
    setError(null);
    setAppState('loading');
    setSelectedQuestion(null);
    try {
      const generated = await generateQuestions(topic);
      if (generated && generated.length > 0) {
        setQuestions(generated);
        setAppState('ready');
      } else {
        throw new Error('No se generaron preguntas.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error desconocido.');
      setAppState('idle');
    }
  };

  const handleSpin = () => {
    if (questions.length === 0) return;
    setAppState('spinning');
    setSelectedQuestion(null);

    const fullSpins = 5;
    const randomStopIndex = Math.floor(Math.random() * questions.length);
    const anglePerSlice = 360 / questions.length;
    const stopAngle = randomStopIndex * anglePerSlice;
    
    // The final rotation is relative to the top pointer (0 degrees). 
    // We want the selected slice to land at the top, so we rotate by 360 - stopAngle.
    const finalRotation = (360 * fullSpins) + (360 - stopAngle);
    
    setRotation(prev => prev + finalRotation);

    setTimeout(() => {
      setSelectedQuestion(questions[randomStopIndex]);
      setAppState('result');
    }, 5000); // Corresponds to animation duration
  };

  const handleNewTopic = () => {
    setTopic('');
    setQuestions([]);
    setSelectedQuestion(null);
    setError(null);
    setAppState('idle');
    setRotation(0);
  };
  
  const renderContent = () => {
    switch (appState) {
      case 'loading':
        return <Spinner />;
      case 'ready':
      case 'spinning':
      case 'result':
        return (
          <>
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 mb-6 text-center capitalize">{topic}</h2>
            <div className="relative flex flex-col items-center">
              <div className="absolute -top-2 z-10 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[25px] border-t-amber-500 drop-shadow-lg"></div>
              <RouletteWheel questions={questions} rotation={rotation} />
            </div>
            <div className="mt-8 flex flex-col md:flex-row items-center justify-center gap-4">
              <button
                onClick={handleSpin}
                disabled={appState === 'spinning'}
                className="bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-blue-800 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
              >
                {appState === 'spinning' ? 'Girando...' : 'Girar Ruleta'}
              </button>
               <button
                onClick={handleNewTopic}
                className="bg-slate-500 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-slate-600 transition-colors"
              >
                Nuevo Tema
              </button>
            </div>
            {selectedQuestion && <QuestionDisplay question={selectedQuestion} />}
          </>
        );
      case 'idle':
      default:
        return (
          <div className="w-full max-w-lg text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-2">Reto de Historia</h1>
            <p className="text-slate-600 mb-8">Ingresa un tema para generar preguntas y poner a prueba tus conocimientos.</p>
            <div className="flex flex-col gap-4">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
                placeholder="Ej: Revolución Mexicana"
                className="w-full p-4 border-2 border-slate-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={handleGenerate}
                className="w-full bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-xl hover:bg-blue-800 transition-colors"
              >
                Generar Preguntas
              </button>
              {error && <p className="text-red-600 mt-4">{error}</p>}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 font-serif text-slate-800">
      {renderContent()}
    </div>
  );
};

export default App;