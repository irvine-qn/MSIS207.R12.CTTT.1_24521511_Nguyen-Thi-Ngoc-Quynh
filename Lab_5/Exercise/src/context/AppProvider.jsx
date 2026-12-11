import { createContext, useContext, useEffect, useReducer } from 'react'

export const AppStateContext = createContext(null)
export const AppDispatchContext = createContext(null)

const initialState = {
  theme: 'light', activeTab: 'evidence', activeRoom: 'general', evidenceList: [],
  filterTag: 'all', currentPage: 1, pageSize: 3,
}

export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME': return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' }
    case 'SET_TAB': return { ...state, activeTab: action.payload }
    case 'SET_ROOM': return { ...state, activeRoom: action.payload }
    case 'SET_FILTER': return { ...state, filterTag: action.payload, currentPage: 1 }
    case 'SET_PAGE': return { ...state, currentPage: Math.max(1, action.payload) }
    case 'APPEND_MESSAGE': return { ...state, evidenceList: [...state.evidenceList, action.payload] }
    case 'UPDATE_ENDORSEMENT': return { ...state, evidenceList: state.evidenceList.map((item) => item._id === action.payload._id ? { ...item, endorsements: action.payload.endorsements } : item) }
    default: return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)
  useEffect(() => { document.documentElement.dataset.theme = state.theme }, [state.theme])
  return <AppStateContext.Provider value={state}><AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider></AppStateContext.Provider>
}

export function useAppState() {
  const context = useContext(AppStateContext)
  if (context === null) throw new Error('useAppState must be used within AppProvider')
  return context
}

export function useAppDispatch() {
  const context = useContext(AppDispatchContext)
  if (context === null) throw new Error('useAppDispatch must be used within AppProvider')
  return context
}
