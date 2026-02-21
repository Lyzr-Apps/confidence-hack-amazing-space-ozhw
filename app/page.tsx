'use client'

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { FiSend, FiCopy, FiSave, FiRefreshCw, FiTrash2, FiSearch, FiChevronDown, FiChevronUp, FiClock, FiFilm, FiHash, FiBookOpen, FiMessageSquare, FiX, FiCheck, FiAlertCircle, FiPlay, FiEye, FiGrid, FiList, FiPlus, FiSettings, FiHome, FiFolder, FiMenu, FiArrowLeft } from 'react-icons/fi'
import { cn } from '@/lib/utils'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface KeyStudy {
  title: string
  finding: string
  year: string
}

interface ResearchData {
  definition: string
  key_studies: KeyStudy[]
  real_world_examples: string[]
  misconceptions: string[]
  suggested_hooks: string[]
  summary: string
}

interface Scene {
  scene_number: number
  time_range: string
  visual_description: string
  voiceover_text: string
  text_overlay: string
  audio_direction: string
}

interface ProductionNotes {
  mood: string
  music_style: string
  editing_techniques: string[]
  thumbnail_tips: string
}

interface ScriptData {
  title: string
  total_duration: string
  scenes: Scene[]
  production_notes: ProductionNotes
}

interface Hashtags {
  high_volume: string[]
  niche: string[]
  trending: string[]
  platform_specific: string[]
}

interface PostingTips {
  best_time: string
  series_potential: string
  engagement_prompt: string
}

interface CaptionData {
  primary_caption: string
  alternative_captions: string[]
  hook_line: string
  hashtags: Hashtags
  posting_tips: PostingTips
}

interface ScriptPackage {
  research: ResearchData
  script: ScriptData
  caption: CaptionData
}

interface SavedScript extends ScriptPackage {
  id: string
  topic: string
  duration: string
  tone: string
  platform: string
  createdAt: string
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const AGENT_ID = '6999589dfc4ac560ff18644c'
const STORAGE_KEY = 'braineeter_scripts'

const DURATION_OPTIONS = ['8-10s', '12-15s', '20-30s']
const TONE_OPTIONS = ['Dark/Authoritative', 'Playful', 'Neutral']
const PLATFORM_OPTIONS = ['TikTok', 'Instagram Reels', 'YouTube Shorts']
const EXAMPLE_TOPICS = ['Dunning-Kruger Effect', 'Confirmation Bias', 'Halo Effect', 'Anchoring Bias', 'Cognitive Dissonance']

const SAMPLE_DATA: ScriptPackage = {
  research: {
    definition: 'The Dunning-Kruger Effect is a cognitive bias in which people with limited knowledge or competence in a given intellectual or social domain greatly overestimate their own knowledge or competence relative to objective criteria or to the performance of their peers.',
    key_studies: [
      { title: 'Unskilled and Unaware of It', finding: 'Participants scoring in the bottom quartile on tests of humor, grammar, and logic grossly overestimated their test performance and ability.', year: '1999' },
      { title: 'Why People Fail to Recognize Their Own Incompetence', finding: 'The skills that engender competence in a particular domain are often the very same skills necessary to evaluate competence in that domain.', year: '2003' },
      { title: 'How Unaware Are the Unskilled?', finding: 'Bottom-quartile performers\' self-assessments were more than 2 standard deviations above their actual scores.', year: '2008' },
    ],
    real_world_examples: [
      'A new driver who feels extremely confident after passing their test, weaving through traffic without realizing the risks they are taking.',
      'Someone who reads one article about investing and immediately starts giving complex financial advice to friends and family.',
      'A first-time cook who watches a few YouTube tutorials and believes they can run a professional kitchen.',
    ],
    misconceptions: [
      'It only affects unintelligent people -- in reality, everyone experiences it in areas outside their expertise.',
      'It means dumb people think they are smart -- the effect is about domain-specific knowledge gaps, not general intelligence.',
      'Experts are immune -- experts sometimes underestimate themselves (the flip side of the effect).',
    ],
    suggested_hooks: [
      'The dumbest people think they are geniuses. Here is the science behind it.',
      'You are probably an expert at something you actually suck at. Let me explain.',
      'There is a scientific reason why bad drivers think they are amazing.',
    ],
    summary: 'The Dunning-Kruger Effect reveals that incompetence robs people of the ability to recognize their own incompetence, creating a dangerous feedback loop of overconfidence in domains where they have the least expertise.',
  },
  script: {
    title: 'The Dunning-Kruger Trap: Why the Least Skilled Are the Most Confident',
    total_duration: '12-15 seconds',
    scenes: [
      {
        scene_number: 1,
        time_range: '0:00-0:03',
        visual_description: 'Close-up of someone confidently adjusting glasses, smirking at the camera. Quick zoom-in effect.',
        voiceover_text: 'The dumbest people in the room always think they are the smartest.',
        text_overlay: 'THE DUNNING-KRUGER EFFECT',
        audio_direction: 'Sharp bass drop on the word "smartest." Dark ambient tone.',
      },
      {
        scene_number: 2,
        time_range: '0:03-0:07',
        visual_description: 'Split screen: left side shows a graph of the Dunning-Kruger curve, right side shows B-roll of people confidently making mistakes.',
        voiceover_text: 'In 1999, psychologists Dunning and Kruger proved that the less you know, the more you THINK you know.',
        text_overlay: 'LESS KNOWLEDGE = MORE CONFIDENCE',
        audio_direction: 'Building tension with low synth pad.',
      },
      {
        scene_number: 3,
        time_range: '0:07-0:11',
        visual_description: 'Montage of everyday examples: bad parallel parking, burnt cooking, overconfident gym form.',
        voiceover_text: 'That friend who gives medical advice from a Google search? Classic Dunning-Kruger.',
        text_overlay: '"I did my own research"',
        audio_direction: 'Slight comedic undertone, then back to serious.',
      },
      {
        scene_number: 4,
        time_range: '0:11-0:15',
        visual_description: 'Direct-to-camera close-up, dramatic lighting. Slow zoom.',
        voiceover_text: 'The cure? Assume you know less than you think. The smartest people always do.',
        text_overlay: 'STAY HUMBLE. STAY CURIOUS.',
        audio_direction: 'Resolve with a clean piano note. Silence at the end for impact.',
      },
    ],
    production_notes: {
      mood: 'Dark, authoritative, slightly provocative with a redemptive ending',
      music_style: 'Dark ambient/trap hybrid with cinematic bass drops',
      editing_techniques: ['Quick cuts on beat drops', 'Ken Burns zoom on text overlays', 'Glitch transitions between scenes', 'Color grade: high contrast, desaturated with purple tint'],
      thumbnail_tips: 'Use a split image: confident face on one side vs. confused face on other. Bold text: "YOU ARE NOT AS SMART AS YOU THINK" in white/red.',
    },
  },
  caption: {
    primary_caption: 'The less you know, the more confident you are. That is not just an opinion -- it is proven psychology. The Dunning-Kruger Effect explains why the loudest voice in the room is usually the most wrong.',
    alternative_captions: [
      'Ever notice how the worst drivers think they are the best? There is actual science behind this.',
      'Psychology says the people who know the least are the most confident. Here is why that should scare you.',
      'The smartest people in the room? They are usually the quietest. Here is the science.',
    ],
    hook_line: 'The dumbest people think they are geniuses. Science proves it.',
    hashtags: {
      high_volume: ['#psychology', '#mindset', '#facts', '#science', '#knowledge', '#education'],
      niche: ['#dunningkruger', '#cognitivebias', '#metacognition', '#selfawareness', '#criticalthinking'],
      trending: ['#psychologyfacts', '#darkpsychology', '#braintok', '#learnontiktok'],
      platform_specific: ['#fyp', '#viral', '#foryou', '#reels', '#shorts'],
    },
    posting_tips: {
      best_time: 'Tuesday or Thursday, 7-9 PM EST for maximum engagement with educational content audiences',
      series_potential: 'Part of a "Cognitive Bias" series -- follow up with Confirmation Bias, Anchoring Effect, and Halo Effect for a 4-part series',
      engagement_prompt: 'What is a topic where you have seen someone wildly overestimate their knowledge? Drop it below.',
    },
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// Markdown renderer
// ─────────────────────────────────────────────────────────────────────────────

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// ErrorBoundary
// ─────────────────────────────────────────────────────────────────────────────

class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: safe parse response
// ─────────────────────────────────────────────────────────────────────────────

function safeParsePackage(raw: unknown): ScriptPackage {
  let data: Record<string, unknown> = {}
  if (typeof raw === 'string') {
    try { data = JSON.parse(raw) } catch { data = {} }
  } else if (raw && typeof raw === 'object') {
    data = raw as Record<string, unknown>
  }

  const r = (data?.research ?? {}) as Record<string, unknown>
  const s = (data?.script ?? {}) as Record<string, unknown>
  const c = (data?.caption ?? {}) as Record<string, unknown>
  const pn = ((s?.production_notes ?? {}) as Record<string, unknown>)
  const ht = ((c?.hashtags ?? {}) as Record<string, unknown>)
  const pt = ((c?.posting_tips ?? {}) as Record<string, unknown>)

  return {
    research: {
      definition: (r?.definition as string) ?? '',
      key_studies: Array.isArray(r?.key_studies) ? r.key_studies : [],
      real_world_examples: Array.isArray(r?.real_world_examples) ? r.real_world_examples : [],
      misconceptions: Array.isArray(r?.misconceptions) ? r.misconceptions : [],
      suggested_hooks: Array.isArray(r?.suggested_hooks) ? r.suggested_hooks : [],
      summary: (r?.summary as string) ?? '',
    },
    script: {
      title: (s?.title as string) ?? '',
      total_duration: (s?.total_duration as string) ?? '',
      scenes: Array.isArray(s?.scenes) ? s.scenes : [],
      production_notes: {
        mood: (pn?.mood as string) ?? '',
        music_style: (pn?.music_style as string) ?? '',
        editing_techniques: Array.isArray(pn?.editing_techniques) ? pn.editing_techniques : [],
        thumbnail_tips: (pn?.thumbnail_tips as string) ?? '',
      },
    },
    caption: {
      primary_caption: (c?.primary_caption as string) ?? '',
      alternative_captions: Array.isArray(c?.alternative_captions) ? c.alternative_captions : [],
      hook_line: (c?.hook_line as string) ?? '',
      hashtags: {
        high_volume: Array.isArray(ht?.high_volume) ? ht.high_volume : [],
        niche: Array.isArray(ht?.niche) ? ht.niche : [],
        trending: Array.isArray(ht?.trending) ? ht.trending : [],
        platform_specific: Array.isArray(ht?.platform_specific) ? ht.platform_specific : [],
      },
      posting_tips: {
        best_time: (pt?.best_time as string) ?? '',
        series_potential: (pt?.series_potential as string) ?? '',
        engagement_prompt: (pt?.engagement_prompt as string) ?? '',
      },
    },
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: format full script text for clipboard
// ─────────────────────────────────────────────────────────────────────────────

function formatScriptForClipboard(pkg: ScriptPackage): string {
  const lines: string[] = []

  lines.push('=== RESEARCH ===')
  lines.push('')
  lines.push('Definition: ' + (pkg?.research?.definition ?? ''))
  lines.push('')
  const studies = Array.isArray(pkg?.research?.key_studies) ? pkg.research.key_studies : []
  if (studies.length > 0) {
    lines.push('Key Studies:')
    studies.forEach((st) => {
      lines.push('  - ' + (st?.title ?? '') + ' (' + (st?.year ?? '') + '): ' + (st?.finding ?? ''))
    })
    lines.push('')
  }
  const examples = Array.isArray(pkg?.research?.real_world_examples) ? pkg.research.real_world_examples : []
  if (examples.length > 0) {
    lines.push('Real-World Examples:')
    examples.forEach((ex) => lines.push('  - ' + ex))
    lines.push('')
  }
  const misconceptions = Array.isArray(pkg?.research?.misconceptions) ? pkg.research.misconceptions : []
  if (misconceptions.length > 0) {
    lines.push('Misconceptions:')
    misconceptions.forEach((m) => lines.push('  - ' + m))
    lines.push('')
  }
  const hooks = Array.isArray(pkg?.research?.suggested_hooks) ? pkg.research.suggested_hooks : []
  if (hooks.length > 0) {
    lines.push('Suggested Hooks:')
    hooks.forEach((h) => lines.push('  - ' + h))
    lines.push('')
  }
  lines.push('Summary: ' + (pkg?.research?.summary ?? ''))
  lines.push('')
  lines.push('=== SCRIPT ===')
  lines.push('')
  lines.push('Title: ' + (pkg?.script?.title ?? ''))
  lines.push('Duration: ' + (pkg?.script?.total_duration ?? ''))
  lines.push('')
  const scenes = Array.isArray(pkg?.script?.scenes) ? pkg.script.scenes : []
  scenes.forEach((sc) => {
    lines.push('Scene ' + (sc?.scene_number ?? '?') + ' [' + (sc?.time_range ?? '') + ']')
    lines.push('  Visual: ' + (sc?.visual_description ?? ''))
    lines.push('  Voiceover: ' + (sc?.voiceover_text ?? ''))
    lines.push('  Text Overlay: ' + (sc?.text_overlay ?? ''))
    lines.push('  Audio: ' + (sc?.audio_direction ?? ''))
    lines.push('')
  })
  lines.push('Production Notes:')
  lines.push('  Mood: ' + (pkg?.script?.production_notes?.mood ?? ''))
  lines.push('  Music: ' + (pkg?.script?.production_notes?.music_style ?? ''))
  const techniques = Array.isArray(pkg?.script?.production_notes?.editing_techniques) ? pkg.script.production_notes.editing_techniques : []
  if (techniques.length > 0) {
    lines.push('  Techniques: ' + techniques.join(', '))
  }
  lines.push('  Thumbnail: ' + (pkg?.script?.production_notes?.thumbnail_tips ?? ''))
  lines.push('')
  lines.push('=== CAPTION & HASHTAGS ===')
  lines.push('')
  lines.push('Primary Caption: ' + (pkg?.caption?.primary_caption ?? ''))
  lines.push('Hook Line: ' + (pkg?.caption?.hook_line ?? ''))
  lines.push('')
  const altCaptions = Array.isArray(pkg?.caption?.alternative_captions) ? pkg.caption.alternative_captions : []
  if (altCaptions.length > 0) {
    lines.push('Alternative Captions:')
    altCaptions.forEach((ac, i) => lines.push('  ' + (i + 1) + '. ' + ac))
    lines.push('')
  }
  const allTags = [
    ...(Array.isArray(pkg?.caption?.hashtags?.high_volume) ? pkg.caption.hashtags.high_volume : []),
    ...(Array.isArray(pkg?.caption?.hashtags?.niche) ? pkg.caption.hashtags.niche : []),
    ...(Array.isArray(pkg?.caption?.hashtags?.trending) ? pkg.caption.hashtags.trending : []),
    ...(Array.isArray(pkg?.caption?.hashtags?.platform_specific) ? pkg.caption.hashtags.platform_specific : []),
  ]
  if (allTags.length > 0) {
    lines.push('Hashtags: ' + allTags.join(' '))
    lines.push('')
  }
  lines.push('Posting Tips:')
  lines.push('  Best Time: ' + (pkg?.caption?.posting_tips?.best_time ?? ''))
  lines.push('  Series Potential: ' + (pkg?.caption?.posting_tips?.series_potential ?? ''))
  lines.push('  Engagement Prompt: ' + (pkg?.caption?.posting_tips?.engagement_prompt ?? ''))

  return lines.join('\n')
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function CustomSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <label className="block text-[10px] font-semibold text-muted-foreground mb-1.5 tracking-wider uppercase">{label}</label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[hsl(232,16%,32%)] border border-border text-foreground text-sm hover:border-[hsl(265,89%,72%)]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[hsl(265,89%,72%)]/40"
      >
        <span className="truncate">{value}</span>
        {open ? <FiChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-lg bg-[hsl(232,16%,22%)] border border-border shadow-xl shadow-black/30 overflow-hidden">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => { onChange(opt); setOpen(false) }}
              className={cn(
                'w-full text-left px-3 py-2.5 text-sm transition-colors hover:bg-[hsl(232,16%,28%)]',
                opt === value ? 'text-[hsl(265,89%,72%)] font-medium bg-[hsl(232,16%,26%)]' : 'text-foreground'
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function CollapsibleSection({
  title,
  icon,
  defaultOpen = false,
  children,
  accentColor,
}: {
  title: string
  icon: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
  accentColor?: string
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden shadow-lg shadow-black/10">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-secondary/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className={cn('flex-shrink-0', accentColor ?? 'text-[hsl(265,89%,72%)]')}>{icon}</span>
          <span className="font-semibold text-sm text-foreground">{title}</span>
        </div>
        {open ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>
      {open && <div className="px-5 pb-5 border-t border-border/50">{children}</div>}
    </div>
  )
}

function SkeletonLoader() {
  return (
    <div className="space-y-4 p-1">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="skeleton-shimmer h-5 w-1/3 rounded" />
          <div className="skeleton-shimmer h-3 w-full rounded" />
          <div className="skeleton-shimmer h-3 w-5/6 rounded" />
          <div className="skeleton-shimmer h-3 w-2/3 rounded" />
        </div>
      ))}
    </div>
  )
}

function InlineStatus({ text, type }: { text: string; type: 'success' | 'error' }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 text-xs font-medium',
      type === 'success' ? 'text-[hsl(135,94%,60%)]' : 'text-destructive'
    )}>
      {type === 'success' ? <FiCheck className="w-3 h-3" /> : <FiAlertCircle className="w-3 h-3" />}
      {text}
    </span>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Result Panel sub-components
// ─────────────────────────────────────────────────────────────────────────────

function ResearchSection({ research }: { research: ResearchData }) {
  const studies = Array.isArray(research?.key_studies) ? research.key_studies : []
  const examples = Array.isArray(research?.real_world_examples) ? research.real_world_examples : []
  const miscList = Array.isArray(research?.misconceptions) ? research.misconceptions : []
  const hooksList = Array.isArray(research?.suggested_hooks) ? research.suggested_hooks : []

  return (
    <CollapsibleSection title="Research Summary" icon={<FiBookOpen className="w-5 h-5" />} accentColor="text-[hsl(191,97%,70%)]">
      <div className="space-y-5 pt-4">
        {research?.definition && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Definition</h4>
            <p className="text-sm leading-relaxed text-foreground/90">{research.definition}</p>
          </div>
        )}

        {studies.length > 0 && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Key Studies</h4>
            <div className="space-y-2">
              {studies.map((study, i) => (
                <div key={i} className="rounded-lg bg-secondary/60 border border-border/50 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{study?.title ?? ''}</span>
                    {study?.year && (
                      <span className="flex-shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full bg-[hsl(265,89%,72%)]/20 text-[hsl(265,89%,72%)]">{study.year}</span>
                    )}
                  </div>
                  {study?.finding && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{study.finding}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {examples.length > 0 && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Real-World Examples</h4>
            <ul className="space-y-1.5">
              {examples.map((ex, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground/85">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[hsl(135,94%,60%)] flex-shrink-0" />
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {miscList.length > 0 && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Common Misconceptions</h4>
            <ul className="space-y-1.5">
              {miscList.map((m, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground/85">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {hooksList.length > 0 && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Suggested Hooks</h4>
            <div className="space-y-1.5">
              {hooksList.map((hook, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-foreground/85 italic">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[hsl(31,100%,65%)] flex-shrink-0" />
                  <span>{'"' + hook + '"'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {research?.summary && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Summary</h4>
            <div className="text-sm leading-relaxed text-foreground/90">{renderMarkdown(research.summary)}</div>
          </div>
        )}
      </div>
    </CollapsibleSection>
  )
}

function SceneTimeline({ script }: { script: ScriptData }) {
  const scenes = Array.isArray(script?.scenes) ? script.scenes : []

  return (
    <CollapsibleSection title="Scene Timeline" icon={<FiFilm className="w-5 h-5" />} defaultOpen accentColor="text-[hsl(265,89%,72%)]">
      <div className="pt-4">
        {(script?.title || script?.total_duration) && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 gap-2">
            <h3 className="text-base font-bold text-foreground">{script?.title ?? ''}</h3>
            {script?.total_duration && (
              <span className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-full bg-[hsl(265,89%,72%)]/20 text-[hsl(265,89%,72%)] border border-[hsl(265,89%,72%)]/30 self-start">
                <FiClock className="w-3 h-3" />
                {script.total_duration}
              </span>
            )}
          </div>
        )}

        {scenes.length > 0 && (
          <div className="relative">
            <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gradient-to-b from-[hsl(265,89%,72%)] via-[hsl(191,97%,70%)] to-[hsl(135,94%,60%)]" />
            <div className="space-y-4">
              {scenes.map((scene, i) => (
                <div key={i} className="relative pl-10">
                  <div className="absolute left-[9px] top-4 w-[13px] h-[13px] rounded-full bg-[hsl(265,89%,72%)] border-2 border-card shadow-md shadow-[hsl(265,89%,72%)]/30 z-10" />
                  <div className="rounded-lg bg-secondary/60 border border-border/50 p-4 hover:border-[hsl(265,89%,72%)]/30 transition-colors">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[hsl(265,89%,72%)] text-white">SCENE {scene?.scene_number ?? (i + 1)}</span>
                      <span className="text-xs font-mono text-muted-foreground">{scene?.time_range ?? ''}</span>
                    </div>
                    {scene?.visual_description && (
                      <div className="mb-2.5">
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">Visual</span>
                        <p className="text-sm text-foreground/80 mt-0.5">{scene.visual_description}</p>
                      </div>
                    )}
                    {scene?.voiceover_text && (
                      <div className="mb-2.5 bg-[hsl(265,89%,72%)]/10 rounded-lg px-3 py-2 border-l-2 border-[hsl(265,89%,72%)]">
                        <span className="text-[10px] font-semibold uppercase text-[hsl(265,89%,72%)] tracking-wider">Voiceover</span>
                        <p className="text-sm text-foreground mt-0.5 font-medium">{scene.voiceover_text}</p>
                      </div>
                    )}
                    {scene?.text_overlay && (
                      <div className="mb-2.5">
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">Text Overlay</span>
                        <p className="text-sm text-[hsl(31,100%,65%)] font-mono mt-0.5">{scene.text_overlay}</p>
                      </div>
                    )}
                    {scene?.audio_direction && (
                      <div>
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">Audio</span>
                        <p className="text-xs text-muted-foreground mt-0.5 italic">{scene.audio_direction}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </CollapsibleSection>
  )
}

function ProductionNotesSection({ notes }: { notes: ProductionNotes }) {
  const techniques = Array.isArray(notes?.editing_techniques) ? notes.editing_techniques : []

  return (
    <CollapsibleSection title="Production Notes" icon={<FiSettings className="w-5 h-5" />} accentColor="text-[hsl(326,100%,68%)]">
      <div className="space-y-4 pt-4">
        {notes?.mood && (
          <div className="flex items-start gap-3">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-20 flex-shrink-0 pt-0.5">Mood</span>
            <span className="text-sm text-foreground/90">{notes.mood}</span>
          </div>
        )}
        {notes?.music_style && (
          <div className="flex items-start gap-3">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-20 flex-shrink-0 pt-0.5">Music</span>
            <span className="text-sm text-foreground/90">{notes.music_style}</span>
          </div>
        )}
        {techniques.length > 0 && (
          <div>
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Editing Techniques</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {techniques.map((tech, i) => (
                <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-[hsl(326,100%,68%)]/15 text-[hsl(326,100%,68%)] border border-[hsl(326,100%,68%)]/25">{tech}</span>
              ))}
            </div>
          </div>
        )}
        {notes?.thumbnail_tips && (
          <div>
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Thumbnail Tips</span>
            <p className="text-sm text-foreground/90 mt-1">{notes.thumbnail_tips}</p>
          </div>
        )}
      </div>
    </CollapsibleSection>
  )
}

function CaptionSection({
  caption,
  onCopyText,
  captionCopied,
}: {
  caption: CaptionData
  onCopyText: (text: string) => void
  captionCopied: boolean
}) {
  const hashtagGroups = useMemo(() => {
    const groups: { label: string; tags: string[]; color: string }[] = [
      { label: 'High Volume', tags: Array.isArray(caption?.hashtags?.high_volume) ? caption.hashtags.high_volume : [], color: 'text-[hsl(265,89%,72%)] bg-[hsl(265,89%,72%)]/15 border-[hsl(265,89%,72%)]/25' },
      { label: 'Niche', tags: Array.isArray(caption?.hashtags?.niche) ? caption.hashtags.niche : [], color: 'text-[hsl(191,97%,70%)] bg-[hsl(191,97%,70%)]/15 border-[hsl(191,97%,70%)]/25' },
      { label: 'Trending', tags: Array.isArray(caption?.hashtags?.trending) ? caption.hashtags.trending : [], color: 'text-[hsl(135,94%,60%)] bg-[hsl(135,94%,60%)]/15 border-[hsl(135,94%,60%)]/25' },
      { label: 'Platform', tags: Array.isArray(caption?.hashtags?.platform_specific) ? caption.hashtags.platform_specific : [], color: 'text-[hsl(31,100%,65%)] bg-[hsl(31,100%,65%)]/15 border-[hsl(31,100%,65%)]/25' },
    ]
    return groups.filter((g) => g.tags.length > 0)
  }, [caption?.hashtags])

  const altCaptions = Array.isArray(caption?.alternative_captions) ? caption.alternative_captions : []

  return (
    <CollapsibleSection title="Caption & Hashtags" icon={<FiHash className="w-5 h-5" />} accentColor="text-[hsl(135,94%,60%)]">
      <div className="space-y-5 pt-4">
        {caption?.primary_caption && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Primary Caption</h4>
              <button
                type="button"
                onClick={() => onCopyText(caption.primary_caption)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-[hsl(265,89%,72%)] transition-colors"
              >
                {captionCopied ? <FiCheck className="w-3 h-3 text-[hsl(135,94%,60%)]" /> : <FiCopy className="w-3 h-3" />}
                {captionCopied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-sm leading-relaxed text-foreground/90 bg-secondary/60 rounded-lg p-3 border border-border/50">{caption.primary_caption}</p>
          </div>
        )}

        {caption?.hook_line && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Hook Line</h4>
            <div className="bg-[hsl(31,100%,65%)]/10 border border-[hsl(31,100%,65%)]/25 rounded-lg px-4 py-3">
              <p className="text-sm font-semibold text-[hsl(31,100%,65%)]">{caption.hook_line}</p>
            </div>
          </div>
        )}

        {altCaptions.length > 0 && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Alternative Captions</h4>
            <div className="space-y-2">
              {altCaptions.map((ac, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm text-foreground/85">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold text-muted-foreground mt-0.5">{i + 1}</span>
                  <span>{ac}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {hashtagGroups.length > 0 && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Hashtags</h4>
            <div className="space-y-3">
              {hashtagGroups.map((group) => (
                <div key={group.label}>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{group.label}</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {group.tags.map((tag, ti) => (
                      <button
                        key={ti}
                        type="button"
                        onClick={() => onCopyText(tag)}
                        className={cn('text-xs px-2 py-0.5 rounded-full border cursor-pointer hover:opacity-80 transition-opacity', group.color)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(caption?.posting_tips?.best_time || caption?.posting_tips?.series_potential || caption?.posting_tips?.engagement_prompt) && (
          <div>
            <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Posting Tips</h4>
            <div className="space-y-2.5">
              {caption?.posting_tips?.best_time && (
                <div className="flex items-start gap-2">
                  <FiClock className="w-3.5 h-3.5 text-[hsl(265,89%,72%)] mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Best Time</span>
                    <p className="text-sm text-foreground/90">{caption.posting_tips.best_time}</p>
                  </div>
                </div>
              )}
              {caption?.posting_tips?.series_potential && (
                <div className="flex items-start gap-2">
                  <FiGrid className="w-3.5 h-3.5 text-[hsl(191,97%,70%)] mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Series Potential</span>
                    <p className="text-sm text-foreground/90">{caption.posting_tips.series_potential}</p>
                  </div>
                </div>
              )}
              {caption?.posting_tips?.engagement_prompt && (
                <div className="flex items-start gap-2">
                  <FiMessageSquare className="w-3.5 h-3.5 text-[hsl(135,94%,60%)] mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Engagement Prompt</span>
                    <p className="text-sm text-foreground/90">{caption.posting_tips.engagement_prompt}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </CollapsibleSection>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

export default function Page() {
  // Navigation
  const [currentView, setCurrentView] = useState<'dashboard' | 'library'>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Form state
  const [topic, setTopic] = useState('')
  const [duration, setDuration] = useState(DURATION_OPTIONS[1])
  const [tone, setTone] = useState(TONE_OPTIONS[0])
  const [platform, setPlatform] = useState(PLATFORM_OPTIONS[0])

  // Generation state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentScript, setCurrentScript] = useState<ScriptPackage | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Inline status messages
  const [copyStatus, setCopyStatus] = useState('')
  const [saveStatus, setSaveStatus] = useState('')
  const [captionCopied, setCaptionCopied] = useState(false)

  // Library state
  const [savedScripts, setSavedScripts] = useState<SavedScript[]>([])
  const [librarySearch, setLibrarySearch] = useState('')
  const [libraryPlatformFilter, setLibraryPlatformFilter] = useState('All')
  const [selectedScript, setSelectedScript] = useState<SavedScript | null>(null)
  const [detailPanelOpen, setDetailPanelOpen] = useState(false)

  // Displayed data (sample or live)
  const displayData = showSample ? SAMPLE_DATA : currentScript

  // Load saved scripts from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setSavedScripts(parsed)
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save to localStorage
  const persistScripts = useCallback((scripts: SavedScript[]) => {
    setSavedScripts(scripts)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(scripts)) } catch {
      // ignore storage errors
    }
  }, [])

  // Generate script
  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError(null)
    setCurrentScript(null)
    setShowSample(false)
    setActiveAgentId(AGENT_ID)

    const message = 'Topic: ' + topic.trim() + '\nDuration: ' + duration + '\nTone: ' + tone + '\nPlatform: ' + platform

    try {
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result?.response?.result) {
        let data = result.response.result
        if (typeof data === 'string') {
          try { data = JSON.parse(data) } catch {
            // keep as-is
          }
        }
        const pkg = safeParsePackage(data)
        setCurrentScript(pkg)
      } else {
        setError(result?.error ?? 'Failed to generate script. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    }

    setLoading(false)
    setActiveAgentId(null)
  }, [topic, duration, tone, platform])

  // Copy all
  const handleCopyAll = useCallback(async () => {
    if (!displayData) return
    const text = formatScriptForClipboard(displayData)
    const success = await copyToClipboard(text)
    if (success) {
      setCopyStatus('Copied to clipboard')
      setTimeout(() => setCopyStatus(''), 2000)
    }
  }, [displayData])

  // Copy text (generic)
  const handleCopyText = useCallback(async (text: string) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCaptionCopied(true)
      setTimeout(() => setCaptionCopied(false), 2000)
    }
  }, [])

  // Save to library
  const handleSave = useCallback(() => {
    if (!displayData) return
    const newScript: SavedScript = {
      ...displayData,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      topic: topic.trim() || displayData?.script?.title || 'Untitled',
      duration,
      tone,
      platform,
      createdAt: new Date().toISOString(),
    }
    persistScripts([newScript, ...savedScripts])
    setSaveStatus('Saved to library')
    setTimeout(() => setSaveStatus(''), 2000)
  }, [displayData, topic, duration, tone, platform, savedScripts, persistScripts])

  // Delete from library
  const handleDelete = useCallback((id: string) => {
    persistScripts(savedScripts.filter((s) => s.id !== id))
    if (selectedScript?.id === id) {
      setSelectedScript(null)
      setDetailPanelOpen(false)
    }
  }, [savedScripts, persistScripts, selectedScript])

  // View script from library
  const handleViewScript = useCallback((script: SavedScript) => {
    setSelectedScript(script)
    setDetailPanelOpen(true)
  }, [])

  // Regenerate from library
  const handleRegenerateFromLibrary = useCallback((script: SavedScript) => {
    setTopic(script?.topic ?? '')
    setDuration(script?.duration || DURATION_OPTIONS[1])
    setTone(script?.tone || TONE_OPTIONS[0])
    setPlatform(script?.platform || PLATFORM_OPTIONS[0])
    setDetailPanelOpen(false)
    setSelectedScript(null)
    setCurrentView('dashboard')
  }, [])

  // Filtered library
  const filteredScripts = useMemo(() => {
    return savedScripts.filter((s) => {
      const searchLower = librarySearch.toLowerCase()
      const matchSearch = !librarySearch || (s?.topic ?? '').toLowerCase().includes(searchLower) || (s?.script?.title ?? '').toLowerCase().includes(searchLower)
      const matchPlatform = libraryPlatformFilter === 'All' || s?.platform === libraryPlatformFilter
      return matchSearch && matchPlatform
    })
  }, [savedScripts, librarySearch, libraryPlatformFilter])

  // Platform badge color
  function platformColor(p: string): string {
    switch (p) {
      case 'TikTok': return 'bg-[hsl(326,100%,68%)]/15 text-[hsl(326,100%,68%)] border-[hsl(326,100%,68%)]/25'
      case 'Instagram Reels': return 'bg-[hsl(31,100%,65%)]/15 text-[hsl(31,100%,65%)] border-[hsl(31,100%,65%)]/25'
      case 'YouTube Shorts': return 'bg-destructive/15 text-destructive border-destructive/25'
      default: return 'bg-muted text-muted-foreground border-border'
    }
  }

  return (
    <InlineErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar overlay for mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={cn(
          'fixed lg:static z-50 h-screen w-[260px] flex flex-col bg-[hsl(231,18%,12%)] border-r border-[hsl(232,16%,22%)] transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}>
          {/* Brand */}
          <div className="px-5 py-6 border-b border-[hsl(232,16%,22%)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[hsl(265,89%,72%)]/20 flex items-center justify-center">
                <FiFilm className="w-5 h-5 text-[hsl(265,89%,72%)]" />
              </div>
              <div>
                <h1 className="text-base font-bold text-foreground tracking-tight" style={{ letterSpacing: '-0.01em' }}>Braineeter</h1>
                <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-medium">Content Studio</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            <button
              type="button"
              onClick={() => { setCurrentView('dashboard'); setSidebarOpen(false) }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                currentView === 'dashboard'
                  ? 'bg-[hsl(265,89%,72%)]/15 text-[hsl(265,89%,72%)]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-[hsl(232,16%,20%)]'
              )}
            >
              <FiHome className="w-4 h-4" />
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => { setCurrentView('library'); setSidebarOpen(false) }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                currentView === 'library'
                  ? 'bg-[hsl(265,89%,72%)]/15 text-[hsl(265,89%,72%)]'
                  : 'text-muted-foreground hover:text-foreground hover:bg-[hsl(232,16%,20%)]'
              )}
            >
              <FiFolder className="w-4 h-4" />
              Script Library
              {savedScripts.length > 0 && (
                <span className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">{savedScripts.length}</span>
              )}
            </button>
          </nav>

          {/* Agent Status */}
          <div className="px-4 py-4 border-t border-[hsl(232,16%,22%)]">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Agents</p>
            <div className="space-y-1.5">
              {[
                { name: 'Content Orchestrator', role: 'Manager' },
                { name: 'Psychology Research', role: 'Research' },
                { name: 'Script Director', role: 'Scripting' },
                { name: 'Caption Optimizer', role: 'Captions' },
              ].map((agent) => (
                <div key={agent.name} className="flex items-center gap-2">
                  <span className={cn(
                    'w-1.5 h-1.5 rounded-full flex-shrink-0',
                    activeAgentId ? 'bg-[hsl(135,94%,60%)] animate-pulse' : 'bg-muted-foreground/40'
                  )} />
                  <span className="text-[11px] text-muted-foreground truncate">{agent.name}</span>
                  <span className="ml-auto text-[9px] text-muted-foreground/60">{agent.role}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-screen overflow-y-auto">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border px-4 lg:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors">
                <FiMenu className="w-5 h-5 text-foreground" />
              </button>
              <h2 className="text-sm font-semibold text-foreground">
                {currentView === 'dashboard' ? 'Dashboard' : 'Script Library'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs text-muted-foreground">Sample Data</span>
                <div
                  role="switch"
                  aria-checked={showSample}
                  tabIndex={0}
                  onClick={() => setShowSample(!showSample)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowSample(!showSample) } }}
                  className={cn(
                    'relative w-9 h-5 rounded-full transition-colors cursor-pointer',
                    showSample ? 'bg-[hsl(265,89%,72%)]' : 'bg-muted'
                  )}
                >
                  <div className={cn(
                    'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-transform',
                    showSample ? 'translate-x-[18px]' : 'translate-x-0.5'
                  )} />
                </div>
              </label>
            </div>
          </header>

          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <div className="flex flex-col lg:flex-row" style={{ height: 'calc(100vh - 53px)' }}>
              {/* Left Column - Input Form */}
              <div className="w-full lg:w-[40%] xl:w-[35%] border-b lg:border-b-0 lg:border-r border-border overflow-y-auto p-5 lg:p-6 flex-shrink-0">
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-foreground mb-1" style={{ letterSpacing: '-0.01em' }}>Generate Script</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">Enter a psychology topic and customize your video script parameters.</p>
                  </div>

                  {/* Topic Input */}
                  <div>
                    <label className="block text-[10px] font-semibold text-muted-foreground mb-1.5 tracking-wider uppercase">Topic</label>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && topic.trim() && !loading) handleGenerate() }}
                      placeholder="e.g., Confidence Heuristic, Dunning-Kruger Effect"
                      className="w-full px-3 py-2.5 rounded-lg bg-[hsl(232,16%,32%)] border border-border text-foreground text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-[hsl(265,89%,72%)]/40 focus:border-[hsl(265,89%,72%)]/50 transition-colors"
                    />
                  </div>

                  {/* Example topic chips */}
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Quick Topics</span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {EXAMPLE_TOPICS.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopic(t)}
                          className={cn(
                            'text-xs px-2.5 py-1 rounded-full border transition-colors',
                            topic === t
                              ? 'bg-[hsl(265,89%,72%)]/20 text-[hsl(265,89%,72%)] border-[hsl(265,89%,72%)]/30'
                              : 'bg-secondary/50 text-muted-foreground border-border hover:border-[hsl(265,89%,72%)]/30 hover:text-foreground'
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <CustomSelect label="Duration" value={duration} options={DURATION_OPTIONS} onChange={setDuration} />
                    <CustomSelect label="Tone" value={tone} options={TONE_OPTIONS} onChange={setTone} />
                    <CustomSelect label="Platform" value={platform} options={PLATFORM_OPTIONS} onChange={setPlatform} />
                  </div>

                  {/* Generate Button */}
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={loading || !topic.trim()}
                    className={cn(
                      'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold transition-all',
                      loading || !topic.trim()
                        ? 'bg-[hsl(265,89%,72%)]/30 text-white/50 cursor-not-allowed'
                        : 'bg-[hsl(265,89%,72%)] text-white hover:bg-[hsl(265,89%,72%)]/90 shadow-lg shadow-[hsl(265,89%,72%)]/20 hover:shadow-[hsl(265,89%,72%)]/30'
                    )}
                  >
                    {loading ? (
                      <>
                        <FiRefreshCw className="w-4 h-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <FiSend className="w-4 h-4" />
                        Generate Script
                      </>
                    )}
                  </button>

                  {/* How it works */}
                  <div className="rounded-xl bg-secondary/40 border border-border/50 p-4">
                    <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">How it works</h4>
                    <div className="space-y-2.5">
                      {[
                        { step: '1', label: 'Research Agent dives into the psychology concept', color: 'bg-[hsl(191,97%,70%)]/20 text-[hsl(191,97%,70%)]' },
                        { step: '2', label: 'Script Director crafts scene-by-scene scripts', color: 'bg-[hsl(265,89%,72%)]/20 text-[hsl(265,89%,72%)]' },
                        { step: '3', label: 'Caption Optimizer generates platform-ready captions', color: 'bg-[hsl(135,94%,60%)]/20 text-[hsl(135,94%,60%)]' },
                      ].map((item) => (
                        <div key={item.step} className="flex items-start gap-2.5">
                          <span className={cn('flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold', item.color)}>{item.step}</span>
                          <span className="text-xs text-muted-foreground leading-relaxed">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Output Panel */}
              <div className="flex-1 flex flex-col overflow-hidden relative">
                <div className="flex-1 overflow-y-auto p-5 lg:p-6">
                  {/* Loading State */}
                  {loading && (
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <FiRefreshCw className="w-5 h-5 text-[hsl(265,89%,72%)] animate-spin" />
                        <span className="text-sm font-medium text-foreground">Generating your script...</span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-4">The orchestrator is coordinating all 3 sub-agents. This may take a moment.</p>
                      <SkeletonLoader />
                    </div>
                  )}

                  {/* Error State */}
                  {error && !loading && (
                    <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-5">
                      <div className="flex items-start gap-3">
                        <FiAlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-semibold text-destructive mb-1">Generation Failed</h4>
                          <p className="text-xs text-foreground/70">{error}</p>
                          <button
                            type="button"
                            onClick={handleGenerate}
                            disabled={!topic.trim()}
                            className="mt-3 text-xs text-[hsl(265,89%,72%)] hover:text-[hsl(265,89%,72%)]/80 font-medium flex items-center gap-1.5 transition-colors"
                          >
                            <FiRefreshCw className="w-3 h-3" /> Try again
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Empty State */}
                  {!loading && !error && !displayData && (
                    <div className="flex flex-col items-center justify-center h-full text-center py-20">
                      <div className="w-16 h-16 rounded-2xl bg-secondary/60 flex items-center justify-center mb-5">
                        <FiPlay className="w-7 h-7 text-muted-foreground" />
                      </div>
                      <h3 className="text-base font-semibold text-foreground mb-2">Enter a topic and generate your first script</h3>
                      <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">Choose a psychology concept, set your parameters, and hit Generate to create a complete video script package.</p>
                    </div>
                  )}

                  {/* Result State */}
                  {!loading && displayData && (
                    <div className="space-y-4 pb-20">
                      <ResearchSection research={displayData.research} />
                      <SceneTimeline script={displayData.script} />
                      <ProductionNotesSection notes={displayData.script.production_notes} />
                      <CaptionSection caption={displayData.caption} onCopyText={handleCopyText} captionCopied={captionCopied} />
                    </div>
                  )}
                </div>

                {/* Action Bar */}
                {!loading && displayData && (
                  <div className="sticky bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border px-5 py-3 flex items-center gap-3 z-20 flex-wrap">
                    <button
                      type="button"
                      onClick={handleCopyAll}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-sm text-foreground transition-colors border border-border"
                    >
                      <FiCopy className="w-4 h-4" />
                      <span className="hidden sm:inline">Copy All</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-sm text-foreground transition-colors border border-border"
                    >
                      <FiSave className="w-4 h-4" />
                      <span className="hidden sm:inline">Save to Library</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerate}
                      disabled={!topic.trim()}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[hsl(265,89%,72%)]/20 hover:bg-[hsl(265,89%,72%)]/30 text-sm text-[hsl(265,89%,72%)] transition-colors border border-[hsl(265,89%,72%)]/30"
                    >
                      <FiRefreshCw className="w-4 h-4" />
                      <span className="hidden sm:inline">Regenerate</span>
                    </button>
                    <div className="ml-auto flex items-center gap-3">
                      {copyStatus && <InlineStatus text={copyStatus} type="success" />}
                      {saveStatus && <InlineStatus text={saveStatus} type="success" />}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Library View */}
          {currentView === 'library' && (
            <div className="relative">
              <div className="p-5 lg:p-6">
                {/* Search and Filters */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                  <div className="relative flex-1">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={librarySearch}
                      onChange={(e) => setLibrarySearch(e.target.value)}
                      placeholder="Search scripts..."
                      className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-[hsl(232,16%,32%)] border border-border text-foreground text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-[hsl(265,89%,72%)]/40"
                    />
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {['All', ...PLATFORM_OPTIONS].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setLibraryPlatformFilter(p)}
                        className={cn(
                          'text-xs px-3 py-2 rounded-lg border transition-colors font-medium',
                          libraryPlatformFilter === p
                            ? 'bg-[hsl(265,89%,72%)]/15 text-[hsl(265,89%,72%)] border-[hsl(265,89%,72%)]/30'
                            : 'bg-secondary/50 text-muted-foreground border-border hover:border-[hsl(265,89%,72%)]/30'
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Empty library */}
                {savedScripts.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-secondary/60 flex items-center justify-center mb-5">
                      <FiFolder className="w-7 h-7 text-muted-foreground" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground mb-2">No saved scripts yet</h3>
                    <p className="text-xs text-muted-foreground max-w-sm mb-4 leading-relaxed">Generate a script from the Dashboard and save it to see it here.</p>
                    <button
                      type="button"
                      onClick={() => setCurrentView('dashboard')}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[hsl(265,89%,72%)] text-white text-sm font-medium hover:bg-[hsl(265,89%,72%)]/90 transition-colors"
                    >
                      <FiPlus className="w-4 h-4" />
                      Create Script
                    </button>
                  </div>
                )}

                {/* Script cards grid */}
                {filteredScripts.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredScripts.map((script) => {
                      const scenes = Array.isArray(script?.script?.scenes) ? script.script.scenes : []
                      const firstVoiceover = scenes.length > 0 ? (scenes[0]?.voiceover_text ?? '') : ''
                      const preview = firstVoiceover.length > 100 ? firstVoiceover.slice(0, 100) + '...' : firstVoiceover

                      return (
                        <div key={script.id} className="rounded-xl border border-border bg-card p-4 hover:border-[hsl(265,89%,72%)]/30 transition-all group shadow-lg shadow-black/10">
                          <div className="flex items-start justify-between mb-3">
                            <h4 className="text-sm font-bold text-foreground truncate pr-2">{script?.topic ?? 'Untitled'}</h4>
                            <span className={cn('text-[10px] px-2 py-0.5 rounded-full border flex-shrink-0', platformColor(script?.platform ?? ''))}>{script?.platform ?? ''}</span>
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-[10px] px-2 py-0.5 rounded bg-secondary text-muted-foreground font-mono">{script?.duration ?? ''}</span>
                            <span className="text-[10px] text-muted-foreground">{script?.createdAt ? new Date(script.createdAt).toLocaleDateString() : ''}</span>
                          </div>
                          {preview && (
                            <p className="text-xs text-muted-foreground mb-4 leading-relaxed italic" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {'"' + preview + '"'}
                            </p>
                          )}
                          <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                            <button
                              type="button"
                              onClick={() => handleViewScript(script)}
                              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-[hsl(265,89%,72%)] transition-colors"
                            >
                              <FiEye className="w-3.5 h-3.5" /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRegenerateFromLibrary(script)}
                              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-[hsl(191,97%,70%)] transition-colors"
                            >
                              <FiRefreshCw className="w-3.5 h-3.5" /> Regenerate
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(script.id)}
                              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors ml-auto"
                            >
                              <FiTrash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* No results after filter */}
                {savedScripts.length > 0 && filteredScripts.length === 0 && (
                  <div className="text-center py-16">
                    <p className="text-sm text-muted-foreground">No scripts match your search or filters.</p>
                  </div>
                )}
              </div>

              {/* Detail Panel (slide-over) */}
              {detailPanelOpen && selectedScript && (
                <>
                  <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setDetailPanelOpen(false)} />
                  <div className="fixed right-0 top-0 z-50 h-screen w-full sm:w-[560px] bg-background border-l border-border shadow-2xl shadow-black/30 overflow-y-auto">
                    {/* Detail header */}
                    <div className="sticky top-0 bg-background/95 backdrop-blur-lg border-b border-border px-5 py-4 flex items-center justify-between z-10">
                      <div className="flex items-center gap-3 min-w-0">
                        <button type="button" onClick={() => setDetailPanelOpen(false)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors flex-shrink-0">
                          <FiX className="w-5 h-5 text-foreground" />
                        </button>
                        <h3 className="text-sm font-bold text-foreground truncate">{selectedScript?.topic ?? 'Script'}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRegenerateFromLibrary(selectedScript)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[hsl(265,89%,72%)]/20 text-[hsl(265,89%,72%)] text-xs font-medium hover:bg-[hsl(265,89%,72%)]/30 transition-colors flex-shrink-0"
                      >
                        <FiRefreshCw className="w-3 h-3" /> Regenerate
                      </button>
                    </div>

                    {/* Detail meta */}
                    <div className="px-5 py-3 flex items-center gap-2 border-b border-border/50 flex-wrap">
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full border', platformColor(selectedScript?.platform ?? ''))}>{selectedScript?.platform ?? ''}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-secondary text-muted-foreground font-mono">{selectedScript?.duration ?? ''}</span>
                      <span className="text-[10px] text-muted-foreground">{selectedScript?.tone ?? ''}</span>
                      <span className="text-[10px] text-muted-foreground ml-auto">{selectedScript?.createdAt ? new Date(selectedScript.createdAt).toLocaleDateString() : ''}</span>
                    </div>

                    {/* Detail content */}
                    <div className="p-5 space-y-4">
                      <ResearchSection research={selectedScript.research} />
                      <SceneTimeline script={selectedScript.script} />
                      <ProductionNotesSection notes={selectedScript.script.production_notes} />
                      <CaptionSection caption={selectedScript.caption} onCopyText={handleCopyText} captionCopied={captionCopied} />
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </InlineErrorBoundary>
  )
}
