import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Video, Channel } from '../types'

interface Props {
  videos: Video[]
  channels: Channel[]
  onVideoClick: (videoId: string) => void
}

type ViewMode = 'semanal' | 'mensal' | 'diario'

function getWeekDates(refDate: Date): Date[] {
  const d = new Date(refDate)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  const dates: Date[] = []
  for (let i = 0; i < 7; i++) {
    dates.push(new Date(d))
    d.setDate(d.getDate() + 1)
  }
  return dates
}

function getMonthDates(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1
  const weeks: (Date | null)[][] = []
  let week: (Date | null)[] = []

  for (let i = 0; i < startOffset; i++) week.push(null)

  for (let d = 1; d <= lastDay.getDate(); d++) {
    week.push(new Date(year, month, d))
    if (week.length === 7) {
      weeks.push(week)
      week = []
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null)
    weeks.push(week)
  }
  return weeks
}

function dateKey(d: Date): string {
  return d.toISOString().split('T')[0]
}

const DAY_NAMES = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const MONTH_NAMES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function VideoChip({ video, channel, compact, onClick }: { video: Video; channel?: Channel; compact?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-lg border border-gray-200 bg-white hover:border-indigo-300 hover:shadow-sm transition-all ${
        compact ? 'px-2 py-1' : 'px-3 py-2'
      }`}
    >
      {channel && (
        <span
          className="inline-block text-[9px] px-1.5 py-0.5 rounded-full text-white font-medium mb-1"
          style={{ backgroundColor: channel.color }}
        >
          {channel.name}
        </span>
      )}
      <p className={`text-gray-800 font-medium leading-snug ${compact ? 'text-[10px] line-clamp-1' : 'text-xs line-clamp-2'}`}>
        {video.title}
      </p>
      {!compact && video.publicationTime && (
        <p className="text-[10px] text-gray-400 mt-0.5">{video.publicationTime}</p>
      )}
    </button>
  )
}

export default function ScheduleView({ videos, channels, onVideoClick }: Props) {
  const [mode, setMode] = useState<ViewMode>('semanal')
  const [refDate, setRefDate] = useState(new Date())

  const channelMap = new Map(channels.map(c => [c.id, c]))

  const videosByDate = new Map<string, Video[]>()
  for (const v of videos) {
    const key = v.publicationDate
    if (!videosByDate.has(key)) videosByDate.set(key, [])
    videosByDate.get(key)!.push(v)
  }

  function navigate(dir: number) {
    const d = new Date(refDate)
    if (mode === 'semanal') d.setDate(d.getDate() + dir * 7)
    else if (mode === 'mensal') d.setMonth(d.getMonth() + dir)
    else d.setDate(d.getDate() + dir)
    setRefDate(d)
  }

  const today = dateKey(new Date())

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Cronograma de publicações</h2>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            {(['semanal', 'mensal', 'diario'] as const).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  mode === m ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setRefDate(new Date())}
              className="px-3 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg"
            >
              Hoje
            </button>
            <button onClick={() => navigate(1)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-5">
        {mode === 'semanal' && (
          <WeeklyView
            refDate={refDate}
            videosByDate={videosByDate}
            channelMap={channelMap}
            today={today}
            onVideoClick={onVideoClick}
          />
        )}
        {mode === 'mensal' && (
          <MonthlyView
            refDate={refDate}
            videosByDate={videosByDate}
            channelMap={channelMap}
            today={today}
            onVideoClick={onVideoClick}
          />
        )}
        {mode === 'diario' && (
          <DailyView
            refDate={refDate}
            videosByDate={videosByDate}
            channelMap={channelMap}
            today={today}
            onVideoClick={onVideoClick}
          />
        )}
      </div>
    </div>
  )
}

function WeeklyView({
  refDate,
  videosByDate,
  channelMap,
  today,
  onVideoClick,
}: {
  refDate: Date
  videosByDate: Map<string, Video[]>
  channelMap: Map<string, Channel>
  today: string
  onVideoClick: (id: string) => void
}) {
  const weekDates = getWeekDates(refDate)

  return (
    <div className="grid grid-cols-7 gap-3 h-full">
      {weekDates.map((date, i) => {
        const key = dateKey(date)
        const dayVideos = videosByDate.get(key) ?? []
        const isToday = key === today

        return (
          <div key={i} className="flex flex-col min-h-0">
            <div className={`text-center mb-2 pb-2 border-b ${isToday ? 'border-indigo-300' : 'border-gray-200'}`}>
              <p className={`text-xs font-medium ${isToday ? 'text-indigo-600' : 'text-gray-500'}`}>
                {DAY_NAMES[i]}
              </p>
              <p className={`text-lg font-bold ${isToday ? 'text-indigo-600' : 'text-gray-800'}`}>
                {date.getDate()}
              </p>
              <p className="text-[10px] text-gray-400">
                {MONTH_NAMES[date.getMonth()].slice(0, 3)}
              </p>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto">
              {dayVideos.map(v => (
                <VideoChip
                  key={v.id}
                  video={v}
                  channel={channelMap.get(v.channelId)}
                  onClick={() => onVideoClick(v.id)}
                />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function MonthlyView({
  refDate,
  videosByDate,
  channelMap,
  today,
  onVideoClick,
}: {
  refDate: Date
  videosByDate: Map<string, Video[]>
  channelMap: Map<string, Channel>
  today: string
  onVideoClick: (id: string) => void
}) {
  const weeks = getMonthDates(refDate.getFullYear(), refDate.getMonth())

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        {MONTH_NAMES[refDate.getMonth()]} {refDate.getFullYear()}
      </h3>
      <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-xl overflow-hidden">
        {DAY_NAMES.map(d => (
          <div key={d} className="bg-gray-50 text-center py-2 text-xs font-medium text-gray-500">
            {d}
          </div>
        ))}
        {weeks.flat().map((date, i) => {
          if (!date) return <div key={`e-${i}`} className="bg-white min-h-[80px]" />
          const key = dateKey(date)
          const dayVideos = videosByDate.get(key) ?? []
          const isToday = key === today

          return (
            <div key={i} className={`bg-white min-h-[80px] p-1.5 ${isToday ? 'ring-2 ring-inset ring-indigo-400' : ''}`}>
              <p className={`text-xs font-medium mb-1 ${isToday ? 'text-indigo-600' : 'text-gray-600'}`}>
                {date.getDate()}
              </p>
              <div className="space-y-1">
                {dayVideos.map(v => (
                  <VideoChip
                    key={v.id}
                    video={v}
                    channel={channelMap.get(v.channelId)}
                    compact
                    onClick={() => onVideoClick(v.id)}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DailyView({
  refDate,
  videosByDate,
  channelMap,
  today,
  onVideoClick,
}: {
  refDate: Date
  videosByDate: Map<string, Video[]>
  channelMap: Map<string, Channel>
  today: string
  onVideoClick: (id: string) => void
}) {
  const key = dateKey(refDate)
  const dayVideos = videosByDate.get(key) ?? []
  const isToday = key === today

  const dayName = DAY_NAMES[(refDate.getDay() + 6) % 7]

  return (
    <div>
      <div className="mb-4">
        <p className={`text-2xl font-bold ${isToday ? 'text-indigo-600' : 'text-gray-900'}`}>
          {dayName}, {refDate.getDate()} de {MONTH_NAMES[refDate.getMonth()]}
        </p>
        {isToday && <p className="text-sm text-indigo-500 font-medium">Hoje</p>}
      </div>

      {dayVideos.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-sm">Nenhuma publicação neste dia.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {dayVideos.map(v => {
            const channel = channelMap.get(v.channelId)
            return (
              <button
                key={v.id}
                onClick={() => onVideoClick(v.id)}
                className="w-full text-left bg-white border border-gray-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-sm transition-all flex items-center gap-4"
              >
                {channel && (
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: channel.color }}
                  >
                    {channel.initials}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{v.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    {channel && <span className="text-xs text-gray-500">{channel.name}</span>}
                    <span className="text-xs text-gray-400">{v.publicationTime || '--:--'}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {v.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
