import { TrendingUp, Clock, Eye, Film } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import type { Channel, Video, TeamMember } from '../types'

interface Props {
  channel: Channel
  videos: Video[]
  teamMembers: TeamMember[]
  onVideoClick: (videoId: string) => void
}

function MetricCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  color: string
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${color}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-400 mt-0.5">{label}</p>
    </div>
  )
}

export default function AnalyticsDashboard({ channel, videos, teamMembers, onVideoClick }: Props) {
  const totalViews = videos.reduce((s, v) => s + (v.analytics?.views ?? 0), 0)
  const avgCtr = videos.length
    ? (videos.reduce((s, v) => s + (v.analytics?.ctr ?? 0), 0) / videos.length).toFixed(1)
    : '—'
  const avgAvd = videos.length
    ? videos.find(v => v.analytics)?.analytics?.avd ?? '—'
    : '—'
  const avgAt30 = videos.length
    ? Math.round(videos.reduce((s, v) => s + (v.analytics?.at30s ?? 0), 0) / videos.length)
    : '—'

  const chartData = videos
    .filter(v => v.analytics)
    .map(v => ({
      name: v.id.split('-').slice(-2).join('-'),
      views: v.analytics!.views,
      ctr: v.analytics!.ctr,
    }))

  return (
    <div className="h-full overflow-y-auto p-5">
      {videos.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-400">
          <div className="text-center">
            <Film size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Nenhum vídeo publicado ainda</p>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Canal — últimos 30 dias
            </h2>
            <div className="grid grid-cols-5 gap-3">
              <MetricCard
                icon={<Eye size={16} className="text-indigo-600" />}
                label="Views totais"
                value={totalViews.toLocaleString('pt-BR')}
                color="bg-indigo-50"
              />
              <MetricCard
                icon={<TrendingUp size={16} className="text-green-600" />}
                label="CTR médio"
                value={`${avgCtr}%`}
                color="bg-green-50"
              />
              <MetricCard
                icon={<Clock size={16} className="text-blue-600" />}
                label="AVD médio"
                value={avgAvd}
                color="bg-blue-50"
              />
              <MetricCard
                icon={<Film size={16} className="text-amber-600" />}
                label="Watch time %"
                value={videos[0]?.analytics?.watchTimePct ? `${videos[0].analytics.watchTimePct}%` : '—'}
                color="bg-amber-50"
              />
              <MetricCard
                icon={<TrendingUp size={16} className="text-teal-600" />}
                label="@30s médio"
                value={`${avgAt30}%`}
                color="bg-teal-50"
              />
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Views por vídeo</h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <Tooltip />
                  <Bar dataKey="views" fill="#6366F1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700">Vídeos publicados</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs text-gray-400 border-b border-gray-100">
                    <th className="text-left px-4 py-2.5 font-medium">ID</th>
                    <th className="text-left px-4 py-2.5 font-medium">Título</th>
                    <th className="text-right px-4 py-2.5 font-medium">Views</th>
                    <th className="text-right px-4 py-2.5 font-medium">CTR</th>
                    <th className="text-right px-4 py-2.5 font-medium">AVD</th>
                    <th className="text-right px-4 py-2.5 font-medium">@30s</th>
                    <th className="text-right px-4 py-2.5 font-medium">Watch %</th>
                  </tr>
                </thead>
                <tbody>
                  {videos.map(video => (
                    <tr
                      key={video.id}
                      onClick={() => onVideoClick(video.id)}
                      className="border-b border-gray-100 last:border-0 hover:bg-indigo-50 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono text-[10px] text-gray-400">{video.id}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-gray-800 font-medium line-clamp-1 text-xs">{video.title}</span>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {video.analytics?.views.toLocaleString('pt-BR') ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {video.analytics ? `${video.analytics.ctr}%` : '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {video.analytics?.avd ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {video.analytics ? `${video.analytics.at30s}%` : '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">
                        {video.analytics ? `${video.analytics.watchTimePct}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
