import React, { useMemo } from 'react';
import { Question } from '../types';

interface RouletteWheelProps {
  questions: Question[];
  rotation: number;
}

// Una paleta de colores vibrantes para los segmentos de la ruleta
const COLORS = [
  '#F87171', // red-400
  '#FB923C', // orange-400
  '#FBBF24', // amber-400
  '#A3E635', // lime-400
  '#4ADE80', // green-400
  '#34D399', // emerald-400
  '#2DD4BF', // teal-400
  '#60A5FA', // blue-400
  '#A78BFA', // violet-400
  '#F472B6', // pink-400
];

const RouletteWheel: React.FC<RouletteWheelProps> = ({ questions, rotation }) => {
  const numQuestions = questions.length;
  const anglePerSlice = 360 / numQuestions;

  // Memoiza el gradiente cónico para evitar recalcularlo en cada renderizado
  const conicGradient = useMemo(() => {
    if (numQuestions === 0) return '';
    
    // Ancho en grados para el borde blanco entre segmentos
    const BORDER_WIDTH_DEG = 0.2; 
    let gradientParts: string[] = [];

    for (let i = 0; i < numQuestions; i++) {
      const color = COLORS[i % COLORS.length];
      const startAngle = i * anglePerSlice;
      const endAngle = startAngle + anglePerSlice;
      
      // Asegura que los colores no se superpongan con el borde
      gradientParts.push(`${color} ${startAngle + BORDER_WIDTH_DEG}deg ${endAngle - BORDER_WIDTH_DEG}deg`);
    }
    
    // Comienza el gradiente desde la mitad de un segmento para que el puntero apunte al centro del color
    return `conic-gradient(from -${anglePerSlice / 2}deg, #F8FAFC, ${gradientParts.join(', ')})`;

  }, [numQuestions, anglePerSlice]);

  return (
    <div 
      className="relative w-72 h-72 md:w-96 md:h-96 lg:w-[500px] lg:h-[500px] rounded-full border-8 border-slate-300 shadow-2xl transition-transform duration-[5000ms] ease-in-out"
      style={{ 
        transform: `rotate(${rotation}deg)`,
        backgroundImage: conicGradient 
      }}
    >
      {questions.map((q, index) => {
        // Posiciona el texto en el medio del segmento
        const questionAngle = index * anglePerSlice + (anglePerSlice / 2);
        return (
          <div
            key={index}
            className="absolute w-full h-full origin-center"
            style={{ transform: `rotate(${questionAngle}deg)` }}
          >
            <div className="w-full h-1/2 flex items-start justify-center text-center pt-4 md:pt-6 lg:pt-8">
              <span 
                className="text-sm md:text-base lg:text-lg font-bold text-white [text-shadow:_0_2px_4px_rgb(0_0_0_/_50%)]"
                style={{ transform: `rotate(${-questionAngle}deg)` }} // Mantiene el texto vertical para legibilidad
              >
                {`Pregunta ${index + 1}`}
              </span>
            </div>
          </div>
        );
      })}
      {/* Círculo Central */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28%] h-[28%] bg-slate-100 rounded-full border-8 border-slate-300 shadow-inner"></div>
    </div>
  );
};

export default RouletteWheel;
