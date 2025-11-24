'use client';

import { useState } from 'react';
import { ContractUpload } from '@/components/ContractUpload';
import { AnalysisLoading } from '@/components/AnalysisLoading';
import { AnalysisResults } from '@/components/AnalysisResults';
import { supabase } from '@/lib/supabase';
import { AnalysisData } from '@/lib/supabase';
import Link from 'next/link';

export default function DashboardPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [error, setError] = useState<string>('');

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setAnalysis(null);
    setError('');
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        throw new Error('Utilisateur non authentifié');
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('userId', user.id);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'analyse');
      }

      const result = await response.json();

      if (result.error || result.limitReached) {
        setError(result.error || result.message);
        return;
      }

      setAnalysis(result.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewAnalysis = () => {
    setFile(null);
    setAnalysis(null);
    setError('');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {!analysis && !isAnalyzing && (
        <>
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-[#0A192F] mb-2">
              Analyser un nouveau contrat
            </h1>
            <p className="text-gray-600 text-lg">
              Uploadez votre contrat PDF et recevez une analyse juridique instantanée
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              <div className="whitespace-pre-line mb-3">{error}</div>
              <Link href="/dashboard/upgrade" className="inline-block">
                <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium transition-colors">
                  Passer à un plan supérieur
                </button>
              </Link>
            </div>
          )}

          <ContractUpload
            onFileSelect={handleFileSelect}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
          />
        </>
      )}

      {isAnalyzing && <AnalysisLoading />}

      {analysis && !isAnalyzing && (
        <>
          <div className="mb-6 flex justify-between items-center">
            <h1 className="text-3xl font-bold text-[#0A192F]">
              Résultats de l'analyse
            </h1>
            <button
              onClick={handleNewAnalysis}
              className="text-[#10B981] hover:text-[#059669] font-medium underline"
            >
              Nouvelle analyse
            </button>
          </div>

          <AnalysisResults analysis={analysis} />
        </>
      )}
    </div>
  );
}
