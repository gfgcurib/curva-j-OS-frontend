import { AlertCircle, Clock } from 'lucide-react'
import type { Video, TeamMember } from '../types'

interface Props {
  video: Video
  teamMembers: TeamMember[]
  onClick: () => void
}

function deadlineColor(deadline: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(deadline)
  d.setHours(0, 0, 0, 0)
  const diff = Math.ceil((d.getTime() - today.getTime()) / 86400000)
  if (diff < 0) return 'text-red-500'
  if (diff <= 2) return 'text-amber-500'
  return 'text-gray-400'
}

function deadlineLabel(deadline: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(deadline)
  d.setHours(0, 0, 0, 0)
  const diff = Math.ceil((d.getTime() - today.getTime()) / 86400000)
  if (diff < 0) return `${Math.abs(diff)}d atrasado`
  if (diff === 0) return 'hoje'
  if (diff === 1) return 'amanhã'
  return `${diff}d`
}

const STATUS_BADGE: Partial<Record<string, { label: string; cls: string }>> = {
  aprovado: { label: 'Aprovado', cls: 'bg-green-100 text-green-700' },
  seo_gerado: { label: 'SEO pronto', cls: 'bg-teal-100 text-teal-700' },
  agendado: { label: 'Agendado', cls: 'bg-indigo-100 text-indigo-700' },
  publicado: { label: 'Publicado', cls: 'bg-green-100 text-green-700' },
}

export default function VideoCard({ video, teamMembers, onClick }: Props) {
  const members = [
    teamMembers.find(m => m.id === video.team.roteirista),
    teamMembers.find(m => m.id === video.team.editor),
    teamMembers.find(m => m.id === video.team.thumbDesigner),
  ].filter(Boolean) as TeamMember[]

  const uniqueMembers = members.filter((m, i, arr) => arr.findIndex(x => x.id === m.id) === i)

  const deadline = video.deadlines.publicacao
  const dlColor = deadlineColor(deadline)
  const dlLabel = deadlineLabel(deadline)

  const badge = STATUS_BADGE[video.status]

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white border border-gray-200 rounded-lg p-3 hover:border-indigo-300 hover:shadow-sm transition-all group"
    >
      {/* ID */}
      <p className="font-mono text-[10px] text-gray-400 mb-1">{video.id}</p>

      {/* Title */}
      <p className="text-gray-800 text-sm font-medium leading-snug line-clamp-2 group-hover:text-indigo-700 transition-colors">
        {video.title}
      </p>

      {/* Badges */}
      <div className="flex flex-wrap gap-1 mt-2">
        {badge && badge.label && (
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${badge.cls}`}>
            {badge.label}
          </span>
        )}
        {video.thumbnails.some(t => t.status === 'em_teste') && (
          <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full">
            thumb A/B
          </span>
        )}
        {(video.status === 'seo_gerado' || video.status === 'agendado' || video.status === 'publicado') && (
          <span className="text-[10px] bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded-full">SEO</span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3">
        {/* Avatars */}
        <div className="flex -space-x-1.5">
          {uniqueMembers.map(m => (
            <div
              key={m.id}
              title={m.name}
              className="w-5 h-5 rounded-full border border-white flex items-center justify-center text-[9px] font-bold text-white"
              style={{ backgroundColor: m.color }}
            >
              {m.initials[0]}
            </div>
          ))}
        </div>

        {/* Deadline */}
        <div className={`flex items-center gap-1 text-xs ${dlColor}`}>
          {dlColor === 'text-red-500' ? (
            <AlertCircle size={10} />
          ) : (
            <Clock size={10} />
          )}
          {dlLabel}
        </div>
      </div>
    </button>
  )
}
