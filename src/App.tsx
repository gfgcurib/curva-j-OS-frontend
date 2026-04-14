import { useState } from 'react'
import type { BoardId, Video, VideoStatus } from './types'
import { NEXT_STATUS, BOARD_COLUMNS } from './types'
import { CHANNELS as INITIAL_CHANNELS, TEAM_MEMBERS, MOCK_VIDEOS } from './mockData'
import type { Channel } from './types'
import Sidebar from './components/Sidebar'
import ChannelHeader from './components/ChannelHeader'
import KanbanBoard from './components/KanbanBoard'
import AnalyticsDashboard from './components/AnalyticsDashboard'
import VideoDetail from './components/VideoDetail'
import NewVideoModal from './components/NewVideoModal'
import ScheduleView from './components/ScheduleView'
import ChannelStrategyDrawer from './components/ChannelStrategyDrawer'

const BOARD_TABS: { id: BoardId; label: string }[] = [
  { id: 'ideacao', label: 'Ideação' },
  { id: 'producao', label: 'Produção' },
  { id: 'publicacao', label: 'Publicação' },
  { id: 'analise', label: 'Análise de dados' },
]

const BOARD_STATUS_MAP: Record<Exclude<BoardId, 'analise'>, VideoStatus[]> = {
  ideacao: ['tema_definido', 'thumbnail_esbocada', 'aprovado'],
  producao: ['roteiro', 'gravacao', 'edicao', 'refino_humano'],
  publicacao: ['thumbnail_final', 'seo_gerado', 'agendado', 'publicado'],
}

export default function App() {
  const [channels, setChannels] = useState<Channel[]>(INITIAL_CHANNELS)
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>('paulovieira')
  const [activeBoard, setActiveBoard] = useState<BoardId>('ideacao')
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null)
  const [isNewVideoModalOpen, setIsNewVideoModalOpen] = useState(false)
  const [videos, setVideos] = useState<Video[]>(MOCK_VIDEOS)
  const [showSchedule, setShowSchedule] = useState(false)
  const [showStrategy, setShowStrategy] = useState(false)

  const selectedChannel = selectedChannelId ? channels.find(c => c.id === selectedChannelId) : null

  const channelVideos = selectedChannelId
    ? videos.filter(v => v.channelId === selectedChannelId)
    : []

  const boardVideos =
    activeBoard === 'analise'
      ? channelVideos.filter(v => v.status === 'publicado')
      : channelVideos.filter(v => BOARD_STATUS_MAP[activeBoard].includes(v.status))

  const selectedVideo = selectedVideoId ? videos.find(v => v.id === selectedVideoId) ?? null : null

  function handleAdvanceStage(videoId: string) {
    setVideos(prev =>
      prev.map(v => {
        if (v.id !== videoId) return v
        const next = NEXT_STATUS[v.status]
        if (!next) return v
        return { ...v, status: next }
      })
    )
  }

  function handleMoveVideo(videoId: string, newStatus: VideoStatus) {
    setVideos(prev =>
      prev.map(v => {
        if (v.id !== videoId) return v
        return { ...v, status: newStatus }
      })
    )
  }

  function handleUpdateVideo(videoId: string, updates: Partial<Video>) {
    setVideos(prev =>
      prev.map(v => {
        if (v.id !== videoId) return v
        return { ...v, ...updates }
      })
    )
  }

  function handleCreateVideo(data: {
    title: string
    publicationDate: string
    roteirista: string
    editor: string
    thumbDesigner: string
  }) {
    const today = new Date().toISOString().split('T')[0]
    const dd = today.slice(8, 10)
    const mm = today.slice(5, 7)
    const yy = today.slice(2, 4)
    const dateSlug = `${dd}${mm}${yy}`
    const existingToday = videos.filter(
      v => v.channelId === selectedChannelId && v.id.includes(`-${dateSlug}-`)
    )
    const seq = existingToday.length + 1
    const channel = selectedChannel!
    const newId = `@${channel.slug}-${dateSlug}-${seq}`

    const pub = new Date(data.publicationDate)
    const sub = (d: number) => {
      const dt = new Date(pub)
      dt.setDate(dt.getDate() - d)
      return dt.toISOString().split('T')[0]
    }

    const newVideo: Video = {
      id: newId,
      channelId: selectedChannelId!,
      title: data.title,
      status: 'tema_definido',
      publicationDate: data.publicationDate,
      publicationTime: '14:00',
      createdAt: today,
      deadlines: {
        ideacao: today,
        roteiro: sub(6),
        gravacao: sub(5),
        edicao: sub(4),
        refino: sub(3),
        publicacao: data.publicationDate,
      },
      team: {
        roteirista: data.roteirista,
        editor: data.editor,
        thumbDesigner: data.thumbDesigner,
      },
      tema: data.title,
      tituloOpcoes: [data.title, '', ''],
      esbocoThumbnailUrl: '',
      roteiroUrl: '',
      roteiroTexto: '',
      observacoesProducao: '',
      files: {
        videoBrutoDrive: '',
        videoEditadoDrive: '',
        audioDrive: '',
      },
      thumbnails: [
        { variant: 'A', driveUrl: '', status: 'pendente' },
        { variant: 'B', driveUrl: '', status: 'pendente' },
        { variant: 'C', driveUrl: '', status: 'pendente' },
      ],
      tituloPubOpcoes: ['', '', ''],
      descricao: '',
      tags: [],
      videoPostedUrl: '',
      activityLog: [
        {
          id: `log-${Date.now()}`,
          userId: 'gc',
          action: 'Vídeo criado',
          timestamp: new Date().toISOString(),
        },
      ],
    }

    setVideos(prev => [...prev, newVideo])
    setIsNewVideoModalOpen(false)
    setActiveBoard('ideacao')
  }

  function handleSelectChannel(id: string) {
    setSelectedChannelId(id)
    setActiveBoard('ideacao')
    setSelectedVideoId(null)
    setShowSchedule(false)
  }

  function handleShowSchedule() {
    setShowSchedule(true)
    setSelectedChannelId(null)
  }

  function handleSaveStrategy(channelId: string, strategy: string, links: string) {
    setChannels(prev =>
      prev.map(c =>
        c.id === channelId ? { ...c, strategy, importantLinks: links } : c
      )
    )
  }

  function handleVideoClickFromSchedule(videoId: string) {
    setSelectedVideoId(videoId)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar
        channels={channels}
        selectedChannelId={selectedChannelId}
        onSelectChannel={handleSelectChannel}
        allVideos={videos}
        showSchedule={showSchedule}
        onShowSchedule={handleShowSchedule}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {showSchedule ? (
          <ScheduleView
            videos={videos}
            channels={channels}
            onVideoClick={handleVideoClickFromSchedule}
          />
        ) : selectedChannel ? (
          <>
            <ChannelHeader
              channel={selectedChannel}
              onNewVideo={() => setIsNewVideoModalOpen(true)}
              onOpenStrategy={() => setShowStrategy(true)}
            />

            {/* Board tabs */}
            <div className="bg-white border-b border-gray-200 px-6 flex gap-0">
              {BOARD_TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveBoard(tab.id)}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeBoard === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.id !== 'analise' && (
                    <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                      activeBoard === tab.id ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {channelVideos.filter(v => BOARD_STATUS_MAP[tab.id as Exclude<BoardId, 'analise'>].includes(v.status)).length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Board content */}
            <div className="flex-1 overflow-hidden">
              {activeBoard === 'analise' ? (
                <AnalyticsDashboard
                  channel={selectedChannel}
                  videos={boardVideos}
                  teamMembers={TEAM_MEMBERS}
                  onVideoClick={setSelectedVideoId}
                />
              ) : (
                <KanbanBoard
                  columns={BOARD_COLUMNS[activeBoard]}
                  videos={boardVideos}
                  teamMembers={TEAM_MEMBERS}
                  boardId={activeBoard}
                  onVideoClick={setSelectedVideoId}
                  onMoveVideo={handleMoveVideo}
                />
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            Selecione um canal na sidebar
          </div>
        )}
      </div>

      {selectedVideo && (
        <VideoDetail
          video={selectedVideo}
          channels={channels}
          teamMembers={TEAM_MEMBERS}
          onClose={() => setSelectedVideoId(null)}
          onAdvanceStage={handleAdvanceStage}
          onUpdateVideo={handleUpdateVideo}
        />
      )}

      {isNewVideoModalOpen && selectedChannel && (
        <NewVideoModal
          channel={selectedChannel}
          teamMembers={TEAM_MEMBERS}
          videos={videos}
          onClose={() => setIsNewVideoModalOpen(false)}
          onCreate={handleCreateVideo}
        />
      )}

      {showStrategy && selectedChannel && (
        <ChannelStrategyDrawer
          channel={selectedChannel}
          onClose={() => setShowStrategy(false)}
          onSave={handleSaveStrategy}
        />
      )}
    </div>
  )
}
