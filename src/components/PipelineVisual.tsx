import { Check } from 'lucide-react'
import type { Video } from '../types'
import { STATUS_ORDER } from '../types'

const PIPELINE_STEPS = [
  { label: 'Ideação', statuses: ['tema_definido', 'thumbnail_esbocada', 'aprovado'] },
  { label: 'Roteiro', statuses: ['roteiro'] },
  { label: 'Gravação', statuses: ['gravacao'] },
  { label: 'Edição', statuses: ['edicao'] },
  { label: 'Refino', statuses: ['refino_humano'] },
  { label: 'Publicação', statuses: ['thumbnail_final', 'seo_gerado', 'agendado'] },
  { label: 'Análise', statuses: ['publicado'] },
]

function getDeadlineForStep(video: Video, stepIdx: number): string {
  const map = [
    video.deadlines.ideacao,
    video.deadlines.roteiro,
    video.deadlines.gravacao,
    video.deadlines.edicao,
    video.deadlines.refino,
    video.deadlines.publicacao,
    video.deadlines.publicacao,
  ]
  return map[stepIdx] ?? ''
}

function deadlineColor(deadline: string) {
  if (!deadline) return 'text-gray-400'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(deadline)
  d.setHours(0, 0, 0, 0)
  const diff = Math.ceil((d.getTime() - today.getTime()) / 86400000)
  if (diff < 0) return 'text-red-500'
  if (diff <= 1) return 'text-amber-500'
  return 'text-gray-400'
}

function formatDate(iso: string) {
  if (!iso) return ''
  const [, m, d] = iso.split('-')
  return `${d}/${m}`
}

export default function PipelineVisual({ video }: { video: Video }) {
  const currentStatusIdx = STATUS_ORDER.indexOf(video.status)

  return (
    <div className="flex items-start gap-0 overflow-x-auto py-2">
      {PIPELINE_STEPS.map((step, i) => {
        const stepStatusIdxes = step.statuses.map(s => STATUS_ORDER.indexOf(s as any))
        const maxIdx = Math.max(...stepStatusIdxes)
        const minIdx = Math.min(...stepStatusIdxes)

        const isDone = currentStatusIdx > maxIdx
        const isActive = currentStatusIdx >= minIdx && currentStatusIdx <= maxIdx
        const deadline = getDeadlineForStep(video, i)
        const dlColor = deadlineColor(deadline)

        return (
          <div key={step.label} className="flex items-center">
            <div className="flex flex-col items-center min-w-[72px]">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                  isDone
                    ? 'bg-green-500 border-green-500'
                    : isActive
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-white border-gray-300'
                }`}
              >
                {isDone ? (
                  <Check size={13} className="text-white" />
                ) : isActive ? (
                  <div className="w-2.5 h-2.5 rounded-full bg-white" />
                ) : null}
              </div>

              <p
                className={`text-[10px] font-medium mt-1 text-center leading-tight ${
                  isDone ? 'text-green-600' : isActive ? 'text-blue-600' : 'text-gray-400'
                }`}
              >
                {step.label}
              </p>

              {deadline && (
                <p className={`text-[9px] mt-0.5 ${dlColor}`}>{formatDate(deadline)}</p>
              )}
            </div>

            {i < PIPELINE_STEPS.length - 1 && (
              <div
                className={`h-0.5 w-6 flex-shrink-0 mb-6 ${
                  currentStatusIdx > Math.max(...step.statuses.map(s => STATUS_ORDER.indexOf(s as any)))
                    ? 'bg-green-400'
                    : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
