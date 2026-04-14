import { useState } from 'react'
import { X } from 'lucide-react'
import type { Channel } from '../types'

interface Props {
  channel: Channel
  onClose: () => void
  onSave: (channelId: string, strategy: string, links: string) => void
}

export default function ChannelStrategyDrawer({ channel, onClose, onSave }: Props) {
  const [strategy, setStrategy] = useState(channel.strategy ?? '')
  const [links, setLinks] = useState(channel.importantLinks ?? '')

  return (
    <div
      className="fixed inset-0 bg-black/30 z-50 flex justify-end"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-[480px] bg-white h-full shadow-xl flex flex-col animate-in slide-in-from-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: channel.color }}
            >
              {channel.initials}
            </div>
            <div>
              <h2 className="text-gray-900 font-bold text-base">Estratégia do canal</h2>
              <p className="text-gray-400 text-xs">{channel.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estratégia do canal
            </label>
            <p className="text-xs text-gray-400 mb-2">
              Posicionamento, público-alvo, pilares de conteúdo, metas
            </p>
            <textarea
              value={strategy}
              onChange={e => setStrategy(e.target.value)}
              rows={8}
              placeholder="Descreva o posicionamento do canal, público-alvo, pilares de conteúdo e metas..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Links importantes
            </label>
            <p className="text-xs text-gray-400 mb-2">
              Links do Drive, Notion, planilhas e outros recursos relevantes
            </p>
            <textarea
              value={links}
              onChange={e => setLinks(e.target.value)}
              rows={6}
              placeholder="Cole links relevantes, um por linha..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none font-mono"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => { onSave(channel.id, strategy, links); onClose() }}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  )
}
