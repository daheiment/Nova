import { useEffect, useRef } from 'react'

interface FovVisualizerProps {
  fov: number   // pixel radius (10–500)
  armed: boolean
}

/** Canvas-based FOV circle visualizer drawn relative to a 640×400 virtual screen. */
export default function FovVisualizer({ fov, armed }: FovVisualizerProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2

    ctx.clearRect(0, 0, W, H)

    // Background crosshair grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 6])
    ctx.beginPath()
    ctx.moveTo(cx, 0)
    ctx.lineTo(cx, H)
    ctx.moveTo(0, cy)
    ctx.lineTo(W, cy)
    ctx.stroke()
    ctx.setLineDash([])

    // Scale: fit the FOV radius into the canvas with some margin
    const maxRadius = Math.min(W, H) / 2 - 12
    const scale = maxRadius / 500 // 500 = max FOV px
    const displayRadius = fov * scale

    // Outer dim ring
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, cy, maxRadius, 0, Math.PI * 2)
    ctx.stroke()

    // FOV fill
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, displayRadius)
    const color = armed ? '#00e5a0' : '#7c6cff'
    gradient.addColorStop(0, `${color}18`)
    gradient.addColorStop(1, `${color}04`)
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(cx, cy, displayRadius, 0, Math.PI * 2)
    ctx.fill()

    // FOV ring
    ctx.strokeStyle = armed ? '#00e5a066' : '#7c6cff66'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, cy, displayRadius, 0, Math.PI * 2)
    ctx.stroke()

    // Center dot
    ctx.fillStyle = armed ? '#00e5a0' : '#7c6cff'
    ctx.beginPath()
    ctx.arc(cx, cy, 3, 0, Math.PI * 2)
    ctx.fill()

    // Radius label
    ctx.fillStyle = armed ? '#00e5a0aa' : '#9b8effaa'
    ctx.font = '10px JetBrains Mono, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${fov}px`, cx + displayRadius / 2 + 8, cy - 6)
  }, [fov, armed])

  return (
    <div className="flex items-center justify-center w-full">
      <canvas
        ref={canvasRef}
        width={260}
        height={180}
        className="rounded-lg"
        style={{ background: 'rgba(255,255,255,0.02)' }}
      />
    </div>
  )
}
