import { Lock } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts'
import type { Video } from '../../types'

interface Props {
  video: Video
}

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <p className="text-xs text-gray-400 font-medium mb-1">{label}</p>
      <p className="text-xl font-bold text-gray-800">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      {children}
    </div>
  )
}

export default function AnalisePage({ video }: Props) {
  const isPublished = !!video.videoPostedUrl

  if (!isPublished || !video.analytics) {
    return (
      <div className="p-6">
        <div className="rounded-xl bg-gray-50 border border-dashed border-gray-300 p-8 text-center">
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-3">
            <Lock size={18} className="text-gray-400" />
          </div>
          <p className="text-gray-700 font-medium text-sm">Analytics disponível após publicação</p>
          <p className="text-gray-400 text-xs mt-1">
            Publicação prevista: {video.publicationDate.split('-').reverse().join('/')}
          </p>
        </div>

        {/* Locked preview */}
        <div className="mt-4 grid grid-cols-3 gap-3 opacity-[0.4] pointer-events-none select-none">
          <StatCard label="Views" value="—" />
          <StatCard label="CTR" value="—%" />
          <StatCard label="AVD" value="—:—" />
          <StatCard label="Watch Time %" value="—%" />
          <StatCard label="@30s" value="—%" />
          <StatCard label="WTPI" value="—" />
        </div>
      </div>
    )
  }

  const a = video.analytics

  const retentionData = a.retentionCurve.map(p => ({
    ...p,
    label: `${Math.floor(p.segundo / 60)}:${String(p.segundo % 60).padStart(2, '0')}`,
  }))

  return (
    <div className="p-6 space-y-6 overflow-y-auto">
      {/* Main metrics */}
      <Section title="Métricas principais">
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Views" value={a.views.toLocaleString('pt-BR')} />
          <StatCard label="CTR" value={`${a.ctr}%`} />
          <StatCard label="AVD" value={a.avd} />
          <StatCard label="Watch Time %" value={`${a.watchTimePct}%`} />
          <StatCard label="@30s" value={`${a.at30s}%`} />
          <StatCard label="WTPI" value={a.wtpi.toFixed(1)} />
        </div>
      </Section>

      {/* CTR e AVD por fonte */}
      <Section title="CTR e AVD por fonte de tráfego">
        <div className="bg-gray-50 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-400 border-b border-gray-200">
                <th className="text-left px-4 py-2.5 font-medium">Fonte</th>
                <th className="text-right px-4 py-2.5 font-medium">Views</th>
                <th className="text-right px-4 py-2.5 font-medium">CTR</th>
                <th className="text-right px-4 py-2.5 font-medium">AVD</th>
                <th className="text-right px-4 py-2.5 font-medium">WTPI</th>
              </tr>
            </thead>
            <tbody>
              {a.byTrafficSource.map(row => (
                <tr key={row.source} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-2 text-gray-700">{row.source}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.views.toLocaleString('pt-BR')}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.ctr}%</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.avd}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.wtpi?.toFixed(1) ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* CTR e AVD por audiência */}
      <Section title="CTR e AVD por tipo de audiência">
        <div className="bg-gray-50 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-400 border-b border-gray-200">
                <th className="text-left px-4 py-2.5 font-medium">Tipo</th>
                <th className="text-right px-4 py-2.5 font-medium">Views</th>
                <th className="text-right px-4 py-2.5 font-medium">CTR</th>
                <th className="text-right px-4 py-2.5 font-medium">AVD</th>
              </tr>
            </thead>
            <tbody>
              {a.byAudienceType.map(row => (
                <tr key={row.type} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-2 text-gray-700">{row.type}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.views.toLocaleString('pt-BR')}</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.ctr}%</td>
                  <td className="px-4 py-2 text-right text-gray-600">{row.avd}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  )
}
