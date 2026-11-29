import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'
import {
  listActivities,
  listAgendaEvents,
  listContacts,
  listDeals,
  listEmpresas,
  listOrders,
  listReferrals,
  listStages,
  listUsers,
} from '@/services/crm'
import type {
  Activity,
  AgendaEvent,
  Contact,
  CrmData,
  Deal,
  Empresa,
  Order,
  Referral,
  Stage,
  UserRecord,
} from '@/types/crm'

const CrmContext = createContext<CrmData | null>(null)

/**
 * Carrega uma coleção de forma isolada: se uma listagem falhar (rede,
 * regra de acesso, token ainda não válido), só ela fica vazia — as demais
 * carregam normalmente e o loading é encerrado de todo modo.
 */
async function loadOne<T>(loader: () => Promise<T[]>, fallback: T[]): Promise<T[]> {
  try {
    const items = await loader()
    return Array.isArray(items) ? items : fallback
  } catch {
    return fallback
  }
}

export function CrmProvider({ children }: PropsWithChildren) {
  const [stages, setStages] = useState<Stage[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [empresas, setEmpresas] = useState<Empresa[]>([])
  const [deals, setDeals] = useState<Deal[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [referrals, setReferrals] = useState<Referral[]>([])
  const [agendaEvents, setAgendaEvents] = useState<AgendaEvent[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [users, setUsers] = useState<UserRecord[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const [
      nextStages,
      nextContacts,
      nextEmpresas,
      nextDeals,
      nextOrders,
      nextReferrals,
      nextAgendaEvents,
      nextActivities,
      nextUsers,
    ] = await Promise.all([
      loadOne(listStages, []),
      loadOne(listContacts, []),
      loadOne(listEmpresas, []),
      loadOne(listDeals, []),
      loadOne(listOrders, []),
      loadOne(listReferrals, []),
      loadOne(listAgendaEvents, []),
      loadOne(listActivities, []),
      loadOne(listUsers, []),
    ])
    setStages(nextStages)
    setContacts(nextContacts)
    setEmpresas(nextEmpresas)
    setDeals(nextDeals)
    setOrders(nextOrders)
    setReferrals(nextReferrals)
    setAgendaEvents(nextAgendaEvents)
    setActivities(nextActivities)
    setUsers(nextUsers)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh().catch(() => setLoading(false))
  }, [refresh])

  // Re-fetch completo quando a sessão autentica (login direto por URL ou pós-login):
  // garante que as coleções carreguem na primeira renderização do app.
  useEffect(() => {
    const unsubscribe = pb.authStore.onChange((token, record) => {
      if (token && record) {
        refresh().catch(() => {})
      }
    })
    return unsubscribe
  }, [refresh])

  useRealtime<Deal>('deals', () => {
    listDeals()
      .then(setDeals)
      .catch(() => {})
  })
  useRealtime<Activity>('activities', () => {
    listActivities()
      .then(setActivities)
      .catch(() => {})
  })
  useRealtime<Contact>('contacts', () => {
    listContacts()
      .then(setContacts)
      .catch(() => {})
  })
  useRealtime<Empresa>('empresas', () => {
    listEmpresas()
      .then(setEmpresas)
      .catch(() => {})
  })
  useRealtime<Order>('orders', () => {
    listOrders()
      .then(setOrders)
      .catch(() => {})
  })
  useRealtime<Referral>('referrals', () => {
    listReferrals()
      .then(setReferrals)
      .catch(() => {})
  })
  useRealtime<AgendaEvent>('agenda_events', () => {
    listAgendaEvents()
      .then(setAgendaEvents)
      .catch(() => {})
  })

  const value = useMemo(
    () => ({
      stages,
      contacts,
      empresas,
      deals,
      orders,
      referrals,
      agendaEvents,
      activities,
      users,
      loading,
      refresh,
    }),
    [
      stages,
      contacts,
      empresas,
      deals,
      orders,
      referrals,
      agendaEvents,
      activities,
      users,
      loading,
      refresh,
    ],
  )
  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>
}

export function useCrm() {
  const value = useContext(CrmContext)
  if (!value) throw new Error('useCrm deve ser usado dentro de CrmProvider')
  return value
}
