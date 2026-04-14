export interface TeamMember {
  id: string
  name: string
  initials: string
  color: string
}

export interface Channel {
  id: string
  name: string
  slug: string
  color: string
  initials: string
  product: 'operacao' | 'gestao'
  clientName?: string
  subscribers: number
  videosInProduction: number
  oauthStatus: 'active' | 'needs_reauth'
  strategy?: string
  importantLinks?: string
}

export type VideoStatus =
  | 'tema_definido'
  | 'thumbnail_esbocada'
  | 'aprovado'
  | 'roteiro'
  | 'gravacao'
  | 'edicao'
  | 'refino_humano'
  | 'thumbnail_final'
  | 'seo_gerado'
  | 'agendado'
  | 'publicado'

export type BoardId = 'ideacao' | 'producao' | 'publicacao' | 'analise'

export interface KanbanColumn {
  status: VideoStatus
  label: string
}

export const BOARD_COLUMNS: Record<Exclude<BoardId, 'analise'>, KanbanColumn[]> = {
  ideacao: [
    { status: 'tema_definido', label: 'Tema definido' },
    { status: 'thumbnail_esbocada', label: 'Thumbnail esboçada' },
    { status: 'aprovado', label: 'Aprovado' },
  ],
  producao: [
    { status: 'roteiro', label: 'Roteiro' },
    { status: 'gravacao', label: 'Gravação' },
    { status: 'edicao', label: 'Edição' },
    { status: 'refino_humano', label: 'Refino humano' },
  ],
  publicacao: [
    { status: 'thumbnail_final', label: 'Thumbnail final' },
    { status: 'seo_gerado', label: 'SEO gerado' },
    { status: 'agendado', label: 'Agendado' },
    { status: 'publicado', label: 'Publicado' },
  ],
}

export const STATUS_ORDER: VideoStatus[] = [
  'tema_definido', 'thumbnail_esbocada', 'aprovado',
  'roteiro', 'gravacao', 'edicao', 'refino_humano',
  'thumbnail_final', 'seo_gerado', 'agendado', 'publicado',
]

export const NEXT_STATUS: Partial<Record<VideoStatus, VideoStatus>> = {
  tema_definido: 'thumbnail_esbocada',
  thumbnail_esbocada: 'aprovado',
  aprovado: 'roteiro',
  roteiro: 'gravacao',
  gravacao: 'edicao',
  edicao: 'refino_humano',
  refino_humano: 'thumbnail_final',
  thumbnail_final: 'seo_gerado',
  seo_gerado: 'agendado',
  agendado: 'publicado',
}

export const STATUS_LABELS: Record<VideoStatus, string> = {
  tema_definido: 'Tema definido',
  thumbnail_esbocada: 'Thumbnail esboçada',
  aprovado: 'Aprovado',
  roteiro: 'Roteiro',
  gravacao: 'Gravação',
  edicao: 'Edição',
  refino_humano: 'Refino humano',
  thumbnail_final: 'Thumbnail final',
  seo_gerado: 'SEO gerado',
  agendado: 'Agendado',
  publicado: 'Publicado',
}

export const STATUS_BOARD: Record<VideoStatus, BoardId> = {
  tema_definido: 'ideacao',
  thumbnail_esbocada: 'ideacao',
  aprovado: 'ideacao',
  roteiro: 'producao',
  gravacao: 'producao',
  edicao: 'producao',
  refino_humano: 'producao',
  thumbnail_final: 'publicacao',
  seo_gerado: 'publicacao',
  agendado: 'publicacao',
  publicado: 'publicacao',
}

export const BOARD_FIRST_STATUS: Record<Exclude<BoardId, 'analise'>, VideoStatus> = {
  ideacao: 'tema_definido',
  producao: 'roteiro',
  publicacao: 'thumbnail_final',
}

export interface Thumbnail {
  variant: 'A' | 'B' | 'C'
  driveUrl: string
  status: 'em_teste' | 'pausada' | 'pendente'
}

export interface ActivityLogEntry {
  id: string
  userId: string
  action: string
  timestamp: string
}

export interface TrafficSource {
  source: string
  views: number
  ctr: number
  avd: string
  wtpi?: number
}

export interface AudienceType {
  type: string
  views: number
  ctr: number
  avd: string
}

export interface RetentionPoint {
  segundo: number
  pct: number
}

export interface VideoAnalytics {
  views: number
  ctr: number
  avd: string
  watchTimePct: number
  at30s: number
  wtpi: number
  byTrafficSource: TrafficSource[]
  byAudienceType: AudienceType[]
  demographics: {
    ageGroups: Array<{ range: string; pct: number }>
    genders: Array<{ gender: string; pct: number }>
    locations: Array<{ country: string; pct: number }>
    devices: Array<{ device: string; pct: number }>
  }
  suggestedBy: string[]
  retentionCurve: RetentionPoint[]
}

export interface Video {
  id: string
  channelId: string
  title: string
  status: VideoStatus
  publicationDate: string
  publicationTime: string
  createdAt: string
  deadlines: {
    ideacao: string
    roteiro: string
    gravacao: string
    edicao: string
    refino: string
    publicacao: string
  }
  team: {
    roteirista: string
    editor: string
    thumbDesigner: string
  }
  // Ideação
  tema: string
  tituloOpcoes: string[]
  esbocoThumbnailUrl: string
  // Produção
  roteiroUrl: string
  roteiroTexto: string
  observacoesProducao: string
  files: {
    videoBrutoDrive: string
    videoEditadoDrive: string
    audioDrive: string
  }
  // Publicação
  thumbnails: Thumbnail[]
  tituloPubOpcoes: string[]
  descricao: string
  tags: string[]
  // Geral
  videoPostedUrl: string
  activityLog: ActivityLogEntry[]
  analytics?: VideoAnalytics
}
