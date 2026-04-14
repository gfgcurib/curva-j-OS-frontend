import { Plus, BookOpen } from 'lucide-react'
import type { Channel } from '../types'

interface Props {
  channel: Channel
  onNewVideo: () => void
  onOpenStrategy: () => void
}

export default function ChannelHeader({ channel, onNewVideo, onOpenStrategy }: Props) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-6">
      {/* Channel identity */}
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
          style={{ backgroundColor: channel.color }}
        >
          {channel.initials}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-gray-900 font-semibold text-sm">{channel.name}</h1>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
              channel.product === 'operacao'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-purple-100 text-purple-700'
            }`}>
              {channel.product === 'operacao' ? 'Operação' : 'Gestão'}
            </span>
          </div>
        </div>
      </div>

      {/* Strategy button */}
      <button
        onClick={onOpenStrategy}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
      >
        <BookOpen size={14} />
        Estratégia do canal
      </button>

      <div className="flex-1" />

      {/* New video */}
      <button
        onClick={onNewVideo}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg transition-colors font-medium"
      >
        <Plus size={14} />
        Novo vídeo
      </button>
    </div>
  )
}
