'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { mockProfile, mockLessons, mockProgressData, mockSuggestions, mockExercises } from '@/lib/mockData'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
  BookOpen, TrendingUp, Lightbulb, Dumbbell, LogOut, ChevronRight,
  CheckCircle2, Circle, Star, Calendar, Clock, ExternalLink, Award, Flame
} from 'lucide-react'

type Tab = 'overview' | 'reports' | 'suggestions' | 'exercises'

function ScoreRing({ score, size = 80, strokeWidth = 6, label }: {
  score: number; size?: number; strokeWidth?: number; label?: string
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 80 ? '#5a7a6a' : score >= 65 ? '#c9a84c' : '#b85c38'

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="var(--cream)" strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }}
        />
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle"
          style={{ transform: 'rotate(90deg)', transformOrigin: 'center', fill: color, fontSize: size * 0.22, fontWeight: 600, fontFamily: 'DM Sans' }}>
          {score}
        </text>
      </svg>
      {label && <span className="text-xs font-medium" style={{ color: 'var(--muted)' }}>{label}</span>}
    </div>
  )
}

function StatCard({ icon, label, value, sub }: { icon: string; label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-2xl p-5 fade-up fade-up-1" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
      <div className="text-2xl mb-2">{icon}</div>
      <div className="font-display text-2xl font-semibold" style={{ color: 'var(--ink)' }}>{value}</div>
      <div className="text-xs font-medium mt-0.5" style={{ color: 'var(--muted)' }}>{label}</div>
      {sub && <div className="text-xs mt-1" style={{ color: 'var(--sage)' }}>{sub}</div>}
    </div>
  )
}

function LevelBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    Beginner: '#e8d5a3',
    Elementary: '#c9a84c',
    Intermediate: '#5a7a6a',
    'Upper-Intermediate': '#3a5a4a',
    Advanced: '#0f0e0c',
  }
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium"
      style={{ background: colors[level] || '#c9a84c', color: level === 'Advanced' ? 'white' : 'var(--ink)' }}>
      <Star size={10} />
      {level}
    </span>
  )
}

function DashboardContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const isDemo = searchParams.get('demo') === 'true'
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [profile, setProfile] = useState(isDemo ? mockProfile : null)
  const [lessons] = useState(mockLessons)
  const [suggestions, setSuggestions] = useState(mockSuggestions)
  const [exercises] = useState(mockExercises)
  const [selectedLesson, setSelectedLesson] = useState<typeof mockLessons[0] | null>(null)
  const [activeExercise, setActiveExercise] = useState<typeof mockExercises[0] | null>(null)
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<number, number>>({})

  useEffect(() => {
    if (!isDemo) {
      supabase.auth.getUser().then(({ data }) => {
        if (!data.user) router.push('/')
        else {
          supabase.from('profiles').select('*').eq('id', data.user.id).single()
            .then(({ data: p }) => { if (p) setProfile(p) })
        }
      })
    }
  }, [isDemo, router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const toggleSuggestion = (id: string) => {
    setSuggestions(prev => prev.map(s => s.id === id ? { ...s, is_completed: !s.is_completed } : s))
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--paper)' }}>
        <div className="text-center">
          <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-3"
            style={{ borderColor: 'var(--gold)', borderTopColor: 'transparent' }} />
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Caricamento...</p>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview' as Tab, label: 'Panoramica', icon: TrendingUp },
    { id: 'reports' as Tab, label: 'Lezioni', icon: BookOpen },
    { id: 'suggestions' as Tab, label: 'Suggerimenti', icon: Lightbulb },
    { id: 'exercises' as Tab, label: 'Esercizi', icon: Dumbbell },
  ]

  return (
    <div className="min-h-screen" style={{ background: 'var(--paper)' }}>
      {/* Top bar */}
      <header className="sticky top-0 z-20 px-6 py-4 flex items-center justify-between"
        style={{ background: 'rgba(250,248,244,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg"
            style={{ background: 'var(--gold)' }}>🎓</div>
          <div>
            <p className="font-display text-base font-semibold leading-tight" style={{ color: 'var(--ink)' }}>
              {profile.full_name}
            </p>
            <div className="flex items-center gap-2">
              <LevelBadge level={profile.level} />
              {isDemo && (
                <span className="text-xs px-2 py-0.5 rounded-full"
                  style={{ background: 'var(--gold-light)', color: 'var(--ink)' }}>Demo</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm font-medium" style={{ color: 'var(--rust)' }}>
            <Flame size={16} />
            {profile.streak_days} giorni
          </div>
          {!isDemo && (
            <button onClick={handleLogout} className="p-2 rounded-xl transition-all hover:opacity-70"
              style={{ color: 'var(--muted)' }}>
              <LogOut size={18} />
            </button>
          )}
        </div>
      </header>

      {/* Tabs */}
      <nav className="px-6 pt-4 pb-0 flex gap-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background: activeTab === id ? 'var(--gold)' : 'transparent',
              color: activeTab === id ? 'white' : 'var(--muted)',
            }}>
            <Icon size={15} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </nav>

      <main className="px-6 py-6 max-w-5xl mx-auto">

        {/* ── OVERVIEW ── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon="📚" label="Lezioni totali" value={profile.total_lessons} sub="+3 questo mese" />
              <StatCard icon="⏱️" label="Ore di studio" value={`${Math.round(profile.total_minutes / 60)}h`} sub={`${profile.total_minutes} minuti`} />
              <StatCard icon="🔥" label="Serie attiva" value={`${profile.streak_days}gg`} sub="Continua così!" />
              <StatCard icon="🎯" label="Punteggio medio" value="74" sub="↑ +4 rispetto al mese scorso" />
            </div>

            {/* Last lesson scores */}
            {lessons[0] && (
              <div className="rounded-2xl p-6 fade-up fade-up-2" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--ink)' }}>Ultima lezione</h2>
                    <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>{lessons[0].topic}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
                    <Calendar size={13} />
                    {new Date(lessons[0].lesson_date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}
                    <Clock size={13} className="ml-1" />
                    {lessons[0].duration_minutes} min
                  </div>
                </div>
                <div className="flex justify-around">
                  <ScoreRing score={lessons[0].grammar_score} label="Grammar" />
                  <ScoreRing score={lessons[0].vocabulary_score} label="Vocabulary" />
                  <ScoreRing score={lessons[0].fluency_score} label="Fluency" />
                  <ScoreRing score={lessons[0].pronunciation_score} label="Pronunciation" />
                  <ScoreRing score={lessons[0].overall_score} size={90} label="Overall" strokeWidth={7} />
                </div>
                {lessons[0].ai_summary && (
                  <p className="mt-5 text-sm leading-relaxed px-4 py-3 rounded-xl"
                    style={{ background: 'var(--cream)', color: 'var(--ink)', borderLeft: '3px solid var(--gold)' }}>
                    {lessons[0].ai_summary}
                  </p>
                )}
              </div>
            )}

            {/* Progress chart */}
            <div className="rounded-2xl p-6 fade-up fade-up-3" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
              <h2 className="font-display text-lg font-semibold mb-5" style={{ color: 'var(--ink)' }}>Progressi nel tempo</h2>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={mockProgressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="week" tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[40, 100]} tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="grammar" stroke="#5a7a6a" strokeWidth={2} dot={false} name="Grammar" />
                  <Line type="monotone" dataKey="vocabulary" stroke="#c9a84c" strokeWidth={2} dot={false} name="Vocabulary" />
                  <Line type="monotone" dataKey="fluency" stroke="#b85c38" strokeWidth={2} dot={false} name="Fluency" />
                  <Line type="monotone" dataKey="pronunciation" stroke="#8a8578" strokeWidth={2} dot={false} name="Pronunciation" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Quick links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 fade-up fade-up-4">
              {[
                { tab: 'suggestions' as Tab, icon: '💡', title: `${suggestions.filter(s => !s.is_completed).length} suggerimenti attivi`, sub: 'Personalizzati dalla tua ultima lezione' },
                { tab: 'exercises' as Tab, icon: '✏️', title: `${exercises.filter(e => !e.is_completed).length} esercizi da completare`, sub: 'Generati dall\'AI sui tuoi punti deboli' },
              ].map(({ tab, icon, title, sub }) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className="rounded-2xl p-5 text-left flex items-center justify-between transition-all hover:opacity-90 active:scale-[0.99]"
                  style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{icon}</span>
                    <div>
                      <p className="font-medium text-sm" style={{ color: 'var(--ink)' }}>{title}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{sub}</p>
                    </div>
                  </div>
                  <ChevronRight size={18} style={{ color: 'var(--muted)' }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── REPORTS ── */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--ink)' }}>Report delle lezioni</h2>
            {selectedLesson ? (
              <div className="space-y-4">
                <button onClick={() => setSelectedLesson(null)}
                  className="flex items-center gap-2 text-sm transition-all hover:opacity-70"
                  style={{ color: 'var(--muted)' }}>
                  ← Torna alla lista
                </button>
                <div className="rounded-2xl p-6" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                  <h3 className="font-display text-lg font-semibold" style={{ color: 'var(--ink)' }}>{selectedLesson.topic}</h3>
                  <div className="flex items-center gap-4 mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                    <span className="flex items-center gap-1"><Calendar size={12} />
                      {new Date(selectedLesson.lesson_date).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </span>
                    <span className="flex items-center gap-1"><Clock size={12} />{selectedLesson.duration_minutes} minuti</span>
                  </div>
                  <div className="flex justify-around mt-6">
                    <ScoreRing score={selectedLesson.grammar_score} label="Grammar" />
                    <ScoreRing score={selectedLesson.vocabulary_score} label="Vocabulary" />
                    <ScoreRing score={selectedLesson.fluency_score} label="Fluency" />
                    <ScoreRing score={selectedLesson.pronunciation_score} label="Pronunciation" />
                  </div>
                  <p className="mt-5 text-sm leading-relaxed px-4 py-3 rounded-xl"
                    style={{ background: 'var(--cream)', color: 'var(--ink)', borderLeft: '3px solid var(--gold)' }}>
                    {selectedLesson.ai_summary}
                  </p>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="rounded-xl p-4" style={{ background: '#f0fdf4' }}>
                      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--sage)' }}>✅ PUNTI DI FORZA</p>
                      {selectedLesson.ai_strengths.map((s, i) => (
                        <p key={i} className="text-xs mt-1" style={{ color: 'var(--ink)' }}>• {s}</p>
                      ))}
                    </div>
                    <div className="rounded-xl p-4" style={{ background: '#fff8f0' }}>
                      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--rust)' }}>📍 DA MIGLIORARE</p>
                      {selectedLesson.ai_weaknesses.map((w, i) => (
                        <p key={i} className="text-xs mt-1" style={{ color: 'var(--ink)' }}>• {w}</p>
                      ))}
                    </div>
                  </div>
                  {selectedLesson.google_drive_url && selectedLesson.google_drive_url !== '#' && (
                    <a href={selectedLesson.google_drive_url} target="_blank" rel="noreferrer"
                      className="mt-4 flex items-center gap-2 text-sm font-medium hover:opacity-70 transition-all"
                      style={{ color: 'var(--sage)' }}>
                      <ExternalLink size={14} /> Apri su Google Drive
                    </a>
                  )}
                </div>
              </div>
            ) : (
              lessons.map((lesson) => (
                <button key={lesson.id} onClick={() => setSelectedLesson(lesson)}
                  className="w-full rounded-2xl p-5 text-left flex items-center justify-between transition-all hover:shadow-sm"
                  style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center font-display text-lg font-semibold"
                      style={{ background: 'var(--cream)', color: 'var(--gold)' }}>
                      {lesson.overall_score}
                    </div>
                    <div>
                      <p className="font-medium text-sm" style={{ color: 'var(--ink)' }}>{lesson.topic}</p>
                      <p className="text-xs mt-0.5 flex items-center gap-2" style={{ color: 'var(--muted)' }}>
                        <Calendar size={11} />
                        {new Date(lesson.lesson_date).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}
                        <Clock size={11} />
                        {lesson.duration_minutes} min
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} style={{ color: 'var(--muted)' }} />
                </button>
              ))
            )}
          </div>
        )}

        {/* ── SUGGESTIONS ── */}
        {activeTab === 'suggestions' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--ink)' }}>Suggerimenti personalizzati</h2>
              <span className="text-xs px-2.5 py-1 rounded-full"
                style={{ background: 'var(--gold-light)', color: 'var(--ink)' }}>
                {suggestions.filter(s => !s.is_completed).length} attivi
              </span>
            </div>
            {['focus_area', 'tip'].map(type => {
              const items = suggestions.filter(s => s.type === type)
              if (!items.length) return null
              return (
                <div key={type}>
                  <p className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                    {type === 'focus_area' ? '🎯 Aree prioritarie' : '💡 Consigli pratici'}
                  </p>
                  <div className="space-y-3">
                    {items.map(s => (
                      <div key={s.id} className="rounded-2xl p-5 transition-all"
                        style={{
                          background: 'var(--card)',
                          border: `1px solid ${s.is_completed ? 'var(--border)' : 'var(--border)'}`,
                          opacity: s.is_completed ? 0.6 : 1,
                        }}>
                        <div className="flex items-start gap-3">
                          <button onClick={() => toggleSuggestion(s.id)} className="mt-0.5 flex-shrink-0">
                            {s.is_completed
                              ? <CheckCircle2 size={20} style={{ color: 'var(--sage)' }} />
                              : <Circle size={20} style={{ color: 'var(--border)' }} />
                            }
                          </button>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-sm" style={{ color: 'var(--ink)', textDecoration: s.is_completed ? 'line-through' : 'none' }}>
                                {s.title}
                              </p>
                              <span className="text-xs px-2 py-0.5 rounded-full capitalize"
                                style={{ background: 'var(--cream)', color: 'var(--muted)' }}>
                                {s.skill_area} · {s.difficulty}
                              </span>
                            </div>
                            <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--muted)' }}>
                              {s.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* ── EXERCISES ── */}
        {activeTab === 'exercises' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--ink)' }}>Esercizi</h2>
            {activeExercise ? (
              <div className="space-y-4">
                <button onClick={() => { setActiveExercise(null); setExerciseAnswers({}) }}
                  className="flex items-center gap-2 text-sm hover:opacity-70 transition-all"
                  style={{ color: 'var(--muted)' }}>← Torna agli esercizi</button>

                <div className="rounded-2xl p-6" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                  <h3 className="font-display text-lg font-semibold mb-1" style={{ color: 'var(--ink)' }}>{activeExercise.title}</h3>
                  <p className="text-xs mb-5" style={{ color: 'var(--muted)' }}>{activeExercise.type.replace('_', ' ')} · {activeExercise.skill_area} · {activeExercise.difficulty}</p>
                  <p className="text-sm mb-5 font-medium" style={{ color: 'var(--ink)' }}>
                    {(activeExercise.content as Record<string, string>).instructions}
                  </p>

                  {activeExercise.type === 'multiple_choice' && (
                    <div className="space-y-5">
                      {((activeExercise.content as Record<string, unknown>).questions as Array<{ question: string; options: string[]; answer: number }>).map((q, qi) => (
                        <div key={qi}>
                          <p className="text-sm font-medium mb-3" style={{ color: 'var(--ink)' }}>{qi + 1}. {q.question}</p>
                          <div className="grid grid-cols-2 gap-2">
                            {q.options.map((opt, oi) => {
                              const answered = exerciseAnswers[qi] !== undefined
                              const isSelected = exerciseAnswers[qi] === oi
                              const isCorrect = oi === q.answer
                              let bg = 'var(--cream)'
                              let border = 'var(--border)'
                              if (answered && isSelected && isCorrect) { bg = '#f0fdf4'; border = '#86efac' }
                              else if (answered && isSelected && !isCorrect) { bg = '#fef2f2'; border = '#fca5a5' }
                              else if (answered && isCorrect) { bg = '#f0fdf4'; border = '#86efac' }
                              return (
                                <button key={oi} disabled={answered}
                                  onClick={() => setExerciseAnswers(prev => ({ ...prev, [qi]: oi }))}
                                  className="p-3 rounded-xl text-left text-sm transition-all"
                                  style={{ background: bg, border: `1.5px solid ${border}`, color: 'var(--ink)' }}>
                                  {opt}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeExercise.type === 'fill_blank' && (
                    <div className="space-y-4">
                      {((activeExercise.content as Record<string, unknown>).sentences as Array<{ text: string; answer: string }>).map((s, i) => (
                        <div key={i} className="p-4 rounded-xl" style={{ background: 'var(--cream)' }}>
                          <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>{i + 1}. {s.text}</p>
                          <p className="text-xs mt-2 font-medium" style={{ color: 'var(--sage)' }}>→ {s.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeExercise.type === 'writing' && (
                    <div>
                      <div className="p-4 rounded-xl mb-4" style={{ background: 'var(--cream)' }}>
                        <p className="text-sm" style={{ color: 'var(--ink)' }}>{(activeExercise.content as Record<string, string>).prompt}</p>
                      </div>
                      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--muted)' }}>ESPRESSIONI CHIAVE:</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {((activeExercise.content as Record<string, unknown>).key_phrases as string[]).map((p, i) => (
                          <span key={i} className="text-xs px-3 py-1 rounded-full"
                            style={{ background: 'var(--gold-light)', color: 'var(--ink)', fontFamily: 'JetBrains Mono' }}>
                            {p}
                          </span>
                        ))}
                      </div>
                      <textarea
                        className="w-full p-4 rounded-xl text-sm outline-none resize-none"
                        rows={6}
                        placeholder="Scrivi qui la tua risposta..."
                        style={{ background: 'var(--cream)', border: '1px solid var(--border)', color: 'var(--ink)' }}
                      />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              exercises.map(ex => (
                <button key={ex.id} onClick={() => setActiveExercise(ex)}
                  className="w-full rounded-2xl p-5 text-left flex items-center justify-between transition-all hover:shadow-sm"
                  style={{ background: 'var(--card)', border: '1px solid var(--border)', opacity: ex.is_completed ? 0.65 : 1 }}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                      style={{ background: 'var(--cream)' }}>
                      {ex.type === 'multiple_choice' ? '🔤' : ex.type === 'fill_blank' ? '✏️' : ex.type === 'writing' ? '📝' : '🎤'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm" style={{ color: 'var(--ink)' }}>{ex.title}</p>
                        {ex.is_completed && <Award size={14} style={{ color: 'var(--gold)' }} />}
                      </div>
                      <p className="text-xs mt-0.5 capitalize" style={{ color: 'var(--muted)' }}>
                        {ex.skill_area} · {ex.difficulty}
                        {ex.score !== null && ` · Punteggio: ${ex.score}/100`}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} style={{ color: 'var(--muted)' }} />
                </button>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--paper)' }}><p>Caricamento...</p></div>}>
      <DashboardContent />
    </Suspense>
  )
}
