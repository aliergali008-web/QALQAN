import { useCallback, useEffect, useRef, useState } from 'react'
import { apiGet } from './api'
import type { EventsResponse, QalqanEvent, StatsResponse } from './types'

const POLL_INTERVAL_MS = 1500
const MAX_EVENTS = 50

interface EventsState {
  events: QalqanEvent[]
  stats: StatsResponse | null
  unseenCount: number
}

/**
 * Module-level singleton state + pub/sub. TabBar's badge and FamilyPage both
 * call useEvents(), but only ONE setInterval poller runs app-wide: the first
 * mounted consumer starts it, the last unmounted consumer stops it.
 */
let state: EventsState = { events: [], stats: null, unseenCount: 0 }
let cursor = 0
let intervalId: ReturnType<typeof setInterval> | null = null
let polling = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

async function pollOnce() {
  // Guard against overlapping ticks: if a slow request (or the chained stats
  // fetch) is still in flight when the next interval fires, skip this tick
  // rather than re-querying the same after_id and merging duplicate events.
  if (polling) return
  polling = true
  try {
    const res = await apiGet<EventsResponse>(`/api/events?after_id=${cursor}`)
    if (res.events.length === 0) return
    cursor = res.latest_id
    const merged = [...res.events, ...state.events]
    const deduped = Array.from(new Map(merged.map((ev) => [ev.id, ev])).values())
    state = {
      ...state,
      events: deduped.slice(0, MAX_EVENTS),
      unseenCount: state.unseenCount + res.events.length,
    }
    emit()

    // Only refresh stats when new events actually landed, not on every poll tick.
    try {
      const stats = await apiGet<StatsResponse>('/api/stats')
      state = { ...state, stats }
      emit()
    } catch {
      // swallow — self-healing poll, will retry next tick
    }
  } catch {
    // swallow — self-healing poll, will retry next tick
  } finally {
    polling = false
  }
}

function startPolling() {
  if (intervalId !== null) return
  void pollOnce()
  intervalId = setInterval(() => {
    void pollOnce()
  }, POLL_INTERVAL_MS)
}

function stopPolling() {
  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
  }
}

function markSeenGlobal() {
  if (state.unseenCount === 0) return
  state = { ...state, unseenCount: 0 }
  emit()
}

export interface UseEventsResult {
  events: QalqanEvent[]
  stats: StatsResponse | null
  unseenCount: number
  markSeen: () => void
}

export function useEvents(): UseEventsResult {
  const [, setTick] = useState(0)
  const stateRef = useRef(state)

  useEffect(() => {
    const listener = () => {
      stateRef.current = state
      setTick((n) => n + 1)
    }
    listeners.add(listener)
    startPolling()
    // Pick up any state that changed between render and effect commit.
    listener()

    return () => {
      listeners.delete(listener)
      if (listeners.size === 0) stopPolling()
    }
  }, [])

  const markSeen = useCallback(() => {
    markSeenGlobal()
  }, [])

  return {
    events: stateRef.current.events,
    stats: stateRef.current.stats,
    unseenCount: stateRef.current.unseenCount,
    markSeen,
  }
}
