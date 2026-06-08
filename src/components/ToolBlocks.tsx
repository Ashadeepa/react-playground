import React, { memo } from 'react'
import type { ToolBlock } from '../hooks'

const MapBlock = memo(function MapBlock({ data }: { data: Record<string, any> }) {
  const { address, lat, lng, embedUrl, mapsLink } = data

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      {embedUrl ? (
        <iframe
          src={embedUrl}
          className="h-[200px] w-full border-0"
          loading="lazy"
          title={`Map: ${address}`}
          sandbox="allow-scripts allow-same-origin"
        />
      ) : (
        <a
          href={mapsLink || `https://www.google.com/maps/search/${encodeURIComponent(address || '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center h-[160px] w-full bg-muted/30 hover:bg-muted/50 transition-colors"
        >
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <svg className="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="text-sm font-medium">View on Google Maps</span>
          </div>
        </a>
      )}
      <div className="flex items-center gap-2 border-t border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
        <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        <span className="truncate">{address || `${lat}, ${lng}`}</span>
        {mapsLink && (
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto shrink-0 text-primary hover:underline"
          >
            Open in Maps →
          </a>
        )}
      </div>
    </div>
  )
})

function WeatherBlock({ data }: { data: Record<string, any> }) {
  const { city, temperature, unit, humidity, wind_speed, condition, error } = data

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        Weather unavailable for &ldquo;{city}&rdquo;: {error}
      </div>
    )
  }

  const weatherIcon = getWeatherIcon(data.weather_code)
  const gradient = getWeatherGradient(data.weather_code)

  return (
    <div className={`overflow-hidden rounded-2xl ${gradient} text-white shadow-lg`}>
      {/* Main content */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm font-medium text-white/80">{city}</div>
            <div className="text-5xl font-light tracking-tight mt-1">
              {Math.round(temperature)}°
            </div>
            <div className="text-sm text-white/70 mt-1">{condition}</div>
          </div>
          <span className="text-5xl mt-1">{weatherIcon}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between border-t border-white/20 bg-black/10 px-5 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-1.5 text-xs text-white/80">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93z"/>
          </svg>
          <span>{humidity}% humidity</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/80">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17.7 7.7a7.5 7.5 0 1 0-10.6 10.6L12 22l4.9-3.7a7.5 7.5 0 0 0 .8-10.6z" />
          </svg>
          <span>{wind_speed} km/h wind</span>
        </div>
        <div className="text-[10px] text-white/50">Open-Meteo</div>
      </div>
    </div>
  )
}

function getWeatherGradient(code: number): string {
  if (code === 0) return 'bg-gradient-to-br from-sky-400 to-blue-500'
  if (code <= 2) return 'bg-gradient-to-br from-sky-400 to-indigo-400'
  if (code === 3) return 'bg-gradient-to-br from-slate-400 to-slate-600'
  if (code <= 48) return 'bg-gradient-to-br from-slate-400 to-gray-500'
  if (code <= 55) return 'bg-gradient-to-br from-blue-400 to-slate-500'
  if (code <= 65) return 'bg-gradient-to-br from-blue-500 to-slate-600'
  if (code <= 77) return 'bg-gradient-to-br from-blue-200 to-slate-400'
  if (code <= 82) return 'bg-gradient-to-br from-blue-600 to-slate-700'
  if (code <= 86) return 'bg-gradient-to-br from-indigo-300 to-slate-500'
  return 'bg-gradient-to-br from-purple-500 to-slate-700'
}

function getWeatherIcon(code: number): string {
  if (code === 0) return '☀️'
  if (code <= 2) return '⛅'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 55) return '🌦️'
  if (code <= 65) return '🌧️'
  if (code <= 77) return '❄️'
  if (code <= 82) return '🌧️'
  if (code <= 86) return '🌨️'
  return '⛈️'
}

function LoadingBlock({ type }: { type: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      <span>Using tool: {type}...</span>
    </div>
  )
}

function FallbackBlock({ block }: { block: ToolBlock }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
      <div className="font-medium mb-1">Tool: {block.type}</div>
      <pre className="whitespace-pre-wrap break-all">{JSON.stringify(block.data, null, 2)}</pre>
    </div>
  )
}

export const ToolBlockRenderer = memo(function ToolBlockRenderer({ blocks }: { blocks: ToolBlock[] }) {
  if (!blocks || blocks.length === 0) return null

  return (
    <div className="flex flex-col gap-2 mt-2">
      {blocks.map((block, i) => {
        if (block.status === 'loading') {
          return <LoadingBlock key={i} type={block.type} />
        }

        switch (block.type) {
          case 'get_map':
            return <MapBlock key={i} data={block.data} />
          case 'get_weather':
            return <WeatherBlock key={i} data={block.data} />
          default:
            return <FallbackBlock key={i} block={block} />
        }
      })}
    </div>
  )
})
