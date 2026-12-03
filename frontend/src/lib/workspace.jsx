import { createContext, useContext, useState } from 'react'

const WorkspaceContext = createContext(null)

export function WorkspaceProvider({ children }) {
  const [selectedModel, setSelectedModel] = useState(
    () => localStorage.getItem('aequitas.model') ?? '',
  )
  const [models, setModels] = useState([])
  const [activeThreadId, setActiveThreadId] = useState(null)

  function getModelLabel(modelId) {
    if (!modelId) return null
    return models.find((m) => m.id === modelId)?.label || modelId
  }

  return (
    <WorkspaceContext.Provider
      value={{
        selectedModel,
        setSelectedModel,
        models,
        setModels,
        getModelLabel,
        activeThreadId,
        setActiveThreadId,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) {
    throw new Error('useWorkspace must be used inside a WorkspaceProvider')
  }
  return ctx
}
