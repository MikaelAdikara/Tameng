import * as THREE from 'three'
import type { Faces } from './face'

/**
 * The Lencana Usia as a physical card: a thin rounded slab whose printed faces carry a
 * diffraction foil. The foil colour is driven by the card's own rotation, so the
 * hologram shifts exactly as a real one does when the holder tilts it.
 */

const W = 1.585
const H = 1
const DEPTH = 0.018
const RADIUS = 0.07

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const frag = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uMask;
  uniform vec2 uTilt;
  uniform float uTime;
  uniform float uFoil;
  varying vec2 vUv;

  vec3 spectrum(float t) { return 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + t)); }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    vec4 base = texture2D(uMap, vUv);
    float m = texture2D(uMask, vUv).r;

    // Thin-film hue: position on the card plus the angle it is held at.
    float t = vUv.x * 0.85 + vUv.y * 0.55 + uTilt.y * 1.7 - uTilt.x * 1.3 + uTime * 0.015;
    vec3 foil = spectrum(t);
    foil = mix(vec3(dot(foil, vec3(0.333))), foil, 0.82);
    float grating = 0.78 + 0.22 * sin((vUv.x * 1.585 + vUv.y) * 820.0);
    float catchLight = 0.55 + 0.45 * clamp(length(uTilt) * 3.2, 0.0, 1.0);

    vec3 col = base.rgb;
    vec3 film = col * 0.35 + foil * grating * catchLight * 0.95;
    col = mix(col, film, m * uFoil);

    // Specular sheet that slides opposite to the tilt.
    vec2 g = vUv - vec2(0.5 - uTilt.y * 1.5, 0.5 + uTilt.x * 1.5);
    float glare = exp(-pow(dot(g, normalize(vec2(1.0, 0.55))) * 3.6, 2.0));
    col += glare * (0.07 + 0.08 * m) * uFoil;

    // Sparse glints inside the film.
    float s = hash(floor(vUv * vec2(360.0, 228.0)));
    float tw = step(0.9965, s) * (0.5 + 0.5 * sin(uTime * 2.6 + s * 60.0 + uTilt.y * 24.0));
    col += tw * m * 0.7 * uFoil;

    gl_FragColor = vec4(col, base.a);
  }
`

function roundedShape() {
  const x = -W / 2, y = -H / 2, r = RADIUS
  const s = new THREE.Shape()
  s.moveTo(x + r, y)
  s.lineTo(x + W - r, y)
  s.quadraticCurveTo(x + W, y, x + W, y + r)
  s.lineTo(x + W, y + H - r)
  s.quadraticCurveTo(x + W, y + H, x + W - r, y + H)
  s.lineTo(x + r, y + H)
  s.quadraticCurveTo(x, y + H, x, y + H - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

function faceGeometry(shape: THREE.Shape, mirror: boolean) {
  const g = new THREE.ShapeGeometry(shape, 24)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + W / 2) / W
    const v = (pos.getY(i) + H / 2) / H
    uv.setXY(i, mirror ? 1 - u : u, v)
  }
  uv.needsUpdate = true
  return g
}

function texture(c: HTMLCanvasElement, renderer: THREE.WebGLRenderer) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.NoColorSpace
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  t.generateMipmaps = true
  t.minFilter = THREE.LinearMipmapLinearFilter
  return t
}

export type HoloScene = {
  render: (rx: number, ry: number, flip: number, time: number, foil: number, tilt?: [number, number]) => void
  resize: (w: number, h: number) => void
  dispose: () => void
}

export function createHoloScene(canvas: HTMLCanvasElement, faces: Faces): HoloScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 20)

  const card = new THREE.Group()
  scene.add(card)

  const shape = roundedShape()
  const uniforms = (map: HTMLCanvasElement, mask: HTMLCanvasElement) => ({
    uMap: { value: texture(map, renderer) },
    uMask: { value: texture(mask, renderer) },
    uTilt: { value: new THREE.Vector2() },
    uTime: { value: 0 },
    uFoil: { value: 0 },
  })
  const frontMat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: uniforms(faces.front, faces.frontMask), transparent: true })
  const backMat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: uniforms(faces.back, faces.backMask), transparent: true })

  const front = new THREE.Mesh(faceGeometry(shape, false), frontMat)
  front.position.z = DEPTH / 2 + 0.0006
  const back = new THREE.Mesh(faceGeometry(shape, false), backMat)
  back.rotation.y = Math.PI
  back.position.z = -DEPTH / 2 - 0.0006

  const edgeGeo = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 24 })
  edgeGeo.translate(0, 0, -DEPTH / 2)
  const edge = new THREE.Mesh(edgeGeo, new THREE.MeshBasicMaterial({ color: 0x3a3a3c }))

  card.add(edge, front, back)

  let aspect = 1
  const resize = (w: number, h: number) => {
    aspect = w / h
    renderer.setSize(w, h, false)
    camera.aspect = aspect
    // Fit the card to ~84% of the canvas width (or 80% of its height on wide canvases).
    const fov = THREE.MathUtils.degToRad(camera.fov)
    const byW = (W / 0.84) / (2 * Math.tan(fov / 2) * aspect)
    const byH = (H / 0.8) / (2 * Math.tan(fov / 2))
    camera.position.set(0, 0, Math.max(byW, byH))
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }

  const render = (rx: number, ry: number, flip: number, time: number, foil: number, tilt?: [number, number]) => {
    card.rotation.set(rx, ry + flip, 0)
    for (const mat of [frontMat, backMat]) {
      mat.uniforms.uTilt.value.set(tilt ? tilt[0] : rx, tilt ? tilt[1] : ry)
      mat.uniforms.uTime.value = time
      mat.uniforms.uFoil.value = foil
    }
    renderer.render(scene, camera)
  }

  const dispose = () => {
    for (const mat of [frontMat, backMat]) {
      mat.uniforms.uMap.value.dispose()
      mat.uniforms.uMask.value.dispose()
      mat.dispose()
    }
    front.geometry.dispose(); back.geometry.dispose(); edgeGeo.dispose()
    ;(edge.material as THREE.Material).dispose()
    renderer.dispose()
  }

  return { render, resize, dispose }
}
