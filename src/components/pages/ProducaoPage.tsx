import { ExternalLink, Clock, Link, CheckCircle } from 'lucide-react'
import type { Video } from '../../types'

interface Props {
  video: Video
  onUpdate: (videoId: string, updates: Partial<Video>) => void
}

type FileStatus = 'pendente' | 'link_adicionado'

function FileField({ label, url, optional }: { label: string; url: string; optional?: boolean }) {
  const status: FileStatus = url ? 'link_adicionado' : 'pendente'

  const statusColors: Record<FileStatus, string> = {
    pendente: 'bg-gray-100 text-gray-500',
    link_adicionado: 'bg-green-100 text-green-700',
  }

  const statusIcons: Record<FileStatus, React.ReactNode> = {
    pendente: <Clock size={10} />,
    link_adicionado: <CheckCircle size={10} />,
  }

  const statusLabels: Record<FileStatus, string> = {
    pendente: 'Pendente',
    link_adicionado: 'Link adicionado',
  }

  return (
    <div className="border border-gray-200 rounded-xl p-4 bg-white">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium text-gray-700">
          {label}
          {optional && <span className="text-xs text-gray-400 font-normal ml-1">(opcional)</span>}
        </p>
        <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[status]}`}>
          {statusIcons[status]}
          {statusLabels[status]}
        </span>
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          defaultValue={url}
          placeholder="Link do Google Drive..."
          className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
        />
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-indigo-600 hover:border-indigo-300 transition-colors"
          >
            <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  )
}

function convertToPreviewUrl(url: string): string {
  // Convert Google Docs URL to embed preview
  if (url.includes('docs.google.com/document/d/')) {
    const match = url.match(/\/d\/([^/]+)/)
    if (match) return `https://docs.google.com/document/d/${match[1]}/preview`
  }
  return url
}

export default function ProducaoPage({ video, onUpdate }: Props) {
  return (
    <div className="p-6 space-y-8">
      {/* Bloco Conteúdo */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Conteúdo</h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Roteiro (Google Docs)</label>
          <input
            type="text"
            defaultValue={video.roteiroUrl}
            onBlur={e => onUpdate(video.id, { roteiroUrl: e.target.value })}
            placeholder="Cole o link do Google Docs..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
          />

          <div className="mt-3 w-[280px] h-[280px] bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
            {video.roteiroUrl ? (
              <iframe
                src={convertToPreviewUrl(video.roteiroUrl)}
                className="w-full h-full"
                title="Roteiro preview"
                sandbox="allow-scripts allow-same-origin"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                Cole o link do roteiro acima.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bloco Arquivos */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Arquivos</h3>
        <div className="space-y-3">
          <FileField label="Vídeo bruto (Drive)" url={video.files.videoBrutoDrive} />
          <FileField label="Vídeo editado final (Drive)" url={video.files.videoEditadoDrive} />
          <FileField label="Áudio final (Drive)" url={video.files.audioDrive} optional />
        </div>
      </div>

      {/* Bloco Observações */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Observações</h3>
        <textarea
          defaultValue={video.observacoesProducao}
          onBlur={e => onUpdate(video.id, { observacoesProducao: e.target.value })}
          rows={5}
          placeholder="Notas sobre o bruto, instruções para o editor, contexto da gravação..."
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
        />
      </div>
    </div>
  )
}
