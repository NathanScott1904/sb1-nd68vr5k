'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Contract } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { FileText } from 'lucide-react';
import { format } from 'date-fns';

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContracts = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data, error } = await supabase
          .from('contracts')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!error && data) {
          setContracts(data);
        }
      }

      setLoading(false);
    };

    fetchContracts();
  }, []);

  const getRiskColor = (score: number | null) => {
    if (!score) return 'text-gray-600';
    if (score >= 70) return 'text-red-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-green-600';
  };

  const getRiskBadgeColor = (score: number | null) => {
    if (!score) return 'bg-gray-100 text-gray-600';
    if (score >= 70) return 'bg-red-100 text-red-700';
    if (score >= 40) return 'bg-orange-100 text-orange-700';
    return 'bg-green-100 text-green-700';
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-gray-600">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#0A192F] mb-2">
          Mes Contrats
        </h1>
        <p className="text-gray-600 text-lg">
          Consultez l'historique de vos analyses de contrats
        </p>
      </div>

      {contracts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-2">
              Aucun contrat analysé pour le moment
            </p>
            <p className="text-gray-500">
              Uploadez votre premier contrat pour commencer
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {contracts.map((contract) => (
            <Card
              key={contract.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
            >
              <CardContent className="py-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="flex-shrink-0">
                      <FileText className="h-10 w-10 text-[#10B981]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-[#0A192F] mb-1">
                        {contract.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-1">
                        {contract.file_name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Analysé le{' '}
                        {format(new Date(contract.created_at), 'dd MMMM yyyy')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {contract.risk_score !== null && (
                      <div className="text-right">
                        <div className={`text-3xl font-bold ${getRiskColor(contract.risk_score)}`}>
                          {contract.risk_score}%
                        </div>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getRiskBadgeColor(contract.risk_score)}`}>
                          {contract.risk_score >= 70
                            ? 'Risque Élevé'
                            : contract.risk_score >= 40
                            ? 'Risque Modéré'
                            : 'Risque Faible'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {contract.analysis_result?.global_summary && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
                      {contract.analysis_result.global_summary}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
