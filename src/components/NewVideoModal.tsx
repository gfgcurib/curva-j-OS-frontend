import { useState } from 'react'
import { X } from 'lucide-react'
import type { Channel, TeamMember, Video } from '../types'

interface Props {
  channel: Channel
  teamMembers: TeamMember[]
  videos: Video[]
  onClose: () => void
  onCreate: (data: {
    title: string
    publicationDate: string
    roteirista: string
    editor: string
    thumbDesigner: string
  }) => void
}

function generatePreviewId(channel: Channel, videos: Video[]) {
  const today = new Date()
  const dd = String(today.getDate()).padStart(2, '0')
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const yy = String(today.getFullYear()).slice(2)
  const slug = `${dd}${mm}${yy}`
  const existing = videos.filter(
    v => v.channelId === channel.id && v.id.includes(`-${slug}-`)
  )
  return `@${channel.slug}-${slug}-${existing.length + 1}`
}

export default function NewVideoModal({ channel, teamMembers, videos, onClose, onCreate }: Props) {
  const previewId = generatePreviewId(channel, videos)

  const [title, setTitle] = useState('')
  const [publicationDate, setPublicationDate] = useState('')
  const [roteirista, setRoteirista] = useState(teamMembers[0]?.id ?? '')
  const [editor, setEditor] = useState(teamMembers[0]?.id ?? '')
  const [thumbDesigner, setThumbDesigner] = useState(teamMembers[0]?.id ?? '')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !publicationDate) return
    onCreate({ title: title.trim(), publicationDate, roteirista, editor, thumbDesigner })
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-gray-900 font-bold text-base">Novo vídeo</h2>
            <p className="text-gray-400 text-xs mt-0.5">{channel.name}</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 flex items-center gap-2">
            <span className="text-gray-400 text-xs">ID gerado:</span>
            <span className="font-mono text-sm text-gray-700 font-medium">{previewId}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-5 pt-4 pb-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Título / tema <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Ex: Por que canais falham no YouTube"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              required
            />
            <p className="text-[10px] text-gray-400 mt-1">O tema é obrigatório — o card será criado em "Tema definido"</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Data de publicação alvo <span className="text-red-400">*</span>
            </label>
            <input
              type="date"
              value={publicationDate}
              onChange={e => setPublicationDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              required
            />
            {publicationDate && (
              <p className="text-xs text-gray-400 mt-1">
                Prazos calculados automaticamente a partir desta data
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <MemberSelect label="Roteirista" value={roteirista} onChange={setRoteirista} members={teamMembers} />
            <MemberSelect label="Editor" value={editor} onChange={setEditor} members={teamMembers} />
            <MemberSelect label="Designer thumb" value={thumbDesigner} onChange={setThumbDesigner} members={teamMembers} />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !publicationDate}
              className="flex-1 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
            >
              Criar vídeo
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function MemberSelect({
  label,
  value,
  onChange,
  members,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  members: TeamMember[]
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-2 py-2 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300"
      >
        {members.map(m => (
          <option key={m.id} value={m.id}>
            {m.initials} — {m.name}
          </option>
        ))}
      </select>
    </div>
  )
}
