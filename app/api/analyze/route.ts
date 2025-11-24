import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;

    if (!file || !userId) {
      return NextResponse.json(
        { error: 'Fichier et userId requis' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('plan_type, contracts_limit, contracts_used, current_period_end')
      .eq('user_id', userId)
      .maybeSingle();

    if (subError || !subscription) {
      return NextResponse.json(
        { error: 'Abonnement non trouvé' },
        { status: 404 }
      );
    }

    const now = new Date();
    const periodEnd = new Date(subscription.current_period_end);
    let currentUsed = subscription.contracts_used;

    if (periodEnd < now) {
      currentUsed = 0;
      const nextPeriodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      await supabase
        .from('subscriptions')
        .update({
          contracts_used: 0,
          current_period_start: now.toISOString(),
          current_period_end: nextPeriodEnd.toISOString()
        })
        .eq('user_id', userId);
    }

    const limit = subscription.contracts_limit;

    if (limit !== -1 && currentUsed >= limit) {
      return NextResponse.json(
        {
          error: 'Limite d\'analyses atteinte',
          message: `Vous avez atteint votre limite de ${limit} analyses par mois. Passez à un plan supérieur pour continuer.`,
          limitReached: true,
          currentPlan: subscription.plan_type
        },
        { status: 403 }
      );
    }

    if (!file.type.includes('pdf')) {
      return NextResponse.json(
        { error: 'Seuls les fichiers PDF sont acceptés' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');

    const prompt = `Tu es un juriste d'entreprise d'élite, spécialisé en droit des affaires français (Code de Commerce, Droit Civil). Ta mission est d'analyser le contrat PDF suivant pour un fondateur de PME française qui n'y connaît rien en droit. Tu dois être pragmatique et direct.

Ton analyse doit identifier les clauses, les résumer en langage 100% simple, et leur assigner un niveau de risque.

Ne rédige jamais de salutation, d'introduction ou de conclusion. Réponds uniquement avec un objet JSON valide.

La structure JSON doit être la suivante :

{
  "contract_title": "Nom du contrat ou type (ex: 'Contrat de Prestation de Service')",
  "global_summary": "Un résumé global du contrat en 2 ou 3 phrases très simples, expliquant le but du contrat.",
  "risk_score_percent": 85,
  "analysis_cards": [
    {
      "clause_title": "Clause de Paiement",
      "risk_level": "orange",
      "summary_simple": "Le client vous paiera à 60 jours après la fin du mois. C'est plus long que la norme (30 jours).",
      "recommendation": "Essayez de négocier un paiement à '30 jours date de facture' pour améliorer votre trésorerie."
    },
    {
      "clause_title": "Propriété Intellectuelle",
      "risk_level": "red",
      "summary_simple": "Attention : cette clause stipule que vous cédez au client TOUS les droits de propriété intellectuelle sur TOUT ce que vous produisez, pour toujours et pour le monde entier.",
      "recommendation": "C'est une clause dangereuse (abusive). Demandez à la limiter à l'objet de la mission et pour la durée du contrat."
    },
    {
      "clause_title": "Confidentialité",
      "risk_level": "green",
      "summary_simple": "C'est une clause de confidentialité classique. Les deux parties s'engagent à garder le secret sur les informations échangées.",
      "recommendation": "Clause standard. Rien à signaler."
    }
  ]
}

Analyse maintenant le contrat PDF ci-dessous.`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
                {
                  inline_data: {
                    mime_type: 'application/pdf',
                    data: base64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            topK: 32,
            topP: 1,
            maxOutputTokens: 8192,
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorData = await geminiResponse.json();
      console.error('Gemini API error:', errorData);
      throw new Error('Erreur lors de l\'appel à l\'API Gemini');
    }

    const geminiData = await geminiResponse.json();
    const analysisText = geminiData.candidates[0].content.parts[0].text;

    const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Format de réponse invalide');
    }

    const analysis = JSON.parse(jsonMatch[0]);

    const { data: contract, error: insertError } = await supabase
      .from('contracts')
      .insert({
        user_id: userId,
        title: analysis.contract_title || file.name,
        file_name: file.name,
        file_type: file.type,
        analysis_status: 'completed',
        analysis_result: analysis,
        risk_score: analysis.risk_score_percent,
      })
      .select()
      .maybeSingle();

    if (insertError) {
      throw insertError;
    }

    await supabase
      .from('subscriptions')
      .update({ contracts_used: currentUsed + 1 })
      .eq('user_id', userId);

    return NextResponse.json({
      success: true,
      analysis,
      contractId: contract?.id,
      remainingAnalyses: limit === -1 ? -1 : limit - (currentUsed + 1),
      subscriptionPlan: subscription.plan_type
    });
  } catch (error: any) {
    console.error('Error analyzing contract:', error);
    return NextResponse.json(
      {
        error: 'Erreur lors de l\'analyse du contrat',
        details: error?.message || String(error)
      },
      { status: 500 }
    );
  }
}
