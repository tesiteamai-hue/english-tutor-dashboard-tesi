import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'

// Supabase con service role (solo server-side)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // usa service role per bypass RLS
)

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  // Verifica il secret del webhook
  const secret = req.headers.get('x-webhook-secret')
  if (secret !== process.env.WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { user_email, lesson_date, duration_minutes, topic, transcript, raw_report, google_drive_url } = body

  // Trova l'utente per email
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', user_email)
    .single()

  if (!profile) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // Analizza il report con Claude API
  const aiAnalysis = await analyzeReportWithClaude(transcript || raw_report, topic)

  // Salva la lezione
  const { data: lesson, error } = await supabase
    .from('lessons')
    .insert({
      user_id: profile.id,
      lesson_date: lesson_date || new Date().toISOString(),
      duration_minutes,
      topic,
      transcript,
      raw_report,
      google_drive_url,
      grammar_score: aiAnalysis.scores.grammar,
      vocabulary_score: aiAnalysis.scores.vocabulary,
      fluency_score: aiAnalysis.scores.fluency,
      pronunciation_score: aiAnalysis.scores.pronunciation,
      overall_score: aiAnalysis.scores.overall,
      ai_summary: aiAnalysis.summary,
      ai_strengths: aiAnalysis.strengths,
      ai_weaknesses: aiAnalysis.weaknesses,
    })
    .select()
    .single()

  if (error || !lesson) {
    return NextResponse.json({ error: 'Failed to save lesson' }, { status: 500 })
  }

  // Genera suggerimenti e salva
  await supabase.from('suggestions').insert(
    aiAnalysis.suggestions.map((s: Record<string, unknown>) => ({
      user_id: profile.id,
      lesson_id: lesson.id,
      ...s,
    }))
  )

  // Genera esercizi e salva
  await supabase.from('exercises').insert(
    aiAnalysis.exercises.map((e: Record<string, unknown>) => ({
      user_id: profile.id,
      lesson_id: lesson.id,
      ...e,
    }))
  )

  // Aggiorna statistiche profilo
  await supabase.rpc('increment_lesson_stats', {
    p_user_id: profile.id,
    p_minutes: duration_minutes || 30,
  })

  return NextResponse.json({ success: true, lesson_id: lesson.id })
}

async function analyzeReportWithClaude(text: string, topic: string) {
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: `Sei un esperto di insegnamento dell'inglese. Analizza questo report/trascritto di una lezione di inglese e restituisci SOLO un JSON valido (senza backtick o markdown).

Topic: ${topic}
Report/Trascritto: ${text}

Restituisci questo JSON esatto:
{
  "scores": {
    "grammar": <0-100>,
    "vocabulary": <0-100>,
    "fluency": <0-100>,
    "pronunciation": <0-100>,
    "overall": <media dei 4>
  },
  "summary": "<2-3 frasi in italiano sul progresso dello studente>",
  "strengths": ["punto di forza 1", "punto di forza 2", "punto di forza 3"],
  "weaknesses": ["area di miglioramento 1", "area di miglioramento 2"],
  "suggestions": [
    {
      "type": "tip",
      "title": "<titolo breve>",
      "content": "<consiglio pratico in italiano>",
      "skill_area": "<grammar|vocabulary|fluency|pronunciation>",
      "difficulty": "<easy|medium|hard>"
    }
  ],
  "exercises": [
    {
      "type": "fill_blank",
      "title": "<titolo esercizio>",
      "skill_area": "<grammar|vocabulary|fluency|pronunciation>",
      "difficulty": "<easy|medium|hard>",
      "content": { "instructions": "<istruzioni>", "sentences": [{"text": "<frase con ___>", "answer": "<risposta>"}] }
    }
  ]
}`,
    }],
  })

  const responseText = (message.content[0] as { type: string; text: string }).text
  return JSON.parse(responseText)
}
