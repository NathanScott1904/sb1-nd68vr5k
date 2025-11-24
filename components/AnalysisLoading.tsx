'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const loadingMessages = [
  'Lecture du document...',
  'Analyse des clauses...',
  'Vérification juridique IA...',
  'Évaluation des risques...',
];

export function AnalysisLoading() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-24">
      <Loader2 className="h-16 w-16 text-[#10B981] animate-spin mb-6" />
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Analyse en cours...
      </h3>
      <p className="text-gray-600 text-lg animate-pulse">
        {loadingMessages[messageIndex]}
      </p>
    </div>
  );
}
