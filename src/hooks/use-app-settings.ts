'use client'

import { useCallback, useSyncExternalStore } from 'react'

export type GridStyle = 'dots' | 'lines' | 'crosses' | 'none'
export type CanvasTheme = 'obsidian' | 'blueprint' | 'midnight'
export type ConnectorStyle = 'smooth' | 'step' | 'straight' | 'bezier'
export type ArrowheadStyle = 'arrow' | 'open' | 'both' | 'none'
export type AiModelPreference = 'cf-smart' | 'cf-fast' | 'cf-spec'
export type AiDetailLevel = 'concise' | 'balanced' | 'comprehensive'
export type ExportScale = 1 | 2 | 3
export type ExportBackground = 'dark' | 'transparent'

export interface AppSettings {
  // Collaboration & Cursors
  showCursorAvatars: boolean
  showCursorLabels: boolean
  showPresenceAvatars: boolean

  // Canvas & Editing
  showMinimap: boolean
  snapToGrid: boolean
  gridStyle: GridStyle
  canvasTheme: CanvasTheme
  defaultConnectorStyle: ConnectorStyle
  defaultArrowhead: ArrowheadStyle
  defaultShapeColor: string
  autoPanOnSelect: boolean

  // AI Architect Preferences
  aiModel: AiModelPreference
  aiDetailLevel: AiDetailLevel
  aiAutoFormat: boolean
  aiStreamResponse: boolean

  // Export & Assets
  exportScale: ExportScale
  exportBackground: ExportBackground
  exportIncludeWatermark: boolean
  highDpiExport: boolean // Backward compatibility

  // Interface & Audio
  soundEffects: boolean
  showTooltips: boolean
  compactToolbar: boolean
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  // Collaboration & Cursors
  showCursorAvatars: true,
  showCursorLabels: true,
  showPresenceAvatars: true,

  // Canvas & Editing
  showMinimap: true,
  snapToGrid: false,
  gridStyle: 'dots',
  canvasTheme: 'obsidian',
  defaultConnectorStyle: 'smooth',
  defaultArrowhead: 'arrow',
  defaultShapeColor: '#5ba8dc',
  autoPanOnSelect: false,

  // AI Architect Preferences
  aiModel: 'cf-smart',
  aiDetailLevel: 'balanced',
  aiAutoFormat: true,
  aiStreamResponse: true,

  // Export & Assets
  exportScale: 2,
  exportBackground: 'dark',
  exportIncludeWatermark: false,
  highDpiExport: true,

  // Interface & Audio
  soundEffects: false,
  showTooltips: true,
  compactToolbar: false,
}

const SETTINGS_STORAGE_KEY = 'bight_app_settings'
const SETTINGS_CHANGE_EVENT = 'bight_settings_change'

const GRID_STYLES: readonly GridStyle[] = ['dots', 'lines', 'crosses', 'none']
const CANVAS_THEMES: readonly CanvasTheme[] = ['obsidian', 'blueprint', 'midnight']
const CONNECTOR_STYLES: readonly ConnectorStyle[] = ['smooth', 'step', 'straight', 'bezier']
const ARROWHEAD_STYLES: readonly ArrowheadStyle[] = ['arrow', 'open', 'both', 'none']
const AI_MODELS: readonly AiModelPreference[] = ['cf-smart', 'cf-fast', 'cf-spec']
const LEGACY_AI_MODEL_MAP: Record<string, AiModelPreference> = {
  'nim-smart': 'cf-smart',
  'nim-fast': 'cf-fast',
  'nim-spec': 'cf-spec',
}
const AI_DETAIL_LEVELS: readonly AiDetailLevel[] = ['concise', 'balanced', 'comprehensive']
const EXPORT_SCALES: readonly ExportScale[] = [1, 2, 3]
const EXPORT_BACKGROUNDS: readonly ExportBackground[] = ['dark', 'transparent']

// Union-valued settings must match their current allowed values; persisted
// values from older versions that no longer belong to the union are dropped.
const STRING_UNION_VALUES: Partial<Record<keyof AppSettings, readonly string[]>> = {
  gridStyle: GRID_STYLES,
  canvasTheme: CANVAS_THEMES,
  defaultConnectorStyle: CONNECTOR_STYLES,
  defaultArrowhead: ARROWHEAD_STYLES,
  aiModel: AI_MODELS,
  aiDetailLevel: AI_DETAIL_LEVELS,
  exportBackground: EXPORT_BACKGROUNDS,
}

const NUMBER_UNION_VALUES: Partial<Record<keyof AppSettings, readonly number[]>> = {
  exportScale: EXPORT_SCALES,
}

function isValidSettingValue(key: keyof AppSettings, value: unknown): boolean {
  const allowedStrings = STRING_UNION_VALUES[key]
  if (allowedStrings) {
    return typeof value === 'string' && allowedStrings.includes(value)
  }
  const allowedNumbers = NUMBER_UNION_VALUES[key]
  if (allowedNumbers) {
    return typeof value === 'number' && allowedNumbers.includes(value)
  }
  return typeof value === typeof DEFAULT_APP_SETTINGS[key]
}

// Whitelist-merge: only known keys with valid values survive the merge, so
// settings persisted by older versions cannot poison the current schema.
function sanitizeStoredSettings(parsed: unknown): AppSettings {
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return DEFAULT_APP_SETTINGS
  }
  const source = parsed as Record<string, unknown>
  const next = { ...DEFAULT_APP_SETTINGS }
  const keys = Object.keys(DEFAULT_APP_SETTINGS) as Array<keyof AppSettings>
  for (const key of keys) {
    let value = source[key]
    if (key === 'aiModel' && typeof value === 'string' && value in LEGACY_AI_MODEL_MAP) {
      value = LEGACY_AI_MODEL_MAP[value]
    }
    if (value === undefined || !isValidSettingValue(key, value)) continue
    ;(next as Record<string, unknown>)[key] = value
  }
  return next
}

let cachedRawSettings: string | null | undefined = undefined
let cachedSettingsSnapshot: AppSettings = DEFAULT_APP_SETTINGS

export function getStoredSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_APP_SETTINGS
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (raw === cachedRawSettings) return cachedSettingsSnapshot
    cachedRawSettings = raw
    cachedSettingsSnapshot = raw ? sanitizeStoredSettings(JSON.parse(raw)) : DEFAULT_APP_SETTINGS
    return cachedSettingsSnapshot
  } catch {
    cachedRawSettings = undefined
    cachedSettingsSnapshot = DEFAULT_APP_SETTINGS
    return DEFAULT_APP_SETTINGS
  }
}

function getServerSettingsSnapshot(): AppSettings {
  return DEFAULT_APP_SETTINGS
}

function subscribeToSettings(onStoreChange: () => void): () => void {
  const handleChange = (event: Event) => {
    if (event.type === 'storage') {
      const storageEvent = event as StorageEvent
      if (storageEvent.key && storageEvent.key !== SETTINGS_STORAGE_KEY) return
    }
    // Invalidate cache on any external/internal write before notifying React.
    cachedRawSettings = undefined
    onStoreChange()
  }

  window.addEventListener('storage', handleChange)
  window.addEventListener(SETTINGS_CHANGE_EVENT, handleChange)
  return () => {
    window.removeEventListener('storage', handleChange)
    window.removeEventListener(SETTINGS_CHANGE_EVENT, handleChange)
  }
}

function writeStoredSettings(next: AppSettings): void {
  try {
    const serialized = JSON.stringify(next)
    localStorage.setItem(SETTINGS_STORAGE_KEY, serialized)
    cachedRawSettings = serialized
    cachedSettingsSnapshot = next
    window.dispatchEvent(new CustomEvent(SETTINGS_CHANGE_EVENT, { detail: next }))
  } catch (err) {
    console.error('Failed to save settings:', err)
  }
}

export function useAppSettings() {
  const settings = useSyncExternalStore(
    subscribeToSettings,
    getStoredSettings,
    getServerSettingsSnapshot
  )

  const updateSetting = useCallback(
    <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
      const prev = getStoredSettings()
      const next = { ...prev, [key]: value }
      if (key === 'exportScale') {
        next.highDpiExport = (value as number) >= 2
      }
      writeStoredSettings(next)
    },
    []
  )

  const batchUpdateSettings = useCallback((updates: Partial<AppSettings>) => {
    const prev = getStoredSettings()
    const next = { ...prev, ...updates }
    if (updates.exportScale !== undefined) {
      next.highDpiExport = updates.exportScale >= 2
    }
    writeStoredSettings(next)
  }, [])

  const resetSettings = useCallback(() => {
    writeStoredSettings(DEFAULT_APP_SETTINGS)
  }, [])

  const clearLocalCache = useCallback(() => {
    try {
      // Clear canvas autosave and temporary drafts in localStorage
      const keysToRemove: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && (key.startsWith('bight_') || key.startsWith('bight-autosave-'))) {
          if (key !== SETTINGS_STORAGE_KEY) {
            keysToRemove.push(key)
          }
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k))
    } catch (err) {
      console.error('Failed to clear local cache:', err)
    }
  }, [])

  return {
    settings,
    updateSetting,
    batchUpdateSettings,
    resetSettings,
    clearLocalCache,
  }
}
