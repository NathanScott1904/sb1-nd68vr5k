import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST() {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
  );

  await supabase.auth.signOut();

  return NextResponse.json({ message: 'Déconnexion réussie' });
}
