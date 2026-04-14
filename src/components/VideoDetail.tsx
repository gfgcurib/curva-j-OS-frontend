import { useState } from 'react'
import { X, ChevronRight } from 'lucide-react'
import type { Video, Channel, TeamMember } from '../types'
import { STATUS_LABELS, NEXT_STATUS } from '../types'
import PipelineVisual from './PipelineVisual'
import OverviewPage from './pages/OverviewPage'
import IdeacaoPage from './pages/IdeacaoPage'
import ProducaoPage from './pages/ProducaoPage'
import PublicacaoPage from './pages/PublicacaoPage'
import AnalisePage from './pages/AnalisePage'

interface Props {
  video: Video
  channels: Channel[]
  teamMembers: TeamMember[]
  onClose: () => void
  onAdvanceStage: (videoId: string) => void
  onUpdateVideo: (videoId: string, updates: Partial<Video>) => void
}

const PAGES = ['Visão geral', 'Ideação', 'Produção', 'Publicação', 'Análise']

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

export default function VideoDetail({
  video,
  channels,
  teamMembers,
  onClose,
  onAdvanceStage,
  onUpdateVideo,
}: Props) {
  const [activePage, setActivePage] = useState(0)

  const channel = channels.find(c => c.id === video.channelId)
  const nextStatus = NEXT_STATUS[video.status]
  const nextLabel = nextStatus ? STATUS_LABELS[nextStatus] : null

  const roteirista = teamMembers.find(m => m.id === video.team.roteirista)
  const editor = teamMembers.find(m => m.id === video.team.editor)
  const thumbDesigner = teamMembers.find(m => m.id === video.team.thumbDesigner)

  function formatDate(iso: string) {
    if (!iso) return '—'
    const [y, m, d] = iso.split('-')
    return `${d}/${m}/${y}`
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl w-[92vw] max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex-shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs text-gray-400">{video.id}</span>
                {channel && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full text-white font-medium"
                    style={{ backgroundColor: channel.color }}
                  >
                    {channel.name}
                  </span>
                )}
                {channel && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                    channel.product === 'operacao' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                  }`}>
                    {channel.product === 'operacao' ? 'Operação' : 'Gestão'}
                  </span>
                )}
              </div>

              <h2 className="text-gray-900 font-bold text-lg leading-tight truncate">{video.title}</h2>

              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[video.status]}`}>
                  {STATUS_LABELS[video.status]}
                </span>
                <span className="text-xs text-gray-400">
                  Publicação: <span className="text-gray-600 font-medium">{formatDate(video.publicationDate)}</span>
                </span>
                <div className="flex items-center gap-1 ml-1">
                  {[roteirista, editor, thumbDesigner]
                    .filter(Boolean)
                    .filter((m, i, arr) => arr.findIndex(x => x!.id === m!.id) === i)
                    .map(m => (
                      <div
                        key={m!.id}
                        title={m!.name}
                        className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-white"
                        style={{ backgroundColor: m!.color }}
                      >
                        {m!.initials[0]}
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {nextLabel && (
                <button
                  onClick={() => onAdvanceStage(video.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg transition-colors font-medium"
                >
                  Avançar para {nextLabel}
                  <ChevronRight size={14} />
                </button>
              )}
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <PipelineVisual video={video} />
          </div>
        </div>

        {/* Page navigation */}
        <div className="border-b border-gray-200 px-6 flex gap-0 flex-shrink-0 bg-white">
          {PAGES.map((page, i) => (
            <button
              key={page}
              onClick={() => setActivePage(i)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activePage === i
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto">
          {activePage === 0 && <OverviewPage video={video} teamMembers={teamMembers} />}
          {activePage === 1 && <IdeacaoPage video={video} onUpdate={onUpdateVideo} />}
          {activePage === 2 && <ProducaoPage video={video} onUpdate={onUpdateVideo} />}
          {activePage === 3 && <PublicacaoPage video={video} onUpdate={onUpdateVideo} />}
          {activePage === 4 && <AnalisePage video={video} />}
        </div>
      </div>
    </div>
  )
}
