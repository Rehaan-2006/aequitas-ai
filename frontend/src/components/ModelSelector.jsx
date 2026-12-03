import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'

const STORAGE_KEY = 'aequitas.model'

const FALLBACK_MODELS = [
  {
    id: '',
    label: 'Server default',
    provider: 'openrouter',
    tier: 'paid',
    note: 'Uses server-configured OpenRouter models',
    available: true,
  },
]

export default function ModelSelector({ accessToken, value, onChange, onModelsLoaded }) {
  const [models, setModels] = useState(FALLBACK_MODELS)
  const onChangeRef = useRef(onChange)
  const onModelsLoadedRef = useRef(onModelsLoaded)

  useEffect(() => {
    onChangeRef.current = onChange
    onModelsLoadedRef.current = onModelsLoaded
  })

  useEffect(() => {
    if (!accessToken) return
    let cancelled = false

    api
      .listModels(accessToken)
      .then((data) => {
        if (cancelled) return
        const normalized = data.map((m) => ({ ...m, id: m.id ?? '' }))
        setModels(normalized)
        onModelsLoadedRef.current?.(normalized)

        const saved = localStorage.getItem(STORAGE_KEY)
        const savedMatch =
          saved !== null ? normalized.find((m) => m.id === saved && m.available) : null

        if (savedMatch) {
          onChangeRef.current(savedMatch.id)
          return
        }

        const firstGemini = normalized.find((m) => m.provider === 'gemini' && m.available)
        const fallback = normalized.find((m) => m.id === '') || normalized[0]
        const nextId = firstGemini ? firstGemini.id : (fallback?.id ?? '')
        localStorage.setItem(STORAGE_KEY, nextId)
        onChangeRef.current(nextId)
      })
      .catch(() => {
        if (cancelled) return
        setModels(FALLBACK_MODELS)
        onModelsLoadedRef.current?.(FALLBACK_MODELS)
        onChangeRef.current('')
      })

    return () => {
      cancelled = true
    }
  }, [accessToken])

  function handleChange(e) {
    const next = e.target.value
    localStorage.setItem(STORAGE_KEY, next)
    onChange(next)
  }

  return (
    <select
      aria-label="Model"
      value={value ?? ''}
      onChange={handleChange}
      style={{ padding: '4px 8px', maxWidth: 260 }}
    >
      {models.map((m) => (
        <option key={m.id || '__server_default__'} value={m.id} disabled={!m.available} title={m.note}>
          {!m.available && m.note ? `${m.label} — ${m.note}` : m.label}
        </option>
      ))}
    </select>
  )
}
