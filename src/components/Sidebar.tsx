import { useState } from 'react'
import {
  BarChart3,
  Bell,
  BriefcaseBusiness,
  Building2,
  Cake,
  Calendar,
  ChevronDown,
  ChevronsLeft,
  CircleUserRound,
  Coffee,
  Compass,
  ContactRound,
  Gift,
  History,
  LayoutTemplate,
  LoaderCircle,
  LogOut,
  Megaphone,
  MessageCircle,
  MessageSquarePlus,
  Package,
  PanelLeft,
  RefreshCw,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Brand } from '@/components/Brand'
import { UserAvatar } from '@/components/UserAvatar'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'
import { useAsk } from '@/contexts/AskContext'
import { useAuth } from '@/contexts/AuthContext'
import { useTour } from '@/contexts/TourContext'
import { deleteConversation } from '@/services/ask'
import type { AskConversation } from '@/types/crm'
import { cn } from '@/lib/utils'

const primary = [
  { to: '/ask', label: 'Agent', icon: Sparkles, badge: 'IA' },
  { to: '/mensagens', label: 'Mensagens (WhatsApp)', icon: MessageCircle, badge: 'Zap' },
]

// Agrupa as telas de vendas/análise. Campanhas e Formulários ficam EXCLUSIVAMENTE
// na seção "Campanhas" (campaignsNav) — não duplicar aqui.
const sales = [
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { to: '/jornada', label: 'Jornada Disney (Quadro)', icon: Sparkles, badge: 'Visão' },
  { to: '/pipeline', label: 'Pipeline', icon: PanelLeft },
  { to: '/recuperacao', label: 'Recuperação', icon: RefreshCw },
  { to: '/negocios', label: 'Negócios', icon: BriefcaseBusiness },
]

// Clientes SD: clientes, empresas/B2B e pontos de revenda, nessa ordem.
const clientesSdNav = [
  { to: '/contatos', label: 'Clientes', icon: ContactRound },
  { to: '/empresas', label: 'Empresas / B2B', icon: Building2 },
  { to: '/pontos-de-revenda', label: 'Pontos de Revenda', icon: Store },
]

// Agrupa a jornada do cliente: pedidos, fidelidade, indicações e agenda.
const jornadaNav = [
  { to: '/pedidos', label: 'Pedidos (Funil / Cards)', icon: ShoppingBag },
  { to: '/fidelidade', label: 'Fidelidade', icon: Coffee, badge: 'Novo' },
  { to: '/indicacoes', label: 'Indicações', icon: Gift, badge: 'Clube' },
  { to: '/agenda', label: 'Agenda', icon: Calendar, badge: 'Novo' },
  { to: '/lembretes', label: 'Lembretes & Recorrência', icon: Bell, badge: 'Hoje' },
]

const productsNav = [{ to: '/produtos', label: 'Produtos', icon: Package }]

// Campanhas: gestão de campanhas (cadastro) e formulários de captação de leads.
const campaignsNav = [
  { to: '/campanhas', label: 'Campanhas', icon: Megaphone },
  // /captura é a rota PÚBLICA do formulário (LeadCapture, fora do CRM).
  // Dentro do app, a gestão dos formulários fica em /formularios.
  { to: '/formularios', label: 'Formulários de Captação', icon: LayoutTemplate },
]

export function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}: {
  collapsed: boolean
  setCollapsed: (value: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (value: boolean) => void
}) {
  const { user, logout } = useAuth()
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    setOpen,
    newConversation,
    refreshConversations,
  } = useAsk()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { startTourForCurrentPage, tourDisabled } = useTour()
  const [salesOpen, setSalesOpen] = useState(true)
  const [jornadaOpen, setJornadaOpen] = useState(true)
  const [clientesSdOpen, setClientesSdOpen] = useState(true)
  const [productsOpen, setProductsOpen] = useState(true)
  const [campaignsOpen, setCampaignsOpen] = useState(true)
  const [askOpen, setAskOpen] = useState(true)
  const [userOpen, setUserOpen] = useState(false)
  const [conversationToDelete, setConversationToDelete] = useState<AskConversation | null>(null)
  const [deleting, setDeleting] = useState(false)
  const compact = collapsed && !mobileOpen
  const closeMobile = () => setMobileOpen(false)

  async function handleConfirmDelete() {
    if (!conversationToDelete || deleting) return
    setDeleting(true)
    const target = conversationToDelete
    try {
      await deleteConversation(target.id)
      if (activeConversationId === target.id) {
        newConversation(false)
      }
      await refreshConversations()
      toast({
        title: 'Conversa excluída',
        description: 'A conversa e suas mensagens foram removidas.',
      })
      setConversationToDelete(null)
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao excluir conversa',
        description: error instanceof Error ? error.message : 'Tente novamente.',
      })
    } finally {
      setDeleting(false)
    }
  }
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Fechar menu"
          className="fixed inset-0 z-40 bg-black/65 crm-mobile-backdrop"
          onClick={closeMobile}
        />
      )}
      <aside
        className={cn(
          'crm-sidebar inset-y-0 left-0 z-50 flex flex-col border-r border-[#382618] bg-[#1f150e] text-[#f2e9df] transition-[width,transform] duration-200 ease-in-out md:static md:translate-x-0 fixed shadow-[4px_0_24px_rgba(20,10,5,0.25)]',
          compact ? 'w-14 shrink-0' : 'w-60 shrink-0',
          mobileOpen ? 'crm-sidebar-open' : 'max-md:-translate-x-full',
        )}
      >
        <div
          className={cn(
            'flex h-12 shrink-0 items-center border-b border-[#382618] bg-[#1a110a]',
            compact ? 'justify-center px-2' : 'justify-between px-3',
          )}
        >
          <Brand compact={compact} />
          {!compact && (
            <button
              onClick={() => setCollapsed(true)}
              title="Recolher sidebar"
              className="rounded p-1.5 text-[#a89582] hover:bg-[#2e1f14] hover:text-[#fbf5ef] transition"
            >
              <ChevronsLeft className="size-3.5" />
            </button>
          )}
          <button
            className="crm-mobile-close rounded p-1.5 text-[#a89582] hover:bg-[#2e1f14]"
            onClick={closeMobile}
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
          {compact && (
            <button
              onClick={() => setCollapsed(false)}
              title="Expandir sidebar"
              className="mb-3 grid h-8 w-full place-items-center rounded text-[#a89582] hover:bg-[#2e1f14] hover:text-[#fbf5ef]"
            >
              <PanelLeft className="size-4" />
            </button>
          )}
          <div className="mb-3 space-y-1">
            {primary.map(({ to, label, icon: Icon, badge }) => (
              <NavLink
                key={to}
                to={to}
                title={compact ? label : undefined}
                onClick={closeMobile}
                className={({ isActive }) =>
                  cn(
                    'group flex h-8 items-center rounded-md text-[12px] font-medium transition',
                    compact ? 'justify-center' : 'justify-between px-2',
                    isActive
                      ? 'bg-[#3d2719] text-[#fff8f0] font-bold shadow-2xs border-l-2 border-amber-400 pl-1.5'
                      : 'text-[#d6c4b2] hover:bg-[#2a1c12] hover:text-[#ffffff]',
                  )
                }
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="size-3.5 shrink-0 text-amber-400" />
                  {!compact && <span>{label}</span>}
                </div>
                {!compact && badge && (
                  <span className="rounded border border-amber-400/40 bg-amber-500/20 px-1 py-0.2 font-mono text-[9px] font-bold text-amber-300">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          <SidebarSection
            title="Jornada SD"
            compact={compact}
            open={jornadaOpen}
            setOpen={setJornadaOpen}
          >
            <SectionLinks items={jornadaNav} compact={compact} onNavigate={closeMobile} />
          </SidebarSection>
          <SidebarSection
            title="CLIENTES SD"
            compact={compact}
            open={clientesSdOpen}
            setOpen={setClientesSdOpen}
          >
            <SectionLinks items={clientesSdNav} compact={compact} onNavigate={closeMobile} />
          </SidebarSection>
          <SidebarSection
            title="Produtos"
            compact={compact}
            open={productsOpen}
            setOpen={setProductsOpen}
          >
            <SectionLinks items={productsNav} compact={compact} onNavigate={closeMobile} />
          </SidebarSection>
          <SidebarSection
            title="Campanhas"
            compact={compact}
            open={campaignsOpen}
            setOpen={setCampaignsOpen}
          >
            <SectionLinks items={campaignsNav} compact={compact} onNavigate={closeMobile} />
          </SidebarSection>
          <SidebarSection
            title="Informações Extras"
            compact={compact}
            open={salesOpen}
            setOpen={setSalesOpen}
          >
            <SectionLinks items={sales} compact={compact} onNavigate={closeMobile} />
          </SidebarSection>
          <SidebarSection title="Conversas" compact={compact} open={askOpen} setOpen={setAskOpen}>
            <button
              title={compact ? 'Nova conversa' : undefined}
              onClick={() => {
                newConversation(false)
                navigate('/ask')
                closeMobile()
              }}
              className={cn(
                'flex h-8 w-full items-center rounded-md text-[12px] text-[#b5a08c] hover:bg-[#2e1f14] hover:text-[#fff8f0]',
                compact ? 'justify-center' : 'gap-2 px-2',
              )}
            >
              <MessageSquarePlus className="size-3.5 text-amber-400" />
              {!compact && 'Nova conversa'}
            </button>
            {!compact &&
              conversations.slice(0, 6).map((conversation) => (
                <div
                  key={conversation.id}
                  className="group relative flex h-7 w-full items-center rounded-md px-2 pl-7 hover:bg-[#2a1c12]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveConversationId(conversation.id)
                      navigate('/ask')
                      closeMobile()
                    }}
                    className={cn(
                      'min-w-0 flex-1 truncate text-left text-[10px] transition',
                      activeConversationId === conversation.id
                        ? 'font-bold text-[#fff8f0]'
                        : 'text-[#b5a08c] group-hover:text-[#ffffff]',
                    )}
                    title={conversation.title}
                  >
                    <span className="truncate">{conversation.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setConversationToDelete(conversation)
                    }}
                    title="Excluir conversa"
                    className="ml-1 shrink-0 rounded p-1 text-[#8f7966] opacity-0 transition hover:bg-[#3d2719] hover:text-red-400 focus:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}
          </SidebarSection>
        </div>
        <div className="relative shrink-0 border-t border-[#382618] p-2 bg-[#1a110a]">
          {userOpen && !compact && (
            <div className="absolute bottom-14 left-2 right-2 overflow-hidden rounded-lg border border-[#442e1d] bg-[#24170f] py-1 shadow-[0_10px_30px_rgba(0,0,0,.5)]">
              <button
                onClick={() => {
                  navigate('/configuracoes')
                  setUserOpen(false)
                }}
                className="flex h-8 w-full items-center gap-2 px-3 text-[11px] text-[#d6c4b2] hover:bg-[#342216] hover:text-white"
              >
                <Settings className="size-3.5 text-amber-400" /> Configurações
              </button>
              <button
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                className="flex h-8 w-full items-center gap-2 px-3 text-[11px] text-red-400 hover:bg-red-950/40"
              >
                <LogOut className="size-3.5" /> Sair
              </button>
            </div>
          )}
          <button
            onClick={() => (compact ? navigate('/configuracoes') : setUserOpen(!userOpen))}
            title={compact ? 'Configurações' : undefined}
            className={cn(
              'flex h-9 w-full items-center rounded-md text-[#d6c4b2] hover:bg-[#2a1c12] hover:text-white',
              compact ? 'justify-center' : 'gap-2 px-2',
            )}
          >
            <UserAvatar user={user} />
            {!compact && (
              <>
                <span className="min-w-0 flex-1 truncate text-left text-[11px] font-semibold text-[#f8efe6]">
                  {user?.name || 'Usuário'}
                </span>
                <CircleUserRound className="size-3.5 text-[#9a8673]" />
              </>
            )}
          </button>

          {/* Botão no final do sidebar para disparar o tour guiado manualmente */}
          <button
            type="button"
            onClick={() => startTourForCurrentPage(true)}
            title={
              tourDisabled
                ? 'Tour guiado (automático desativado nas Configurações)'
                : compact
                  ? 'Tour guiado'
                  : 'Iniciar tour guiado desta página'
            }
            className={cn(
              'mt-1 flex h-8 w-full items-center rounded-md text-[11px] font-medium text-[#b5a08c] hover:bg-[#2a1c12] hover:text-white transition',
              compact ? 'justify-center' : 'gap-2 px-2',
            )}
          >
            <Compass
              className={cn(
                'size-3.5 shrink-0',
                tourDisabled ? 'text-[#85705e]' : 'text-amber-400',
              )}
            />
            {!compact && <span className="flex-1 text-left truncate">Tour guiado</span>}
            {!compact && tourDisabled && (
              <span
                className="font-mono text-[9px] text-[#85705e] px-1 rounded bg-[#2e1f14]"
                title="Auto-disparo desativado"
              >
                manual
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Diálogo de confirmação para Excluir conversa na sidebar */}
      <AlertDialog
        open={Boolean(conversationToDelete)}
        onOpenChange={(isOpen) => {
          if (!isOpen && !deleting) {
            setConversationToDelete(null)
          }
        }}
      >
        <AlertDialogContent className="bg-white border-[#e2e8f0] max-w-[420px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[15px] font-semibold text-[#1c1c1e]">
              Excluir conversa?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] text-[#64748b]">
              Esta conversa e todas as mensagens associadas serão excluídas permanentemente do
              histórico.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 gap-2">
            <AlertDialogCancel
              disabled={deleting}
              className="text-[12px] h-8 border-[#e2e8f0] text-[#475569] hover:bg-[#f8fafc]"
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(e) => {
                e.preventDefault()
                handleConfirmDelete()
              }}
              className="text-[12px] h-8 bg-red-600 hover:bg-red-700 text-white font-medium"
            >
              {deleting ? <LoaderCircle className="size-3.5 animate-spin mr-1.5" /> : null}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function SectionLinks({
  items,
  compact,
  onNavigate,
}: {
  items: { to: string; label: string; icon: any; badge?: string }[]
  compact: boolean
  onNavigate: () => void
}) {
  return (
    <>
      {items.map(({ to, label, icon: Icon, badge }) => (
        <NavLink
          key={to}
          to={to}
          title={compact ? label : undefined}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex h-8 items-center rounded-md text-[12px] transition',
              compact ? 'justify-center' : 'justify-between px-2',
              isActive
                ? 'bg-[#3d2719] text-[#fff8f0] font-bold shadow-2xs border-l-2 border-amber-400 pl-1.5'
                : 'text-[#d6c4b2] hover:bg-[#2a1c12] hover:text-[#ffffff]',
            )
          }
        >
          <div className="flex items-center gap-2 min-w-0">
            <Icon className="size-3.5 shrink-0 text-[#b5a08c]" />
            {!compact && <span className="truncate">{label}</span>}
          </div>
          {!compact && badge && (
            <span className="rounded border border-rose-400/40 bg-rose-500/20 px-1 py-0.2 font-mono text-[9px] font-bold text-rose-300">
              {badge}
            </span>
          )}
        </NavLink>
      ))}
    </>
  )
}

function SidebarSection({
  title,
  compact,
  open,
  setOpen,
  children,
}: {
  title: string
  compact: boolean
  open: boolean
  setOpen: (v: boolean) => void
  children: React.ReactNode
}) {
  return (
    <div className="mb-4">
      {!compact && (
        <button
          onClick={() => setOpen(!open)}
          className="mb-1 flex h-6 w-full items-center justify-between px-2 text-[10px] font-bold uppercase tracking-[.1em] text-[#9a8673]"
        >
          <span>{title}</span>
          <ChevronDown
            className={cn('size-3 transition-transform duration-200', !open && '-rotate-90')}
          />
        </button>
      )}
      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-200',
          compact || open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-40',
        )}
      >
        <div className="min-h-0 space-y-0.5 overflow-hidden">{children}</div>
      </div>
    </div>
  )
}
