import { useState } from 'react'
import { ExternalLink, Play, Pause, X as XIcon } from 'lucide-react'
import type { Video, Thumbnail } from '../../types'

interface Props {
  video: Video
  onUpdate: (videoId: string, updates: Partial<Video>) => void
}

function ThumbnailCard({
  thumb,
  onActivate,
}: {
  thumb: Thumbnail
  onActivate: () => void
}) {
  const isActive = thumb.status === 'em_teste'
  const isPaused = thumb.status === 'pausada'

  return (
    <div
      className={`border-2 rounded-xl overflow-hidden transition-all ${
        isActive ? 'border-green-400 shadow-md shadow-green-100' : 'border-gray-200'
      }`}
    >
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mb-1">
            <span className="text-gray-400 font-bold text-lg">{thumb.variant}</span>
          </div>
          <span className="text-gray-400 text-xs">
            {thumb.driveUrl ? `Thumbnail ${thumb.variant}` : 'Sem imagem'}
          </span>
        </div>

        {isActive && (
          <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Play size={8} />
            EM TESTE
          </div>
        )}
        {isPaused && (
          <div className="absolute top-2 right-2 bg-gray-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Pause size={8} />
            PAUSADA
          </div>
        )}
      </div>

      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-gray-800 text-sm">Variante {thumb.variant}</span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
              isActive
                ? 'bg-green-100 text-green-700'
                : isPaused
                ? 'bg-gray-100 text-gray-600'
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {isActive ? 'Em teste' : isPaused ? 'Pausada' : 'Pendente'}
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            defaultValue={thumb.driveUrl}
            placeholder="Link do Google Drive..."
            className="flex-1 min-w-0 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
          />
          {thumb.driveUrl && (
            <a
              href={thumb.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center px-2 rounded-lg border border-gray-200 text-gray-400 hover:text-indigo-600 transition-colors"
            >
              <ExternalLink size={12} />
            </a>
          )}
        </div>

        {!isActive && (
          <button
            onClick={onActivate}
            disabled={!thumb.driveUrl}
            className="mt-2 w-full text-xs py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-white transition-colors font-medium"
          >
            Ativar para teste
          </button>
        )}
      </div>
    </div>
  )
}

export default function PublicacaoPage({ video, onUpdate }: Props) {
  const [newTag, setNewTag] = useState('')

  function activateThumbnail(variant: 'A' | 'B' | 'C') {
    const newThumbs = video.thumbnails.map(t => ({
      ...t,
      status: t.variant === variant
        ? 'em_teste' as const
        : t.status === 'em_teste'
        ? 'pausada' as const
        : t.status,
    }))
    onUpdate(video.id, { thumbnails: newThumbs })
  }

  function addTag() {
    const tag = newTag.trim()
    if (!tag || video.tags.includes(tag)) return
    onUpdate(video.id, { tags: [...video.tags, tag] })
    setNewTag('')
  }

  function removeTag(tag: string) {
    onUpdate(video.id, { tags: video.tags.filter(t => t !== tag) })
  }

  return (
    <div className="p-6 space-y-8">
      {/* Thumbnails */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Thumbnails finais — 3 variantes
        </h3>
        <p className="text-xs text-gray-400 mb-4">
          Apenas uma variante pode estar em teste por vez. Ao ativar uma, a anterior é pausada.
        </p>
        <div className="grid grid-cols-3 gap-4">
          {video.thumbnails.map(thumb => (
            <ThumbnailCard
              key={thumb.variant}
              thumb={thumb}
              onActivate={() => activateThumbnail(thumb.variant)}
            />
          ))}
        </div>
      </div>

      {/* SEO e metadados */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">SEO e metadados</h3>

        {/* Títulos para publicação */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-2">Títulos para publicação</label>
          <div className="space-y-2">
            {[0, 1, 2].map(i => (
              <div key={i}>
                <label className="block text-xs text-gray-400 mb-0.5">Opção {i + 1}</label>
                <input
                  type="text"
                  defaultValue={video.tituloPubOpcoes[i] ?? ''}
                  onBlur={e => {
                    const newOpcoes = [...video.tituloPubOpcoes]
                    newOpcoes[i] = e.target.value
                    onUpdate(video.id, { tituloPubOpcoes: newOpcoes })
                  }}
                  placeholder={`Título final opção ${i + 1}...`}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Descrição */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-2">Descrição</label>
          <textarea
            defaultValue={video.descricao}
            onBlur={e => onUpdate(video.id, { descricao: e.target.value })}
            rows={6}
            placeholder="Descrição completa do vídeo no YouTube..."
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {video.tags.map(tag => (
              <span
                key={tag}
                className="flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <XIcon size={10} />
                </button>
              </span>
            ))}
            <input
              type="text"
              value={newTag}
              onChange={e => setNewTag(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTag()}
              placeholder="+ adicionar tag"
              className="text-xs border border-dashed border-gray-300 px-2.5 py-1 rounded-full focus:outline-none focus:border-indigo-400 text-gray-600"
            />
          </div>
          {video.tags.length === 0 && (
            <p className="text-xs text-gray-400">Nenhuma tag. Digite e pressione Enter para adicionar.</p>
          )}
        </div>
      </div>
    </div>
  )
}
