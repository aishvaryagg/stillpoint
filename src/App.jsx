import { useState, useEffect, useRef } from 'react'

const SCREENS = { ONBOARDING: 'onboarding', INPUT: 'input' }

const VIDEO_MAP = {
  anchor: '/anchor.mp4',
  mirror: '/mirror.mp4',
  compass: '/compass.mp4',
  river: '/river.mp4'
}

function LighthousePanel() {
  return (
    <div style={{
      position: 'relative',
      width: 'clamp(200px, 30vw, 340px)',
      aspectRatio: '3 / 4',
      flexShrink: 0,
      overflow: 'hidden',
      borderRadius: '3px',
      border: '1px solid rgba(80,120,180,0.25)',
      boxShadow: '0 0 40px rgba(20,60,120,0.25)',
    }}>
      <img
        src="/download.jpg"
        alt="lighthouse"
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      <div style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, rgba(3,8,20,0.2), rgba(3,8,20,0.5))',
      }}>
        <span style={{
          fontFamily: '"EB Garamond", Georgia, serif',
          fontSize: 'clamp(1.1rem, 3vw, 2.2rem)',
          letterSpacing: '0.2em',
          color: 'rgba(225,235,252,0.88)',
          textAlign: 'center',
          padding: '0 10%',
          textTransform: 'uppercase',
          textShadow: '0 2px 18px rgba(0,0,0,0.55)',
          lineHeight: 1.3,
        }}>
          Stillpoint
        </span>
      </div>
    </div>
  )
}

function PrescriptionScreen({ prescription, route, videoUrl, onBackToReality }) {
  const [showDialog, setShowDialog] = useState(false)
  const [showText, setShowText] = useState(false)
  const [showRealityBtn, setShowRealityBtn] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setShowDialog(true), 5000)
    const t2 = setTimeout(() => setShowRealityBtn(true), 10000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 5,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'clamp(6px, 1.2vw, 16px)', boxSizing: 'border-box',
    }}>
      <video
        src={videoUrl || VIDEO_MAP[route]}
        autoPlay
        loop
        muted
        playsInline
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          width: 'auto',
          height: 'auto',
          borderRadius: '4px',
          boxShadow: '0 0 60px rgba(40,90,170,0.3)',
          border: '1px solid rgba(80,120,180,0.25)',
        }}
      />

      {showDialog && !showText && (
        <button
          onClick={() => setShowText(true)}
          style={{
            position: 'absolute',
            right: 'clamp(16px, 4vw, 48px)',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(5, 15, 30, 0.85)',
            border: '1px solid rgba(100,160,255,0.4)',
            color: '#bcd4f0',
            padding: '14px 18px',
            maxWidth: '220px',
            fontFamily: '"EB Garamond", Georgia, serif',
            fontStyle: 'italic',
            fontSize: 'clamp(0.85rem, 1.6vw, 1rem)',
            lineHeight: 1.5,
            cursor: 'pointer',
            textAlign: 'left',
            animation: 'slideInRight 0.8s ease',
          }}
        >
          your little prescribed advice from me!
        </button>
      )}

      {showText && (
        <div style={{
          position: 'absolute',
          right: 'clamp(16px, 4vw, 48px)',
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'rgba(5, 15, 30, 0.32)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(140,180,255,0.25)',
          borderRadius: '6px',
          color: '#e4ecfb',
          padding: 'clamp(16px, 3vw, 26px)',
          maxWidth: 'min(320px, 78vw)',
          maxHeight: '65vh',
          overflowY: 'auto',
          fontFamily: '"EB Garamond", Georgia, serif',
          fontStyle: 'italic',
          fontSize: 'clamp(0.88rem, 1.6vw, 1rem)',
          lineHeight: 1.85,
          textShadow: '0 1px 8px rgba(0,0,0,0.4)',
          animation: 'slideInRight 0.6s ease',
          boxSizing: 'border-box',
        }}>
          {prescription}
        </div>
      )}

      {showRealityBtn && (
        <button
          onClick={onBackToReality}
          style={{
            position: 'absolute',
            bottom: 'clamp(20px, 5vh, 48px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(5, 15, 30, 0.85)',
            border: '1px solid rgba(100,160,255,0.4)',
            color: '#bcd4f0',
            padding: '12px 24px',
            fontFamily: '"EB Garamond", Georgia, serif',
            fontSize: 'clamp(0.8rem, 1.6vw, 0.95rem)',
            letterSpacing: '0.05em',
            cursor: 'pointer',
            animation: 'fadeInUp 0.8s ease',
            whiteSpace: 'nowrap',
          }}
        >
          Hope you had a good journey, you can go back to reality now
        </button>
      )}

      <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translate(20px, -50%); }
          to { opacity: 1; transform: translate(0, -50%); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translate(-50%, 14px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
    </div>
  )
}

export default function App() {
  const [screen, setScreen] = useState(SCREENS.ONBOARDING)
  const [input, setInput] = useState('')
  const [triage, setTriage] = useState(null)
  const [prescription, setPrescription] = useState(null)
  const [visible, setVisible] = useState({ title: false, para: false, btn: false })
  const canvasRef = useRef(null)

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(v => ({ ...v, title: true })), 300)
    const t2 = setTimeout(() => setVisible(v => ({ ...v, para: true })), 1400)
    const t3 = setTimeout(() => setVisible(v => ({ ...v, btn: true })), 2800)
    return () => [t1, t2, t3].forEach(clearTimeout)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animFrame

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.2 + 0.2,
      o: Math.random() * 0.6 + 0.1,
      speed: Math.random() * 0.3 + 0.05,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
    }))

    const sparks = Array.from({ length: 18 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.5 + 1,
      o: Math.random() * 0.9 + 0.1,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.04 + 0.02,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const grad = ctx.createRadialGradient(
        canvas.width * 0.35, canvas.height * 0.45, 0,
        canvas.width * 0.35, canvas.height * 0.45, canvas.width * 0.9
      )
      grad.addColorStop(0, '#0b1f3a')
      grad.addColorStop(0.4, '#070f1e')
      grad.addColorStop(0.7, '#04080f')
      grad.addColorStop(1, '#010205')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const glow1 = ctx.createRadialGradient(
        canvas.width * 0.75, canvas.height * 0.15, 0,
        canvas.width * 0.75, canvas.height * 0.15, canvas.width * 0.4
      )
      glow1.addColorStop(0, 'rgba(30, 80, 180, 0.22)')
      glow1.addColorStop(0.5, 'rgba(10, 30, 80, 0.08)')
      glow1.addColorStop(1, 'transparent')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const glow2 = ctx.createRadialGradient(
        canvas.width * 0.2, canvas.height * 0.8, 0,
        canvas.width * 0.2, canvas.height * 0.8, canvas.width * 0.35
      )
      glow2.addColorStop(0, 'rgba(0, 140, 160, 0.12)')
      glow2.addColorStop(1, 'transparent')
      ctx.fillStyle = glow2
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      for (let i = 0; i < 800; i++) {
        const gx = Math.random() * canvas.width
        const gy = Math.random() * canvas.height
        ctx.fillStyle = `rgba(100,140,220,${Math.random() * 0.025})`
        ctx.fillRect(gx, gy, 1, 1)
      }

      particles.forEach(p => {
        p.twinkle += p.twinkleSpeed
        p.y -= p.speed
        if (p.y < -2) { p.y = canvas.height + 2; p.x = Math.random() * canvas.width }
        const opacity = p.o * (0.6 + 0.4 * Math.sin(p.twinkle))
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(180, 210, 255, ${opacity})`
        ctx.fill()
      })

      sparks.forEach(s => {
        s.twinkle += s.twinkleSpeed
        const opacity = s.o * (0.5 + 0.5 * Math.sin(s.twinkle))
        const size = s.r * (0.8 + 0.2 * Math.sin(s.twinkle))

        const sg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, size * 6)
        sg.addColorStop(0, `rgba(140, 200, 255, ${opacity * 0.8})`)
        sg.addColorStop(1, 'transparent')
        ctx.fillStyle = sg
        ctx.beginPath()
        ctx.arc(s.x, s.y, size * 6, 0, Math.PI * 2)
        ctx.fill()

        ctx.beginPath()
        ctx.arc(s.x, s.y, size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(220, 240, 255, ${opacity})`
        ctx.fill()

        ctx.strokeStyle = `rgba(180, 220, 255, ${opacity * 0.4})`
        ctx.lineWidth = 0.5
        ctx.beginPath()
        ctx.moveTo(s.x - size * 5, s.y)
        ctx.lineTo(s.x + size * 5, s.y)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(s.x, s.y - size * 5)
        ctx.lineTo(s.x, s.y + size * 5)
        ctx.stroke()
      })

      animFrame = requestAnimationFrame(draw)
    }

    draw()
    return () => {
      cancelAnimationFrame(animFrame)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const fade = (show) => ({
    opacity: show ? 1 : 0,
    transform: show ? 'translateY(0)' : 'translateY(14px)',
    transition: 'opacity 1.2s ease, transform 1.2s ease',
  })

  const pageStyle = {
    minHeight: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'clamp(24px, 6vw, 60px) clamp(20px, 5vw, 40px)',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: '"EB Garamond", Georgia, serif',
    boxSizing: 'border-box',
  }

  const btnStyle = {
    background: 'transparent',
    border: '1px solid rgba(80, 120, 180, 0.4)',
    color: '#9ab8d8',
    padding: 'clamp(10px, 2vw, 13px) clamp(20px, 4vw, 30px)',
    fontSize: 'clamp(0.82rem, 2vw, 0.92rem)',
    letterSpacing: '0.1em',
    cursor: 'pointer',
    fontFamily: '"EB Garamond", Georgia, serif',
    transition: 'border-color 0.3s, color 0.3s, background 0.3s',
  }

  const navBtnStyle = {
    background: 'transparent',
    border: '1px solid rgba(80,120,180,0.35)',
    color: '#7d9cc0',
    width: 'clamp(36px, 6vw, 44px)',
    height: 'clamp(36px, 6vw, 44px)',
    borderRadius: '50%',
    fontSize: '1.1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'border-color 0.3s, color 0.3s',
    fontFamily: '"EB Garamond", Georgia, serif',
  }

  const navHover = (e) => {
    e.target.style.borderColor = 'rgba(100,160,255,0.7)'
    e.target.style.color = '#c8dff5'
  }
  const navLeave = (e) => {
    e.target.style.borderColor = 'rgba(80,120,180,0.35)'
    e.target.style.color = '#7d9cc0'
  }

  const btnHover = (e) => {
    e.target.style.borderColor = 'rgba(100,160,255,0.7)'
    e.target.style.color = '#c8dff5'
    e.target.style.background = 'rgba(20,50,100,0.2)'
  }

  const btnLeave = (e) => {
    e.target.style.borderColor = 'rgba(80,120,180,0.4)'
    e.target.style.color = '#9ab8d8'
    e.target.style.background = 'transparent'
  }

  const handleTriage = async () => {
    if (!input.trim()) return
    setScreen('loading')
    try {
      const res = await fetch('http://localhost:3001/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput: input })
      })
      const data = await res.json()
      setTriage(data)
      setScreen('reflection')
    } catch (err) {
      console.error(err)
      setScreen(SCREENS.INPUT)
    }
  }

  const handlePrescription = async () => {
    setScreen('prescribing')
    try {
      const res = await fetch(`http://localhost:3001/${triage.route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput: input, triage })
      })
      const data = await res.json()
      setPrescription(data)
      setScreen('prescription')
    } catch (err) {
      console.error(err)
      setScreen('reflection')
    }
  }

  const handleBackToReality = () => {
    setInput('')
    setTriage(null)
    setPrescription(null)
    setScreen(SCREENS.ONBOARDING)
  }

  return (
    <div style={{ background: '#010205', minHeight: '100dvh' }}>
      <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: 0 }} />

      {screen === SCREENS.ONBOARDING && (
        <div style={pageStyle}>
          <div style={{
            position: 'relative', zIndex: 2,
            display: 'flex', flexWrap: 'wrap',
            alignItems: 'center', justifyContent: 'center',
            gap: 'clamp(28px, 5vw, 60px)',
            maxWidth: '1100px', width: '100%',
          }}>
            <div style={fade(visible.title)}>
              <LighthousePanel />
            </div>
            <div style={{ flex: '1 1 320px', maxWidth: '480px' }}>
              <p style={{
                ...fade(visible.para),
                fontSize: 'clamp(1rem, 2.5vw, 1.18rem)',
                lineHeight: 1.95,
                color: '#9ab0c8',
                marginBottom: 'clamp(28px, 5vw, 44px)',
              }}>
                Overthinking again? Stressed, stuck, or just too broke for a trip to Mars? Borrow a little perspective instead. Stillpoint connects whatever's sitting heavy on your mind to the scale of the cosmos and the depth of this planet, no spaceship required. Just curious about your own existence? That works too. No pressure.
              </p>
              <button
                onClick={() => setScreen(SCREENS.INPUT)}
                style={{ ...fade(visible.btn), ...btnStyle }}
                onMouseEnter={btnHover}
                onMouseLeave={btnLeave}
              >
                yeah, that's me
              </button>
            </div>
          </div>

          <div style={{
            position: 'absolute', bottom: 'clamp(20px,4vh,40px)', right: 'clamp(20px,4vw,48px)',
            zIndex: 2, display: 'flex', gap: '12px',
          }}>
            <button disabled style={{ ...navBtnStyle, opacity: 0.3, cursor: 'default' }}>←</button>
            <button
              onClick={() => setScreen(SCREENS.INPUT)}
              style={navBtnStyle}
              onMouseEnter={navHover}
              onMouseLeave={navLeave}
            >→</button>
          </div>
        </div>
      )}

      {screen === SCREENS.INPUT && (
        <div style={pageStyle}>
          <div style={{
            position: 'relative', zIndex: 2,
            display: 'flex', flexWrap: 'wrap',
            alignItems: 'center', justifyContent: 'center',
            gap: 'clamp(28px, 5vw, 60px)',
            maxWidth: '1100px', width: '100%',
          }}>
            <LighthousePanel />
            <div style={{ flex: '1 1 320px', maxWidth: '480px' }}>
              <p style={{
                fontSize: 'clamp(0.9rem, 2.2vw, 1rem)',
                letterSpacing: '0.04em',
                color: '#4a6880',
                marginBottom: 'clamp(20px, 4vw, 28px)',
              }}>
                What won't leave you alone today?
              </p>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="type freely. no format required."
                style={{
                  width: '100%',
                  minHeight: 'clamp(120px, 25vw, 160px)',
                  backgroundColor: 'rgba(5, 15, 30, 0.7)',
                  border: '1px solid rgba(50, 90, 140, 0.3)',
                  color: '#9ab8d8',
                  padding: 'clamp(12px, 2.5vw, 16px)',
                  fontSize: 'clamp(0.95rem, 2.2vw, 1rem)',
                  fontFamily: '"EB Garamond", Georgia, serif',
                  lineHeight: 1.8,
                  resize: 'none',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <button
                onClick={handleTriage}
                style={{ marginTop: 'clamp(14px, 3vw, 20px)', ...btnStyle }}
                onMouseEnter={btnHover}
                onMouseLeave={btnLeave}
              >
                find my stillpoint
              </button>
            </div>
          </div>

          <div style={{
            position: 'absolute', bottom: 'clamp(20px,4vh,40px)', right: 'clamp(20px,4vw,48px)',
            zIndex: 2, display: 'flex', gap: '12px',
          }}>
            <button
              onClick={() => setScreen(SCREENS.ONBOARDING)}
              style={navBtnStyle}
              onMouseEnter={navHover}
              onMouseLeave={navLeave}
            >←</button>
            <button disabled style={{ ...navBtnStyle, opacity: 0.3, cursor: 'default' }}>→</button>
          </div>
        </div>
      )}

      {screen === 'loading' && (
        <div style={pageStyle}>
          <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
            <p style={{
              color: '#4a6880',
              fontSize: 'clamp(0.82rem, 2vw, 0.9rem)',
              letterSpacing: '0.12em',
              animation: 'pulse 2s ease-in-out infinite',
            }}>
              reading what you brought...
            </p>
            <style>{`@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}`}</style>
          </div>
        </div>
      )}

      {screen === 'reflection' && triage && (
        <div style={pageStyle}>
          <div style={{ position: 'relative', maxWidth: 'min(540px, 90vw)', width: '100%', textAlign: 'center', zIndex: 2 }}>
            <p style={{
              color: '#9ab8d8',
              fontSize: 'clamp(1rem, 2.5vw, 1.18rem)',
              lineHeight: 1.95,
              marginBottom: 'clamp(32px, 6vw, 48px)',
              fontStyle: 'italic',
            }}>
              {triage.reflection}
            </p>
            <button
              onClick={handlePrescription}
              style={btnStyle}
              onMouseEnter={btnHover}
              onMouseLeave={btnLeave}
            >
              I'm ready
            </button>
          </div>
        </div>
      )}

      {screen === 'prescribing' && (
        <div style={pageStyle}>
          <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
            <p style={{
              color: '#4a6880',
              fontSize: 'clamp(0.82rem, 2vw, 0.9rem)',
              letterSpacing: '0.12em',
              animation: 'pulse 2s ease-in-out infinite',
            }}>
              finding what you need...
            </p>
            <style>{`@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}`}</style>
          </div>
        </div>
      )}

      {screen === 'prescription' && prescription && (
        <PrescriptionScreen
          prescription={prescription.prescription}
          route={triage.route}
          videoUrl={prescription.videoUrl}
          onBackToReality={handleBackToReality}
        />
      )}

    </div>
  )
}