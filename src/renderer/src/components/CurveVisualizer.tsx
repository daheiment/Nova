import { useEffect, useRef } from 'react'

interface CurveVisualizerProps {
  acceleration: number   // -50 to 50
  humanization: number   // 0 to 100
}

/**
 * Renders a Bézier-based acceleration curve graph.
 * The curve shows output speed vs input speed with the current bias applied.
 */
export default function CurveVisualizer({ acceleration, humanization }: CurveVisualizerProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const PAD = 28

    ctx.clearRect(0, 0, W, H)

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 1
    ctx.setLineDash([3, 5])
    // Diagonal (linear reference)
    ctx.beginPath()
    ctx.moveTo(PAD, H - PAD)
    ctx.lineTo(W - PAD, PAD)
    ctx.stroke()
    ctx.setLineDash([])

    // X axis
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    ctx.beginPath()
    ctx.moveTo(PAD, H - PAD)
    ctx.lineTo(W - PAD, H - PAD)
    ctx.stroke()
    // Y axis
    ctx.beginPath()
    ctx.moveTo(PAD, H - PAD)
    ctx.lineTo(PAD, PAD)
    ctx.stroke()

    // Labels
    ctx.fillStyle = 'rgba(144,144,184,0.6)'
    ctx.font = '9px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('Input speed', W / 2, H - 6)
    ctx.save()
    ctx.translate(10, H / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText('Output speed', 0, 0)
    ctx.restore()

    // Build curve points
    const points: [number, number][] = []
    const steps = 80
    const accelNorm = acceleration / 50 // -1 to 1

    for (let i = 0; i <= steps; i++) {
      const t = i / steps  // 0→1 input
      // Apply acceleration exponent — positive = convex (faster acceleration at high speed)
      const exponent = accelNorm > 0
        ? 1 + accelNorm * 1.5
        : 1 / (1 - accelNorm * 1.5)
      const y = Math.pow(t, exponent)

      const px = PAD + t * (W - 2 * PAD)
      const py = (H - PAD) - y * (H - 2 * PAD)
      points.push([px, py])
    }

    // Draw curve
    const gradient = ctx.createLinearGradient(PAD, H - PAD, W - PAD, PAD)
    gradient.addColorStop(0, '#7c6cff44')
    gradient.addColorStop(1, '#9b8eff')
    ctx.strokeStyle = gradient
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.beginPath()
    points.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    // Humanization jitter band
    if (humanization > 0) {
      const jitterAmt = (humanization / 100) * 6
      ctx.strokeStyle = 'rgba(124,108,255,0.15)'
      ctx.lineWidth = jitterAmt * 2
      ctx.beginPath()
      points.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()
    }

    // End dot
    const [lastX, lastY] = points[points.length - 1]
    ctx.fillStyle = '#9b8eff'
    ctx.beginPath()
    ctx.arc(lastX, lastY, 3, 0, Math.PI * 2)
    ctx.fill()

  }, [acceleration, humanization])

  return (
    <div className="flex items-center justify-center w-full">
      <canvas
        ref={canvasRef}
        width={520}
        height={180}
        className="w-full rounded-lg"
        style={{ background: 'rgba(255,255,255,0.02)' }}
      />
    </div>
  )
}
