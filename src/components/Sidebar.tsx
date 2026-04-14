import { Wifi, WifiOff, Plus, Tv2, Calendar } from 'lucide-react'
import type { Channel, Video } from '../types'

interface Props {
  channels: Channel[]
  selectedChannelId: string | null
  onSelectChannel: (id: string) => void
  allVideos: Video[]
  showSchedule: boolean
  onShowSchedule: () => void
}

function formatSubscribers(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`
  return String(n)
}

export default function Sidebar({ channels, selectedChannelId, onSelectChannel, allVideos, showSchedule, onShowSchedule }: Props) {
  const totalInProduction = allVideos.filter(v => v.status !== 'publicado').length
  const operacaoChannels = channels.filter(c => c.product === 'operacao')
  const gestaoChannels = channels.filter(c => c.product === 'gestao')

  function renderChannel(channel: Channel) {
    const isSelected = channel.id === selectedChannelId && !showSchedule
    const inProd = allVideos.filter(
      v => v.channelId === channel.id && v.status !== 'publicado'
    ).length

    return (
      <button
        key={channel.id}
        onClick={() => onSelectChannel(channel.id)}
        className={`w-full text-left rounded-lg px-3 py-2.5 transition-all ${
          isSelected
            ? 'bg-gray-700 ring-1 ring-gray-600'
            : 'hover:bg-gray-800'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ backgroundColor: channel.color }}
          >
            {channel.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-sm font-medium truncate">{channel.name}</p>
            {channel.clientName ? (
              <p className="text-gray-400 text-xs">{channel.clientName}</p>
            ) : (
              <p className="text-gray-400 text-xs">{formatSubscribers(channel.subscribers)} inscritos</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-2 pl-10">
          <span className="text-gray-500 text-xs">{inProd} vídeos</span>
          {channel.oauthStatus === 'active' ? (
            <span className="flex items-center gap-1 text-green-400 text-xs">
              <Wifi size={10} />
              ativo
            </span>
          ) : (
            <span className="flex items-center gap-1 text-amber-400 text-xs">
              <WifiOff size={10} />
              reconectar
            </span>
          )}
        </div>
      </button>
    )
  }

  return (
    <aside className="w-[220px] flex-shrink-0 bg-gray-900 flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 pt-5 pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center">
            <Tv2 size={14} className="text-white" />
          </div>
          <span className="text-white font-bold text-sm tracking-tight">CurvaJota OS</span>
        </div>
        <p className="text-gray-500 text-xs mt-2">
          {channels.length} canais · {totalInProduction} em produção
        </p>
      </div>

      {/* Schedule link */}
      <div className="px-2 pt-3">
        <button
          onClick={onShowSchedule}
          className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 transition-all ${
            showSchedule
              ? 'bg-gray-700 ring-1 ring-gray-600'
              : 'hover:bg-gray-800'
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <Calendar size={14} className="text-white" />
          </div>
          <div>
            <p className="text-white text-sm font-medium">Cronograma</p>
            <p className="text-gray-400 text-xs">Todas as publicações</p>
          </div>
        </button>
      </div>

      {/* Channel list */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {/* Operação */}
        <div className="mb-3">
          <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold px-3 mb-2">Operação</p>
          <div className="space-y-1">
            {operacaoChannels.map(renderChannel)}
          </div>
        </div>

        {/* Gestão */}
        <div>
          <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold px-3 mb-2">Gestão</p>
          <div className="space-y-1">
            {gestaoChannels.map(renderChannel)}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-800">
        <button className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-gray-700 text-gray-400 text-sm hover:bg-gray-800 hover:text-white transition-colors">
          <Plus size={14} />
          Conectar canal
        </button>
      </div>
    </aside>
  )
}
