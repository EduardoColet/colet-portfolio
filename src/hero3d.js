import * as THREE from 'three'
import { gsap } from 'gsap'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Notebook + celular 3D no hero, sobrepostos ao nome (estilo "produto em cima do título").
// Tudo é gerado por código: as telas são texturas de canvas, sem arquivos externos.
// O canvas é criado uma vez e movido entre re-renderizações da home (troca de idioma).

const P = {
  cream: '#f4f3f7',
  sand: '#e9e7ef',
  card: '#ffffff',
  brown: '#15131a',
  terracotta: '#6a3fe0',
  caramel: '#a385ff',
  muted: '#8d8998',
  line: 'rgba(21, 19, 26, 0.12)',
}

const FONT = '"Space Grotesk", system-ui, sans-serif'

const makeCanvas = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

// ---------- Texturas ----------
function drawDashboard(ctx, W, H) {
  ctx.fillStyle = P.cream
  ctx.fillRect(0, 0, W, H)

  // barra de título
  ctx.fillStyle = P.sand
  ctx.fillRect(0, 0, W, 64)
  ;['#e0644a', '#e9b349', '#6fb36b'].forEach((c, i) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(34 + i * 26, 32, 8, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.textBaseline = 'middle'
  ctx.fillStyle = P.brown
  ctx.font = `600 24px ${FONT}`
  ctx.fillText('Telemetria Stara', 140, 33)

  // barra lateral
  ctx.fillStyle = '#efedf5'
  ctx.fillRect(0, 64, 240, H - 64)
  const items = ['Visão geral', 'Máquinas', 'Talhões', 'Operações', 'Relatórios']
  items.forEach((label, i) => {
    const y = 110 + i * 62
    if (i === 0) {
      ctx.fillStyle = P.terracotta
      rr(ctx, 20, y - 8, 200, 48, 14)
      ctx.fill()
    }
    ctx.fillStyle = i === 0 ? '#fff' : P.muted
    rr(ctx, 38, y + 6, 18, 18, 5)
    ctx.fill()
    ctx.font = `500 21px ${FONT}`
    ctx.fillText(label, 70, y + 16)
  })

  // cabeçalho
  ctx.fillStyle = P.brown
  ctx.font = `700 44px ${FONT}`
  ctx.fillText('Visão geral', 290, 130)
  ctx.fillStyle = P.muted
  ctx.font = `400 20px ${FONT}`
  ctx.fillText('Safra 2026 · atualizado agora', 290, 172)

  // cartões de números
  const stats = [
    ['Área trabalhada', '12.480 ha', '+8%'],
    ['Máquinas online', '48', '+3'],
    ['Eficiência', '92%', '+2,4%'],
  ]
  stats.forEach(([label, value, delta], i) => {
    const x = 290 + i * 360
    const y = 214
    ctx.fillStyle = P.card
    rr(ctx, x, y, 336, 150, 22)
    ctx.fill()
    ctx.strokeStyle = P.line
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = P.muted
    ctx.font = `500 19px ${FONT}`
    ctx.fillText(label, x + 26, y + 38)
    ctx.fillStyle = P.brown
    ctx.font = `700 52px ${FONT}`
    ctx.fillText(value, x + 26, y + 96)
    ctx.fillStyle = 'rgba(163, 133, 255, 0.18)'
    rr(ctx, x + 232, y + 28, 80, 34, 17)
    ctx.fill()
    ctx.fillStyle = P.terracotta
    ctx.font = `600 18px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillText(delta, x + 272, y + 46)
    ctx.textAlign = 'left'
  })

  // gráfico de linha
  const cx = 290
  const cy = 396
  const cw = 700
  const ch = 440
  ctx.fillStyle = P.card
  rr(ctx, cx, cy, cw, ch, 24)
  ctx.fill()
  ctx.strokeStyle = P.line
  ctx.stroke()
  ctx.fillStyle = P.brown
  ctx.font = `600 24px ${FONT}`
  ctx.fillText('Velocidade média (km/h)', cx + 30, cy + 44)
  ctx.strokeStyle = 'rgba(21, 19, 26, 0.08)'
  ctx.lineWidth = 1.5
  for (let i = 0; i < 5; i++) {
    const gy = cy + 100 + i * 70
    ctx.beginPath()
    ctx.moveTo(cx + 30, gy)
    ctx.lineTo(cx + cw - 30, gy)
    ctx.stroke()
  }
  const pts = [0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.7, 0.9, 0.76, 0.95]
  const px = (i) => cx + 50 + (i / (pts.length - 1)) * (cw - 100)
  const py = (v) => cy + ch - 50 - v * (ch - 170)
  const path = new Path2D()
  pts.forEach((v, i) => {
    if (i === 0) path.moveTo(px(i), py(v))
    else {
      const mx = (px(i - 1) + px(i)) / 2
      path.bezierCurveTo(mx, py(pts[i - 1]), mx, py(v), px(i), py(v))
    }
  })
  const area = new Path2D(path)
  area.lineTo(px(pts.length - 1), cy + ch - 50)
  area.lineTo(px(0), cy + ch - 50)
  area.closePath()
  const g = ctx.createLinearGradient(0, cy + 100, 0, cy + ch)
  g.addColorStop(0, 'rgba(163, 133, 255, 0.38)')
  g.addColorStop(1, 'rgba(163, 133, 255, 0)')
  ctx.fillStyle = g
  ctx.fill(area)
  ctx.strokeStyle = P.terracotta
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.stroke(path)
  ctx.fillStyle = P.cream
  ctx.beginPath()
  ctx.arc(px(7), py(pts[7]), 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // rosca
  const dx = 1020
  ctx.fillStyle = P.card
  rr(ctx, dx, cy, 336, ch, 24)
  ctx.fill()
  ctx.strokeStyle = P.line
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = P.brown
  ctx.font = `600 24px ${FONT}`
  ctx.fillText('Operações', dx + 30, cy + 44)
  const ox = dx + 168
  const oy = cy + 236
  const parts = [
    [0.52, P.terracotta],
    [0.28, P.caramel],
    [0.2, '#cfc2f5'],
  ]
  let a0 = -Math.PI / 2
  ctx.lineWidth = 40
  ctx.lineCap = 'butt'
  parts.forEach(([v, c]) => {
    const a1 = a0 + v * Math.PI * 2
    ctx.strokeStyle = c
    ctx.beginPath()
    ctx.arc(ox, oy, 100, a0 + 0.03, a1 - 0.03)
    ctx.stroke()
    a0 = a1
  })
  ctx.fillStyle = P.brown
  ctx.font = `700 56px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText('76%', ox, oy - 6)
  ctx.fillStyle = P.muted
  ctx.font = `500 18px ${FONT}`
  ctx.fillText('concluído', ox, oy + 36)
  ctx.textAlign = 'left'
}

function drawPhone(ctx, W, H) {
  ctx.fillStyle = P.cream
  ctx.fillRect(0, 0, W, H)
  ctx.textBaseline = 'middle'

  // barra de status + app bar
  ctx.fillStyle = P.brown
  ctx.font = `600 22px ${FONT}`
  ctx.fillText('9:41', 40, 44)
  rr(ctx, W - 100, 34, 56, 22, 8)
  ctx.fill()
  ctx.font = `700 40px ${FONT}`
  ctx.fillText('Pulverização', 40, 130)
  ctx.fillStyle = P.muted
  ctx.font = `400 22px ${FONT}`
  ctx.fillText('Talhão 07 · em operação', 40, 176)

  // medidor
  const cx = W / 2
  const cy = 400
  ctx.lineWidth = 34
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#dcd6ee'
  ctx.beginPath()
  ctx.arc(cx, cy, 130, Math.PI * 0.75, Math.PI * 2.25)
  ctx.stroke()
  ctx.strokeStyle = P.terracotta
  ctx.beginPath()
  ctx.arc(cx, cy, 130, Math.PI * 0.75, Math.PI * 1.95)
  ctx.stroke()
  ctx.fillStyle = P.brown
  ctx.textAlign = 'center'
  ctx.font = `700 76px ${FONT}`
  ctx.fillText('87', cx, cy - 4)
  ctx.fillStyle = P.muted
  ctx.font = `500 22px ${FONT}`
  ctx.fillText('L/ha', cx, cy + 54)
  ctx.textAlign = 'left'

  // linhas
  const rows = [
    ['Vazão', '142 L/min'],
    ['Pressão', '3,2 bar'],
    ['Velocidade', '18 km/h'],
    ['Tanque', '64%'],
  ]
  rows.forEach(([k, v], i) => {
    const y = 600 + i * 106
    ctx.fillStyle = P.card
    rr(ctx, 30, y, W - 60, 88, 22)
    ctx.fill()
    ctx.strokeStyle = P.line
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = 'rgba(163, 133, 255, 0.2)'
    rr(ctx, 52, y + 22, 44, 44, 14)
    ctx.fill()
    ctx.fillStyle = P.brown
    ctx.font = `500 24px ${FONT}`
    ctx.fillText(k, 116, y + 45)
    ctx.textAlign = 'right'
    ctx.font = `700 26px ${FONT}`
    ctx.fillText(v, W - 56, y + 45)
    ctx.textAlign = 'left'
  })
}

function drawKeys(ctx, W, H) {
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#17151c'
  const cols = 14
  const rows = 5
  const gap = 8
  const kw = (W - gap * (cols + 1)) / cols
  const kh = 62
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === rows - 1 && c > 3 && c < 10) continue
      let x = gap + c * (kw + gap)
      let w = kw
      if (r === rows - 1 && c === 3) w = kw * 1.2
      if (r === rows - 1 && c === 10) x += 0
      rr(ctx, x, gap + r * (kh + gap), w, kh, 9)
      ctx.fill()
    }
  }
  // barra de espaço
  rr(ctx, gap + 4 * (kw + gap), gap + 4 * (kh + gap), kw * 6 + gap * 5, kh, 9)
  ctx.fill()
}

function drawChip(ctx, W, H, label, bg, fg) {
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = bg
  rr(ctx, 6, 6, W - 12, H - 12, (H - 12) / 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(244, 243, 247, 0.85)'
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.fillStyle = fg
  ctx.font = `700 ${H * 0.4}px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, W / 2, H / 2 + 3)
}

function shadowTexture() {
  const c = makeCanvas(256, 256)
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 126)
  g.addColorStop(0, 'rgba(21, 19, 26, 0.55)')
  g.addColorStop(0.55, 'rgba(21, 19, 26, 0.2)')
  g.addColorStop(1, 'rgba(21, 19, 26, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// ---------- Cena ----------
export function initHero3D({ reduceMotion = false } = {}) {
  const canvas = document.createElement('canvas')
  canvas.className = 'hero3d'
  canvas.setAttribute('aria-hidden', 'true')

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.85

  const camera = new THREE.PerspectiveCamera(32, 1, 1, 60)
  const CAM_Z = 11
  camera.position.set(0, 1.5, CAM_Z)
  camera.lookAt(0, 1.0, 0)

  const sun = new THREE.DirectionalLight('#e9e4ff', 2.4)
  sun.position.set(-4, 7, 6)
  scene.add(sun)
  const rim = new THREE.DirectionalLight('#b9a1ff', 1.2)
  rim.position.set(5, 3, -4)
  scene.add(rim)

  const aniso = renderer.capabilities.getMaxAnisotropy()
  const canvasTexture = (c) => {
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = aniso
    return t
  }

  // Material de alumínio
  const metal = new THREE.MeshStandardMaterial({ color: '#cbcad2', metalness: 0.88, roughness: 0.34 })
  const dark = new THREE.MeshStandardMaterial({ color: '#121017', metalness: 0.3, roughness: 0.6 })

  const root = new THREE.Group()
  scene.add(root)
  const rig = new THREE.Group() // recebe mouse/scroll
  root.add(rig)

  // ----- Notebook -----
  const laptop = new THREE.Group()
  rig.add(laptop)

  const base = new THREE.Mesh(new RoundedBoxGeometry(3.3, 0.11, 2.25, 4, 0.05), metal)
  base.position.y = 0.055
  laptop.add(base)

  const keysCanvas = makeCanvas(1024, 400)
  drawKeys(keysCanvas.getContext('2d'), 1024, 400)
  const keys = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 1.13),
    new THREE.MeshBasicMaterial({ map: canvasTexture(keysCanvas), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false, color: '#8a8892' }),
  )
  keys.rotation.x = -Math.PI / 2
  keys.position.set(0, 0.1108, -0.52)
  laptop.add(keys)

  const pad = new THREE.Mesh(
    new RoundedBoxGeometry(1.15, 0.004, 0.72, 2, 0.002),
    new THREE.MeshStandardMaterial({ color: '#bab8c4', metalness: 0.85, roughness: 0.5 }),
  )
  pad.position.set(0, 0.111, 0.66)
  laptop.add(pad)

  // Tampa: o pivô fica na dobradiça (fundo da base)
  const hinge = new THREE.Group()
  hinge.position.set(0, 0.1, -1.1)
  laptop.add(hinge)

  const LID_OPEN = -1.86
  const lid = new THREE.Mesh(new RoundedBoxGeometry(3.3, 0.07, 2.15, 4, 0.034), metal)
  lid.position.set(0, 0, 1.075)
  hinge.add(lid)

  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(3.14, 1.98), dark)
  bezel.rotation.x = Math.PI / 2
  bezel.position.set(0, -0.0362, 1.075)
  hinge.add(bezel)

  const screenCanvas = makeCanvas(1440, 900)
  drawDashboard(screenCanvas.getContext('2d'), 1440, 900)
  const screenTex = canvasTexture(screenCanvas)
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, color: '#000000' })
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 1.85), screenMat)
  screen.rotation.x = Math.PI / 2
  screen.position.set(0, -0.0372, 1.07)
  hinge.add(screen)

  laptop.position.set(-0.7, 0, 0)

  // ----- Celular -----
  const phone = new THREE.Group()
  const phoneBody = new THREE.Mesh(
    new RoundedBoxGeometry(1.0, 2.05, 0.1, 4, 0.14),
    new THREE.MeshStandardMaterial({ color: '#1d1b24', metalness: 0.8, roughness: 0.3 }),
  )
  phone.add(phoneBody)
  const phoneCanvas = makeCanvas(540, 1120)
  drawPhone(phoneCanvas.getContext('2d'), 540, 1120)
  const phoneTex = canvasTexture(phoneCanvas)
  const phoneMat = new THREE.MeshBasicMaterial({ map: phoneTex, toneMapped: false, color: '#000000' })
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.94), phoneMat)
  phoneScreen.position.z = 0.0515
  phone.add(phoneScreen)
  phone.position.set(1.5, 1.12, 1.5)
  phone.rotation.set(-0.06, -0.38, 0.05)
  rig.add(phone)

  // ----- Etiquetas flutuantes -----
  const floaters = new THREE.Group()
  root.add(floaters)
  const chipDefs = [
    ['Flutter', '#6a3fe0', '#f4f3f7', [-1.5, 2.85, 1.2], 0.0],
    ['Node.js', '#a385ff', '#15131a', [1.7, 3.0, 0.4], 1.7],
    ['AWS', '#15131a', '#f4f3f7', [0.35, -0.42, 2.4], 3.1],
  ]
  const chips = chipDefs.map(([label, bg, fg, pos, phase]) => {
    const c = makeCanvas(440, 160)
    drawChip(c.getContext('2d'), 440, 160, label, bg, fg)
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.35),
      new THREE.MeshBasicMaterial({ map: canvasTexture(c), transparent: true, toneMapped: false }),
    )
    m.position.set(...pos)
    m.userData = { base: pos[1], phase }
    floaters.add(m)
    return m
  })

  // ----- Sombra de contato -----
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 4.2),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, toneMapped: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0.4, -0.02, 0.35)
  rig.add(shadow)

  // ----- Estado e interação -----
  const state = { open: reduceMotion ? 1 : 0, scroll: 0, intro: reduceMotion ? 1 : 0 }
  const pointer = new THREE.Vector2()
  const pointerSmooth = new THREE.Vector2()
  window.addEventListener('pointermove', (e) => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
  })

  let stage = null
  let width = 1
  let height = 1
  let narrow = false

  const layout = () => {
    const aspect = width / height
    narrow = width < 900 || aspect < 0.9
    camera.aspect = aspect
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAM_Z
    const halfW = halfH * aspect
    if (narrow) {
      const s = Math.min(1, (halfW * 2) / 5.2) * 0.95
      root.scale.setScalar(s)
      root.position.set(0, -halfH * 0.47, 0)
    } else {
      const s = Math.min(1.2, halfH / 2.95)
      root.scale.setScalar(s)
      root.position.set(halfW * 0.45, -halfH * 0.14, 0)
    }
    floaters.visible = !narrow
    camera.updateProjectionMatrix()
  }

  const resize = () => {
    if (!stage) return
    width = Math.max(1, stage.clientWidth)
    height = Math.max(1, stage.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    layout()
  }

  let visible = true
  let ro = null
  let io = null

  const attach = (el) => {
    ro?.disconnect()
    io?.disconnect()
    stage = el
    if (!stage) return
    stage.append(canvas)
    ro = new ResizeObserver(resize)
    ro.observe(stage)
    io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    io.observe(stage)
    resize()
  }

  // Abre o notebook e "liga" as telas
  const open = ({ immediate = false } = {}) => {
    if (immediate) {
      state.open = 1
      state.intro = 1
      return
    }
    gsap.to(state, { open: 1, duration: 1.5, ease: 'power3.inOut' })
    gsap.to(state, { intro: 1, duration: 1.2, delay: 0.9, ease: 'power2.out' })
  }

  // Rotação e subida conforme o scroll do hero (criado dentro do matchMedia do main.js)
  const bindScroll = () => {
    if (!stage) return
    gsap.to(state, {
      scroll: 1,
      ease: 'none',
      scrollTrigger: { trigger: stage.parentElement, start: 'top top', end: 'bottom top', scrub: true },
    })
  }

  const tick = (time) => {
    if (!visible || !stage) return
    pointerSmooth.lerp(pointer, 0.06)

    const bob = reduceMotion ? 0 : Math.sin(time * 1.1) * 0.07
    hinge.rotation.x = LID_OPEN * state.open
    screenMat.color.setScalar(state.intro)
    phoneMat.color.setScalar(state.intro)

    rig.rotation.y = -0.36 + pointerSmooth.x * 0.28 + state.scroll * 0.95
    rig.rotation.x = 0.04 - pointerSmooth.y * 0.08
    rig.position.y = bob + state.scroll * 1.4
    phone.position.y = 1.12 + (reduceMotion ? 0 : Math.sin(time * 1.4 + 1) * 0.09)

    floaters.rotation.y = pointerSmooth.x * 0.1
    floaters.position.y = state.scroll * 1.9
    chips.forEach((m) => {
      m.position.y = m.userData.base + (reduceMotion ? 0 : Math.sin(time * 0.9 + m.userData.phase) * 0.14)
      m.scale.setScalar(state.intro * 0.78)
    })

    renderer.render(scene, camera)
  }
  gsap.ticker.add(tick)

  // Redesenha as telas quando a fonte carrega (o canvas começa com a fonte de reserva)
  document.fonts?.ready.then(() => {
    drawDashboard(screenCanvas.getContext('2d'), 1440, 900)
    drawPhone(phoneCanvas.getContext('2d'), 540, 1120)
    screenTex.needsUpdate = true
    phoneTex.needsUpdate = true
  })

  return { attach, open, bindScroll, canvas }
}
