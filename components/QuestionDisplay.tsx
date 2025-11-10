
import React, { useState, useEffect } from 'react';
import { Question } from '../types';

interface QuestionDisplayProps {
  question: Question | null;
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({ question }) => {
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);

  useEffect(() => {
    // Reset answer visibility when a new question is selected
    setIsAnswerVisible(false);
  }, [question]);

  if (!question) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 p-6 bg-white rounded-lg shadow-lg border-2 border-amber-400 animate-fade-in">
      <div className="text-center">
        <h3 className="text-lg md:text-xl font-bold text-blue-800 mb-4">{question.question}</h3>
        
        {isAnswerVisible && (
          <div className="p-4 bg-blue-50 rounded-md my-4 animate-fade-in">
            <p className="text-base md:text-lg text-slate-700">{question.answer}</p>
          </div>
        )}
        
        <button
          onClick={() => setIsAnswerVisible(!isAnswerVisible)}
          className="bg-amber-400 text-blue-900 font-bold py-2 px-6 rounded-lg hover:bg-amber-500 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-opacity-75"
        >
          {isAnswerVisible ? 'Ocultar Respuesta' : 'Mostrar Respuesta'}
        </button>
      </div>
    </div>
  );
};

export default QuestionDisplay;
