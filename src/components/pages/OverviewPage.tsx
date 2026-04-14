import { useState } from 'react'
import { ExternalLink, ChevronDown, ChevronRight } from 'lucide-react'
import type { Video, TeamMember } from '../../types'
import { STATUS_LABELS } from '../../types'
import PipelineVisual from '../PipelineVisual'

interface Props {
  video: Video
  teamMembers: TeamMember[]
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 60) return `${mins} min atrás`
  if (hours < 24) return `${hours}h atrás`
  return `${days}d atrás`
}

function formatTs(iso: string) {
  const d = new Date(iso)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${dd}/${mm} ${hh}:${min}`
}

const STATUS_COLOR: Record<string, string> = {
  tema_definido: 'bg-blue-100 text-blue-700',
  thumbnail_esbocada: 'bg-purple-100 text-purple-700',
  aprovado: 'bg-green-100 text-green-700',
  roteiro: 'bg-blue-100 text-blue-700',
  gravacao: 'bg-orange-100 text-orange-700',
  edicao: 'bg-blue-100 text-blue-700',
  refino_humano: 'bg-amber-100 text-amber-700',
  thumbnail_final: 'bg-purple-100 text-purple-700',
  seo_gerado: 'bg-teal-100 text-teal-700',
  agendado: 'bg-indigo-100 text-indigo-700',
  publicado: 'bg-green-100 text-green-700',
}

export default function OverviewPage({ video, teamMembers }: Props) {
  const [activityOpen, setActivityOpen] = useState(false)

  function formatDate(iso: string) {
    if (!iso) return '—'
    const [y, m, d] = iso.split('-')
    return `${d}/${m}/${y}`
  }

  const getMember = (id: string) => teamMembers.find(m => m.id === id)

  const activeThumbnail = video.thumbnails.find(t => t.status === 'em_teste') ?? video.thumbnails.find(t => t.variant === 'A')

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Título</label>
        <h3 className="text-xl font-bold text-gray-900">{video.title}</h3>
      </div>

      {/* Date & time */}
      <div className="flex items-center gap-6">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Data de publicação</label>
          <p className="text-sm font-medium text-gray-800">
            {formatDate(video.publicationDate)} às {video.publicationTime || '--:--'}
          </p>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Status atual</label>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLOR[video.status] ?? 'bg-gray-100 text-gray-600'}`}>
            {STATUS_LABELS[video.status]}
          </span>
        </div>
      </div>

      {/* Thumbnail ativa */}
      <div>
        <label className="block text-xs text-gray-400 mb-2">Thumbnail ativa</label>
        <div className="w-64 aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
          {activeThumbnail?.driveUrl ? (
            <div className="w-full h-full flex items-center justify-center text-gray-400 relative">
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mb-1">
                  <span className="text-gray-500 font-bold text-lg">{activeThumbnail.variant}</span>
                </div>
                <span className="text-gray-400 text-xs">Thumbnail {activeThumbnail.variant}</span>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
              Sem thumbnail
            </div>
          )}
        </div>
      </div>

      {/* Video link */}
      <div>
        <label className="block text-xs text-gray-400 mb-1">Link do vídeo postado</label>
        {video.videoPostedUrl ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700 font-mono truncate">{video.videoPostedUrl}</span>
            <a
              href={video.videoPostedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs rounded-lg transition-colors font-medium"
            >
              <ExternalLink size={12} />
              Abrir no YouTube
            </a>
          </div>
        ) : (
          <p className="text-sm text-gray-400">Vídeo ainda não publicado</p>
        )}
      </div>

      {/* Pipeline */}
      <div>
        <label className="block text-xs text-gray-400 mb-2">Progresso no pipeline</label>
        <PipelineVisual video={video} />
      </div>

      {/* Activity log — collapsible */}
      <div className="border-t border-gray-200 pt-4">
        <button
          onClick={() => setActivityOpen(!activityOpen)}
          className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-indigo-600 transition-colors"
        >
          {activityOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          Atividade recente
          <span className="text-xs text-gray-400 font-normal">({video.activityLog.length})</span>
        </button>

        {activityOpen && (
          <div className="mt-3 space-y-0">
            {[...video.activityLog].reverse().map((entry, i) => {
              const member = getMember(entry.userId)
              return (
                <div key={entry.id} className="flex gap-3 relative">
                  {i < video.activityLog.length - 1 && (
                    <div className="absolute left-4 top-8 bottom-0 w-px bg-gray-200" />
                  )}
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 z-10"
                    style={{ backgroundColor: member?.color ?? '#9ca3af' }}
                  >
                    {member?.initials ?? '?'}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium text-gray-800">{member?.name ?? 'Sistema'}</span>
                      <span className="text-xs text-gray-400">{timeAgo(entry.timestamp)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5">{entry.action}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{formatTs(entry.timestamp)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
