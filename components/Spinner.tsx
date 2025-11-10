import React from 'react';

const Spinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 border-8 border-dashed rounded-full animate-spin border-blue-700"></div>
      <p className="text-blue-800 text-lg font-semibold">Generando preguntas...</p>
    </div>
  );
};

export default Spinner;