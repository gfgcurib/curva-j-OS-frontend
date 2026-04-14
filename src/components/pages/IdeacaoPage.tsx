import type { Video } from '../../types'

interface Props {
  video: Video
  onUpdate: (videoId: string, updates: Partial<Video>) => void
}

export default function IdeacaoPage({ video, onUpdate }: Props) {
  return (
    <div className="p-6 space-y-6">
      {/* Tema do vídeo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tema do vídeo</label>
        <textarea
          defaultValue={video.tema}
          onBlur={e => onUpdate(video.id, { tema: e.target.value })}
          rows={3}
          placeholder="Descreva o tema e o ângulo do vídeo..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
        />
      </div>

      {/* Títulos - opções */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Títulos — opções</label>
        <div className="space-y-2">
          {[0, 1, 2].map(i => (
            <div key={i}>
              <label className="block text-xs text-gray-400 mb-0.5">Opção {i + 1}</label>
              <input
                type="text"
                defaultValue={video.tituloOpcoes[i] ?? ''}
                onBlur={e => {
                  const newOpcoes = [...video.tituloOpcoes]
                  newOpcoes[i] = e.target.value
                  onUpdate(video.id, { tituloOpcoes: newOpcoes })
                }}
                placeholder={`Título opção ${i + 1}...`}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Esboço de thumbnail */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Esboço de thumbnail</label>
        <input
          type="text"
          defaultValue={video.esbocoThumbnailUrl}
          onBlur={e => onUpdate(video.id, { esbocoThumbnailUrl: e.target.value })}
          placeholder="Link do Drive para o esboço..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
        />
        <div className="mt-3 w-80 aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
          {video.esbocoThumbnailUrl ? (
            <div className="w-full h-full flex items-center justify-center">
              <a
                href={video.esbocoThumbnailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Abrir esboço
              </a>
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
              Sem esboço
            </div>
          )}
        </div>
      </div>

      {/* Data de publicação */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Data de publicação</label>
        <div className="flex gap-3">
          <input
            type="date"
            defaultValue={video.publicationDate}
            onBlur={e => onUpdate(video.id, { publicationDate: e.target.value })}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <input
            type="time"
            defaultValue={video.publicationTime}
            onBlur={e => onUpdate(video.id, { publicationTime: e.target.value })}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
        <p className="text-xs text-gray-400 mt-1">Alterar a data recalcula prazos automaticamente</p>
      </div>
    </div>
  )
}
