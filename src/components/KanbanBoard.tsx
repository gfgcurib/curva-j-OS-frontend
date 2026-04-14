import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { useDroppable } from '@dnd-kit/core'
import { useDraggable } from '@dnd-kit/core'
import type { KanbanColumn, Video, TeamMember, BoardId, VideoStatus } from '../types'
import { BOARD_FIRST_STATUS } from '../types'
import VideoCard from './VideoCard'

interface Props {
  columns: KanbanColumn[]
  videos: Video[]
  teamMembers: TeamMember[]
  boardId: BoardId
  onVideoClick: (videoId: string) => void
  onMoveVideo: (videoId: string, newStatus: VideoStatus) => void
}

function DroppableColumn({ id, children, isAutoCol }: { id: string; children: React.ReactNode; isAutoCol?: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div
      ref={setNodeRef}
      className={`flex-1 rounded-xl p-2.5 space-y-2 overflow-y-auto transition-colors ${
        isAutoCol ? 'bg-blue-50 border border-blue-100' : 'bg-gray-100'
      } ${isOver ? 'ring-2 ring-indigo-400 bg-indigo-50' : ''}`}
    >
      {children}
    </div>
  )
}

function DraggableCard({ video, teamMembers, onClick }: { video: Video; teamMembers: TeamMember[]; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: video.id,
    data: { video },
  })

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`${isDragging ? 'opacity-30' : ''}`}
      style={{ touchAction: 'none' }}
    >
      <VideoCard video={video} teamMembers={teamMembers} onClick={onClick} />
    </div>
  )
}

function BoardDropZone({ boardId, label, isOver }: { boardId: string; label: string; isOver: boolean }) {
  const { setNodeRef } = useDroppable({ id: `board-${boardId}` })
  return (
    <div
      ref={setNodeRef}
      className={`flex-1 py-2 px-4 rounded-lg text-center text-sm font-medium transition-all ${
        isOver
          ? 'bg-indigo-600 text-white scale-105'
          : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
      }`}
    >
      {label}
    </div>
  )
}

const BOARD_LABELS: Record<string, string> = {
  ideacao: 'Ideação',
  producao: 'Produção',
  publicacao: 'Publicação',
}

export default function KanbanBoard({ columns, videos, teamMembers, boardId, onVideoClick, onMoveVideo }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [overBoardId, setOverBoardId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const activeVideo = activeId ? videos.find(v => v.id === activeId) : null

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string)
  }

  function handleDragOver(event: any) {
    const overId = event.over?.id as string | undefined
    if (overId?.startsWith('board-')) {
      setOverBoardId(overId.replace('board-', ''))
    } else {
      setOverBoardId(null)
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveId(null)
    setOverBoardId(null)

    if (!over || !active) return

    const videoId = active.id as string
    const overId = over.id as string

    // Dropped on a cross-board zone
    if (overId.startsWith('board-')) {
      const targetBoard = overId.replace('board-', '') as Exclude<BoardId, 'analise'>
      if (targetBoard !== boardId) {
        const firstStatus = BOARD_FIRST_STATUS[targetBoard]
        onMoveVideo(videoId, firstStatus)
      }
      return
    }

    // Dropped on a column within this board
    const targetColumn = columns.find(c => c.status === overId)
    if (targetColumn) {
      const video = videos.find(v => v.id === videoId)
      if (video && video.status !== targetColumn.status) {
        onMoveVideo(videoId, targetColumn.status)
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      {/* Cross-board drop zones — only visible while dragging */}
      {activeId && (
        <div className="flex gap-3 px-5 pt-3 pb-1">
          {(['ideacao', 'producao', 'publicacao'] as const).map(b => (
            <BoardDropZone
              key={b}
              boardId={b}
              label={BOARD_LABELS[b]}
              isOver={overBoardId === b}
            />
          ))}
        </div>
      )}

      <div className="h-full overflow-x-auto">
        <div className="flex gap-4 p-5 h-full min-w-max">
          {columns.map(col => {
            const colVideos = videos.filter(v => v.status === col.status)

            return (
              <div key={col.status} className="w-[270px] flex flex-col">
                {/* Column header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-gray-700 font-semibold text-sm">{col.label}</span>
                  <span className="bg-gray-200 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full">
                    {colVideos.length}
                  </span>
                </div>

                {/* Column body */}
                <DroppableColumn id={col.status}>
                  {colVideos.length === 0 && (
                    <div className="flex items-center justify-center h-20 text-gray-400 text-xs">
                      Nenhum vídeo
                    </div>
                  )}
                  {colVideos.map(video => (
                    <DraggableCard
                      key={video.id}
                      video={video}
                      teamMembers={teamMembers}
                      onClick={() => onVideoClick(video.id)}
                    />
                  ))}
                </DroppableColumn>
              </div>
            )
          })}
        </div>
      </div>

      <DragOverlay>
        {activeVideo && (
          <div className="opacity-90 rotate-2 shadow-xl">
            <VideoCard video={activeVideo} teamMembers={teamMembers} onClick={() => {}} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
