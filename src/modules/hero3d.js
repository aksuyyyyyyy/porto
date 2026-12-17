import * as THREE from 'three'

// Low-poly ice crystal cluster + falling snow, reacting to pointer and scroll.
export function initHero3D (canvas, { still, lite }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: lite ? 'low-power' : 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1 : 1.75))
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0x0a0f16, 8, 22)
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
  camera.position.set(0, 0, 10)

  scene.add(new THREE.HemisphereLight(0xcfefff, 0x0a0f16, 1.1))
  const key = new THREE.DirectionalLight(0x9ee3ff, 2.4); key.position.set(4, 6, 5); scene.add(key)
  const warm = new THREE.PointLight(0xff8a6b, 30, 20); warm.position.set(-4, -3, 3); scene.add(warm)

  // crystal cluster
  const cluster = new THREE.Group()
  scene.add(cluster)
  const mat = new THREE.MeshStandardMaterial({ color: 0xbfe9ff, roughness: 0.18, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.92, emissive: 0x0d2a40, emissiveIntensity: 0.6 })
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xe3f4ff, transparent: true, opacity: 0.35 })
  const shards = []
  const spec = [[0, 0, 0, 1.25, 2.6, 0, 0], [-1.1, -0.5, 0.3, 0.7, 1.7, 0.3, 0.35], [1.0, -0.7, -0.2, 0.8, 1.9, -0.2, -0.4], [0.35, -1.2, 0.8, 0.5, 1.2, 0.5, -0.15], [-0.5, -1.1, -0.7, 0.55, 1.3, -0.5, 0.2], [1.7, 0.4, -1.2, 0.35, 0.9, 0.2, -0.6]]
  for (const [x, y, z, r, h, rx, rz] of spec) {
    const geo = new THREE.OctahedronGeometry(r, 0)
    geo.scale(1, h / r * 0.55, 1)
    const m = new THREE.Mesh(geo, mat)
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat))
    m.position.set(x, y, z); m.rotation.set(rx, Math.random() * 3, rz)
    m.userData = { y, ph: Math.random() * 6.28 }
    cluster.add(m); shards.push(m)
  }
  // orbiting small fragments
  const fragGeo = new THREE.TetrahedronGeometry(0.12, 0)
  const frags = []
  for (let i = 0; i < (lite ? 8 : 26); i++) {
    const f = new THREE.Mesh(fragGeo, mat)
    f.userData = { r: 1.9 + Math.random() * 1.1, a: Math.random() * 6.28, s: 0.15 + Math.random() * 0.3, y: (Math.random() - 0.5) * 3 }
    cluster.add(f); frags.push(f)
  }

  // snow points
  const N = lite ? 450 : 1400
  const pos = new Float32Array(N * 3)
  const spd = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 24
    pos[i * 3 + 1] = (Math.random() - 0.5) * 14
    pos[i * 3 + 2] = (Math.random() - 0.5) * 12
    spd[i] = 0.004 + Math.random() * 0.012
  }
  const sg = new THREE.BufferGeometry()
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const dot = document.createElement('canvas'); dot.width = dot.height = 32
  const dc = dot.getContext('2d'); const gr = dc.createRadialGradient(16, 16, 0, 16, 16, 16)
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
  dc.fillStyle = gr; dc.fillRect(0, 0, 32, 32)
  const snow = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.09, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, color: 0xdff3ff }))
  scene.add(snow)

  // sizing: cluster sits right on desktop, centered low on mobile
  function size () {
    const w = canvas.clientWidth; const h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h; camera.updateProjectionMatrix()
    const narrow = w < 900
    cluster.userData.base = narrow ? -2.4 : 0.35
    cluster.position.set(narrow ? 0.4 : 3.3, cluster.userData.base, 0)
    cluster.userData.s = narrow ? 0.8 : 1.25
    cluster.scale.setScalar(cluster.userData.s)
  }
  const ro = new ResizeObserver(size); ro.observe(canvas); size()

  const ptr = { x: 0, y: 0, tx: 0, ty: 0, cx: 9, cy: 9 }
  addEventListener('pointermove', e => {
    ptr.tx = e.clientX / innerWidth - 0.5; ptr.ty = e.clientY / innerHeight - 0.5
    // pointer relative to the canvas, used to push snow aside
    const r = canvas.getBoundingClientRect(); ptr.cx = (e.clientX - r.left) / r.width - 0.5; ptr.cy = (e.clientY - r.top) / r.height - 0.5
  })
  // a click sends the crystals spinning and blows the snow outward
  let spin = 0; let spinV = 0; let pulse = 0; let blast = 0
  const halfH = Math.tan(THREE.MathUtils.degToRad(21)) * 10
  let scrollP = 0
  let visible = true
  new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(canvas)

  const t0 = performance.now()
  function render () {
    const t = (performance.now() - t0) / 1000
    ptr.x += (ptr.tx - ptr.x) * 0.05; ptr.y += (ptr.ty - ptr.y) * 0.05
    spin += spinV; spinV *= 0.955; pulse *= 0.93; blast *= 0.9
    cluster.rotation.y = t * 0.15 + ptr.x * 0.8 + scrollP * 2.5 + spin
    cluster.scale.setScalar(cluster.userData.s * (1 + pulse * 0.09))
    cluster.rotation.x = ptr.y * 0.4 + scrollP * 0.6
    cluster.position.y += (cluster.userData.base - scrollP * 2 - cluster.position.y) * 0.1
    for (const s of shards) s.position.y = s.userData.y + Math.sin(t + s.userData.ph) * 0.08
    for (const f of frags) { const u = f.userData; u.a += u.s * 0.01; f.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t + u.a) * 0.2, Math.sin(u.a) * u.r); f.rotation.x += 0.01; f.rotation.y += 0.02 }
    const p = sg.attributes.position.array
    const halfW = halfH * camera.aspect
    const wx = ptr.cx * 2 * halfW; const wy = -ptr.cy * 2 * halfH
    const R = 1.3 + blast * 3.5; const R2 = R * R; const push = 0.1 + blast * 0.35
    for (let i = 0; i < N; i++) {
      const k = (10 - p[i * 3 + 2]) / 10
      const dx = p[i * 3] - wx * k; const dy = p[i * 3 + 1] - wy * k; const d2 = dx * dx + dy * dy
      if (d2 < R2) { const d = Math.sqrt(d2) || 0.001; const f = (R - d) / R * push; p[i * 3] += dx / d * f; p[i * 3 + 1] += dy / d * f }
      p[i * 3 + 1] -= spd[i]
      p[i * 3] += Math.sin(t * 0.6 + i) * 0.002 + ptr.x * 0.004
      if (p[i * 3 + 1] < -7) p[i * 3 + 1] = 7
    }
    sg.attributes.position.needsUpdate = true
    camera.position.x = ptr.x * 0.6; camera.position.y = -ptr.y * 0.4; camera.lookAt(0, 0, 0)
    renderer.render(scene, camera)
  }

  if (still) render()
  else {
    // lite: cap at ~30 fps to save battery
    let last = 0
    renderer.setAnimationLoop(now => {
      if (!visible || document.hidden) return
      if (lite && now - last < 33) return
      last = now; render()
    })
  }

  return {
    setScroll (v) { scrollP = v; if (still) render() },
    impulse () { spinV += 0.11; pulse = 1; blast = 1 },
    // device tilt on phones moves the crystals like the pointer does
    tilt (x, y) { ptr.tx = x; ptr.ty = y; ptr.cx = x; ptr.cy = y }
  }
}
