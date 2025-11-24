'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { AnalysisData } from '@/lib/supabase';

interface AnalysisResultsProps {
  analysis: AnalysisData;
}

export function AnalysisResults({ analysis }: AnalysisResultsProps) {
  const getRiskColor = (score: number) => {
    if (score >= 70) return 'text-red-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-green-600';
  };

  const getRiskLabel = (score: number) => {
    if (score >= 70) return 'Risque Élevé';
    if (score >= 40) return 'Risque Modéré';
    return 'Risque Faible';
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-3xl font-bold text-[#0A192F] mb-4">
          {analysis.contract_title}
        </h2>
        <p className="text-gray-700 leading-relaxed mb-6">
          {analysis.global_summary}
        </p>

        <div className="flex items-center justify-center py-8">
          <div className="relative">
            <svg className="transform -rotate-90" width="200" height="200">
              <circle
                cx="100"
                cy="100"
                r="80"
                stroke="#E5E7EB"
                strokeWidth="20"
                fill="none"
              />
              <circle
                cx="100"
                cy="100"
                r="80"
                stroke={
                  analysis.risk_score_percent >= 70
                    ? '#DC2626'
                    : analysis.risk_score_percent >= 40
                    ? '#F59E0B'
                    : '#10B981'
                }
                strokeWidth="20"
                fill="none"
                strokeDasharray={`${(analysis.risk_score_percent / 100) * 502} 502`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold ${getRiskColor(analysis.risk_score_percent)}`}>
                {analysis.risk_score_percent}%
              </span>
              <span className="text-sm text-gray-600 mt-1">
                {getRiskLabel(analysis.risk_score_percent)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-[#0A192F]">
          Analyse détaillée des clauses
        </h3>

        {analysis.analysis_cards.map((card, index) => {
          const getRiskIcon = () => {
            switch (card.risk_level) {
              case 'red':
                return <AlertTriangle className="h-6 w-6 text-red-500" />;
              case 'orange':
                return <Info className="h-6 w-6 text-orange-500" />;
              case 'green':
                return <CheckCircle className="h-6 w-6 text-green-500" />;
            }
          };

          const getBorderColor = () => {
            switch (card.risk_level) {
              case 'red':
                return 'border-l-red-500';
              case 'orange':
                return 'border-l-orange-500';
              case 'green':
                return 'border-l-green-500';
            }
          };

          const getBgColor = () => {
            switch (card.risk_level) {
              case 'red':
                return 'bg-red-50';
              case 'orange':
                return 'bg-orange-50';
              case 'green':
                return 'bg-green-50';
            }
          };

          return (
            <Card
              key={index}
              className={`border-l-4 ${getBorderColor()} shadow-sm hover:shadow-md transition-shadow`}
            >
              <CardHeader>
                <CardTitle className="flex items-center space-x-3 text-xl">
                  {getRiskIcon()}
                  <span>{card.clause_title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-gray-700 leading-relaxed">
                    {card.summary_simple}
                  </p>
                </div>

                <div className={`${getBgColor()} border border-${card.risk_level === 'red' ? 'red' : card.risk_level === 'orange' ? 'orange' : 'green'}-200 rounded-lg p-4`}>
                  <div className="flex items-start space-x-2">
                    <Info className={`h-5 w-5 flex-shrink-0 mt-0.5 ${card.risk_level === 'red' ? 'text-red-600' : card.risk_level === 'orange' ? 'text-orange-600' : 'text-green-600'}`} />
                    <div>
                      <p className="font-medium text-gray-900 mb-1">
                        Recommandation
                      </p>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {card.recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
