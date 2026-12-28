<script setup lang="ts">
// A misty landscape that resolves where you look and settles back into contour lines where you do not.
// Give it a heading and the name stands in the scene, reflected in the water, and sinks as the page is scrolled;
// without one it is only the place.
const props = defineProps<{ night: boolean; heading?: HTMLElement | null }>()
const canvas = ref<HTMLCanvasElement>()

const VERT = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0., 1.); }`

const NOISE = `
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec3 noised(vec2 x) { // value, then its slope
  vec2 p = floor(x), w = fract(x);
  vec2 u = w * w * w * (w * (w * 6. - 15.) + 10.), du = 30. * w * w * (w * (w - 2.) + 1.);
  float a = hash(p), b = hash(p + vec2(1, 0)), c = hash(p + vec2(0, 1)), d = hash(p + vec2(1, 1));
  float k = a - b - c + d;
  return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, du * (vec2(b - a, c - a) + k * u.yx));
}
float fbm(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i < 4; i++) { s += a * noised(p).x; p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; }
  return s;
}`

// The ground is worked out once into a height map. x runs across, z away from the viewer.
const SPAN = 'vec2(96., 96.)'
const GROUND = `#version 300 es
precision highp float;
uniform float uSeed;
out vec4 outColor;
${NOISE}
void main() {
  vec2 p = gl_FragCoord.xy / 1024. * ${SPAN} - vec2(48., 0.);
  // Slopes wear down as detail is added, which leaves sharp ridges and smooth valleys.
  vec2 q = p * .105 + uSeed, d = vec2(0.);
  float h = 0., a = 1.;
  for (int i = 0; i < 10; i++) {
    vec3 n = noised(q);
    d += n.yz * a * .9;
    h += a * n.x / (1. + dot(d, d));
    a *= .5;
    q = mat2(1.6, 1.2, -1.2, 1.6) * q;
  }
  float river = 2.5 * sin(p.y * .13 + uSeed);
  // Keep the water open as far back as the lettering, so no hill ever stands in front of it.
  float open = mix(9.6, 2.5, smoothstep(12.5, 17., p.y));
  float bank = smoothstep(open, open + 13., abs(p.x - river * smoothstep(12., 24., p.y)) + p.y * .02);
  float far = smoothstep(26., 62., p.y) * (.55 + .75 * noised(p * .07 + 4.).x);
  float near = smoothstep(2., 9., p.y);
  float peaks = pow(smoothstep(.25, 1.35, h), 1.5) * 13.;
  outColor = vec4(peaks * max(bank * near, far * 1.05) - .35, 0., 0., 1.);
}`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uGround, uName, uGaze;
uniform vec2 uView;
uniform vec4 uBox;       // lettering left, top, width, height, device px; width 0 when there is none
uniform float uEm;       // its type size, device px
uniform float uSink;     // how far it has gone under, device px
uniform float uStir;     // how much it is disturbing the water
uniform float uHorizon;  // device px from the top
uniform float uFocal;    // device px
uniform float uTime, uNight, uDusk, uBorn;
uniform vec2 uSway;
out vec4 outColor;
${NOISE}

const float NAME = 13.; // how far away the lettering stands
vec3 bg, sun, eye;

float ground(vec2 p) { return texture(uGround, (p + vec2(48., 0.)) / ${SPAN}).r; }

float march(vec3 ro, vec3 rd, float t, int steps, float far) {
  float last = 0.;
  for (int i = 0; i < steps; i++) {
    vec3 p = ro + rd * t;
    float gap = p.y - ground(p.xz);
    if (gap < .001 * t) {
      // Step back onto the surface; without this distant slopes look terraced.
      float a = t - last, b = t;
      for (int j = 0; j < 5; j++) {
        float m = (a + b) * .5;
        vec3 q = ro + rd * m;
        if (q.y < ground(q.xz)) b = m; else a = m;
      }
      return b;
    }
    if (t > far || p.y > 13. && rd.y > 0.) return -1.;
    // Far walls are thin: long strides would jump through them and leave slices of peak in the air.
    last = max(steps > 100 && t > 20. ? min(gap * .45, (t > 34. ? .031 : .045) * t) : gap * .5, .007 * t);
    t += last;
  }
  return t;
}

vec3 sky(vec3 rd, float disc) {
  float s = max(dot(rd, sun), 0.);
  vec3 day = bg + (vec3(.985, .80, .66) - bg) * (.42 * pow(s, 14.) + .5 * pow(s, 160.)) * mix(1., 1.5, uDusk);
  day = mix(day, vec3(.80, .845, .86), smoothstep(.06, .55, rd.y) * .55);
  day = mix(day, vec3(1., .97, .92), disc * smoothstep(.99952, .9997, s));
  vec3 dark = mix(bg * 1.7 + vec3(.03, .055, .09), bg, smoothstep(.0, .5, rd.y));
  dark += vec3(.30, .34, .40) * (.16 * pow(s, 10.) + .35 * pow(s, 220.));
  vec2 g = rd.xy / rd.z * 95.;
  vec2 c = floor(g);
  float star = step(.982, hash(c)) * smoothstep(.22, .0, length(fract(g) - .5)) * smoothstep(.02, .3, rd.y);
  dark += disc * star * (.35 + .4 * hash(c + 3.)) * (.7 + .3 * sin(uTime * 1.3 + hash(c) * 40.));
  dark = mix(dark, vec3(.93, .93, .88), disc * smoothstep(.99952, .9997, s));
  return mix(day, dark, uNight);
}

// Mist lies low over the water and thickens with distance.
vec3 mist(vec3 col, vec3 p, float t, vec3 rd) {
  float drift = fbm(p.xz * .16 + vec2(uTime * .035, -uTime * .012));
  float low = exp(-max(p.y, 0.) * mix(.95, .6, drift)) * smoothstep(4., 16., t) * (.45 + .9 * drift);
  float f = 1. - (1. - clamp(low, 0., 1.) * .92) * exp(-pow(t * .0265, 1.55));
  vec3 air = sky(normalize(vec3(rd.x, max(rd.y, .015), rd.z)), 0.);
  return mix(col, air, clamp(f, 0., 1.));
}

vec3 land(vec3 p, float t, vec3 rd) {
  float e = max(.10, t * .0035);
  vec3 n = normalize(vec3(ground(p.xz - vec2(e, 0.)) - ground(p.xz + vec2(e, 0.)), 2. * e, ground(p.xz - vec2(0., e)) - ground(p.xz + vec2(0., e))));
  vec3 grain = noised(p.xz * 5.) * .6 + noised(p.xz * 13.) * .4;
  n = normalize(n + vec3(grain.y, 0., grain.z) * .10 * exp(-t * .04));
  float light = max(dot(n, sun), 0.);
  float shadow = 1.;
  float s = .25;
  for (int i = 0; i < 14 && t < 45.; i++) { // beyond that the mist hides any shadow
    vec3 q = p + sun * s;
    shadow = min(shadow, .5 + 5. * (q.y - ground(q.xz)) / s);
    s *= 1.38;
  }
  shadow = clamp(shadow, 0., 1.);
  float open = .5 + .5 * n.y;
  float flat_ = smoothstep(.62, .86, n.y + (grain.x - .5) * .18);
  vec3 rock = mix(vec3(.235, .25, .27), vec3(.36, .365, .36), grain.x);
  vec3 moss = mix(vec3(.20, .255, .235), vec3(.33, .37, .31), grain.x);
  vec3 base = mix(rock, moss, flat_ * smoothstep(6., 1., p.y));
  base = mix(base, vec3(.93, .93, .92), smoothstep(5.2, 7., p.y + grain.x * 1.2) * smoothstep(.45, .7, n.y));
  vec3 day = base * (vec3(.66, .74, .84) * open * .75 + vec3(1.35, 1.05, .82) * light * shadow * 1.25);
  vec3 dark = base * (vec3(.27, .32, .41) * open + vec3(.85, .97, 1.15) * light * shadow);
  return mix(day, dark, uNight);
}

// r: the type itself, g: its glow close by, b: its glow further out.
vec3 lettering(vec2 px, float lod) {
  if (uBox.z == 0.) return vec3(0.);
  vec2 q = (px - uBox.xy - vec2(0., uSink)) / uBox.zw;
  return textureLod(uName, q, lod).rgb * step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.);
}
// Where a point on the lettering's plane falls on the screen.
vec2 onScreen(vec3 p) { return vec2(uView.x * .5 + (p.x - eye.x) / NAME * uFocal, uHorizon - (p.y - eye.y) / NAME * uFocal); }

vec3 letters(vec3 behind, vec3 p, vec3 rd, vec3 a) {
  // Light spills round the type: warm from the sun behind it by day, its own by night.
  a *= smoothstep(-.03, .03, p.y);
  float toward = pow(max(dot(rd, sun), 0.), 10.);
  float glow = (a.g * .55 + a.b * .75) * mix(.62 + .5 * toward, .62, uNight);
  behind = mix(mix(behind, vec3(1., .985, .955), clamp(glow, 0., 1.)), behind + vec3(.62, .70, .86) * glow * .8, uNight);
  float drift = fbm(vec2(p.x * .45 + uTime * .05, p.y * .9 - uTime * .015));
  // Measured against the lettering's own height, so small type on a phone is not swallowed.
  float tall = 1.4 * uEm / uFocal * NAME;
  float veil = (1. - smoothstep(-.06, .24, p.y / tall + (drift - .5) * .34)) * .5;
  vec3 ink = mix(vec3(.105, .11, .115), vec3(.93, .93, .89), uNight);
  ink = mix(ink, sky(rd, 0.), veil);
  return mix(behind, ink, a.r);
}

vec3 scene(vec3 ro, vec3 rd, float t0, int steps, vec3 a, float disc, out float t) {
  t = march(ro, rd, t0, steps, 92.);
  vec3 col = t > 0. ? mist(land(ro + rd * t, t, rd), ro + rd * t, t, rd) : sky(rd, disc);
  float plane = (NAME - ro.z) / rd.z;
  if (a.b + a.r > .002 && (t < 0. || t > plane)) col = letters(col, ro + rd * plane, rd, a);
  return col;
}

// Slope of the water's surface: wind-driven waves over a slow swell. Waves too small for a pixel to hold are
// left out and returned in z as roughness, which is what blurs a real reflection with distance.
vec3 waves(vec2 p, float footprint) {
  float gust = mix(.22, 1.25, smoothstep(.32, .66, fbm(p * vec2(.10, .34) + vec2(uTime * .05, -uTime * .03))));
  vec2 s = vec2(0.);
  float lost = 0., f = .9, a = .020;
  mat2 turn = mat2(.86, .51, -.51, .86);
  vec2 q = p * vec2(.75, 1.35);
  for (int i = 0; i < 6; i++) {
    float hold = exp(-pow(footprint * f * .75, 2.));
    float size = a * (i < 2 ? .6 + .4 * gust : gust);
    s += (noised(q * f + vec2(.35, -1.) * uTime * .55 * sqrt(f) + float(i) * 7.3).yz) * size * hold;
    lost += size * size * (1. - hold * hold);
    q = turn * q;
    f *= 1.92;
    a *= .86;
  }
  // The sinking name pushes rings out from where it stands.
  float d = abs(p.y - NAME), wide = smoothstep(1.2, .85, abs(p.x) / (uBox.z / uFocal * NAME * .5 + .01));
  s.y += uStir * wide * exp(-d * .5) * .055 * sin(d * 6.5 - uTime * 5.) * exp(-footprint * 2.);
  return vec3(s, sqrt(lost));
}

float line(float v) {
  float w = max(fwidth(v), 1e-4);
  return (1. - smoothstep(.0, 1.25, abs(fract(v - .5) - .5) / w)) * smoothstep(.9, .3, w);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uView.y - gl_FragCoord.y);
  bg = mix(vec3(.9373, .9373, .9255), vec3(.0824, .0863, .0863), uNight);
  sun = normalize(vec3(mix(.42, -.30, uDusk), mix(.235, .085, uDusk) + uNight * .06, 1.));
  eye = vec3(uSway.x, .85 + uSway.y, 0.);
  vec3 rd = normalize(vec3((px.x - uView.x * .5) / uFocal, (uHorizon - px.y) / uFocal, 1.));

  float t, water = rd.y < 0. ? -eye.y / rd.y : 1e5;
  vec3 col = scene(eye, rd, .6, 160, lettering(px, 0.), 1., t);
  float height = t > 0. ? eye.y + rd.y * t : 0.;
  bool wet = t < 0. || t > water;
  if (rd.y < 0. && wet) {
    vec3 p = eye + rd * water;
    vec3 w = waves(p.xz, water * water / (eye.y * uFocal));
    vec3 up = normalize(vec3(-w.x, 1., -w.y));
    vec3 rr = reflect(rd, up);
    rr.y = abs(rr.y) + .002;
    rr = normalize(rr);
    float tr, plane = (NAME - p.z) / rr.z, front = NAME / rd.z;
    vec3 mirror = scene(p, rr, .15, 48, vec3(0.), 0., tr);

    // The sun or moon breaks into glitter on whichever small waves face it.
    float s = max(dot(rr, sun), 0.), open = tr < 0. ? 1. : 0.;
    float shine = open * (pow(s, 90.) * .22 + pow(s, 1400.) * 1.5);
    mirror += mix(vec3(1., .90, .76), vec3(.80, .86, .95), uNight) * shine;

    // The name's reflection is smeared along the line of sight by the waves too small to see.
    if (uBox.z > 0. && plane > 0.) {
      vec3 seen = vec3(0.);
      float spread = w.z * 1.7 + .003, grain = hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5;
      float lod = log2(max(spread * plane / NAME * uFocal * .5, 1.));
      for (int i = 0; i < 7; i++) {
        float k = (float(i) + .5 + grain) / 7. * 2. - 1.;
        vec3 r = normalize(rr + vec3(.12 * k, k, 0.) * spread);
        if (r.y > 0.) seen += lettering(onScreen(p + r * plane), lod) * (1. - k * k) * step(0., r.y);
      }
      mirror = letters(mirror, p + rr * plane, rr, seen / 4.6);
    }

    float facing = 1. - max(dot(-rd, up), 0.);
    float bounce = .16 + .84 * pow(facing, 3.4);
    vec3 deep = mix(mix(vec3(.30, .375, .385), vec3(.42, .47, .47), facing), vec3(.030, .042, .055), uNight);
    // What has gone under can still be made out for a little way down.
    if (uSink > 0. && water < front) {
      vec3 below = eye + rd * front;
      float under = lettering(px + w.xy * vec2(500., 260.) * uFocal / 1000., 2.).r * smoothstep(.02, -.05, below.y);
      deep = mix(deep, mix(vec3(.13, .16, .17), vec3(.42, .47, .50), uNight), under * exp(below.y * 1.1));
      bounce *= 1. - .45 * under * exp(below.y * 1.1);
    }
    col = mix(deep, mirror, bounce);
    col = mist(col, p, water, rd);
    // Below the horizon the lettering still stands in front of the water beyond it.
    if (uBox.z > 0. && water > front) col = letters(col, eye + rd * front, rd, lettering(px, 0.));
    height = 0.;
  }

  // What has not been looked at yet is only an idea: contours on paper.
  float gaze = texture(uGaze, gl_FragCoord.xy / uView).r;
  float cloud = fbm(px / uView.y * 3.2 + vec2(uTime * .012, 0.));
  float seen = smoothstep(-.1, .55, gaze + (cloud - .5) * .55 - .16);
  float depth = wet ? water : t;
  float strokes = wet ? line(log(max(water, .01)) * 7. + noised(vec2(px.x / uView.y * 7., water)).x * .25) * .45 : line(height * 4.5);
  if (rd.y >= 0. && t < 0.) strokes = 0.;
  vec3 ink = mix(vec3(.12, .125, .13), vec3(.86, .87, .84), uNight);
  vec3 idea = mix(bg, ink, strokes * .7 * exp(-depth * .03) * uBorn * smoothstep(.04, .2, px.y / uView.y));
  float plane = NAME / rd.z;
  float name = lettering(px, 0.).r * smoothstep(-.03, .03, eye.y + rd.y * plane);
  idea = mix(idea, ink, name);
  col = mix(idea, col, seen);

  // The scene has no edges: it is the page, and dissolves back into it.
  float y = px.y / uView.y;
  col = mix(bg, col, smoothstep(1., .80, y) * smoothstep(0., mix(.02, .45, uDusk), y));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .012;
  outColor = vec4(col, 1.);
}`

onMounted(async () => {
  const el = canvas.value!
  const heading = props.heading
  const dusk = heading ? 0 : 1
  const gl = el.getContext('webgl2', { antialias: false, alpha: false })
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return // the heading stays as plain ink

  function build(frag: string, names: string[]) {
    const program = gl!.createProgram()!
    for (const [type, src] of [[gl!.VERTEX_SHADER, VERT], [gl!.FRAGMENT_SHADER, frag]] as const) {
      const s = gl!.createShader(type)!
      gl!.shaderSource(s, src)
      gl!.compileShader(s)
      gl!.attachShader(program, s)
    }
    gl!.linkProgram(program)
    if (!gl!.getProgramParameter(program, gl!.LINK_STATUS)) throw new Error(gl!.getProgramInfoLog(program) ?? 'link failed')
    gl!.useProgram(program)
    return Object.fromEntries(names.map((n) => [n, gl!.getUniformLocation(program, n)]))
  }
  const textures = [0, 1, 2].map((unit) => {
    const texture = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR)
    return texture
  })

  gl.activeTexture(gl.TEXTURE0)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 1024, 1024, 0, gl.RED, gl.HALF_FLOAT, null)
  gl.uniform1f(build(GROUND, ['uSeed']).uSeed!, 11.3)
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer())
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textures[0]!, 0)
  gl.viewport(0, 0, 1024, 1024)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)

  const loc = build(FRAG, ['uGround', 'uName', 'uGaze', 'uView', 'uBox', 'uEm', 'uSink', 'uStir', 'uHorizon', 'uFocal', 'uTime', 'uNight', 'uDusk', 'uBorn', 'uSway'])
  gl.uniform1i(loc.uGround!, 0)
  gl.uniform1i(loc.uName!, 1)
  gl.uniform1i(loc.uGaze!, 2)
  gl.uniform1f(loc.uDusk!, dusk)

  // Copy the heading exactly where the browser set it, with room for its glow. Returns its box and the lowest ink, in CSS px.
  const size = () => `${el.clientWidth} ${el.clientHeight}`
  let sink = 0
  let stir = 0
  function letter() {
    if (!heading) return { x: 0, y: 0, w: 0, h: 1, em: 1, foot: el.clientHeight * 0.56, size: '' }
    const box = heading.getBoundingClientRect(), home = el.getBoundingClientRect()
    const style = getComputedStyle(heading)
    const scale = Math.min(devicePixelRatio, 2)
    const em = parseFloat(style.fontSize)
    const pad = em * 0.6
    const c = document.createElement('canvas')
    c.width = Math.ceil((box.width + pad * 2) * scale)
    c.height = Math.ceil((box.height + pad * 2) * scale)
    const ctx = c.getContext('2d')!
    ctx.fillRect(0, 0, c.width, c.height) // opaque, or the upload drops the soft edges of the type
    ctx.scale(scale, scale)
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.globalCompositeOperation = 'lighter'
    let foot = 0
    for (const word of heading.children) {
      const b = word.getBoundingClientRect()
      const m = ctx.measureText(word.textContent!)
      const base = b.top - box.top + (b.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent
      const x = b.left - box.left + pad
      ctx.fillStyle = '#f00'
      ctx.shadowColor = 'transparent'
      ctx.fillText(word.textContent!, x, base + pad)
      // Shadows are the one blur every browser's canvas has: throw the type off the edge and keep only its shadow.
      ctx.shadowOffsetX = c.width * 2
      for (const [colour, blur] of [['#0f0', 0.14], ['#00f', 0.6]] as const) {
        ctx.shadowColor = colour
        ctx.shadowBlur = em * blur * scale
        ctx.fillStyle = '#000'
        ctx.fillText(word.textContent!, x - (c.width * 2) / scale, base + pad)
      }
      foot = Math.max(foot, base + m.actualBoundingBoxDescent)
    }
    gl!.activeTexture(gl!.TEXTURE1)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, gl!.RGBA, gl!.UNSIGNED_BYTE, c)
    gl!.generateMipmap(gl!.TEXTURE_2D)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR)
    const top = box.top - home.top - sink
    return { x: box.left - home.left - pad, y: top - pad, w: c.width / scale, h: c.height / scale, em, foot: top + foot, size: size() }
  }

  // Where the visitor has looked, on a coarse grid that slowly forgets.
  const GW = 64, GH = 36
  const gaze = new Float32Array(GW * GH)
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const look = { x: 0.5, y: 0.5, seen: false }
  function attend(dt: number, time: number, born: number, aspect: number) {
    const forget = Math.exp(-dt / 5)
    for (let j = 0; j < GH; j++) {
      for (let i = 0; i < GW; i++) {
        const x = (i + 0.5) / GW, y = 1 - (j + 0.5) / GH
        // The middle of the scene is always remembered; its edges come and go.
        const r = Math.hypot((x - 0.5 - 0.1 * Math.sin(time * 0.11)) * 1.5, (y - 0.5) * 1.05)
        const known = born * 1.25 - r * (still.matches ? 0.9 : 1.25)
        const near = look.seen ? 1.1 * Math.exp(-(((x - look.x) * aspect) ** 2 + (y - look.y) ** 2) / 0.05) : 0
        const k = j * GW + i
        gaze[k] = Math.max(gaze[k]! * forget, known, gaze[k]! + (near - gaze[k]!) * (1 - Math.exp(-dt * 5)) * (near > gaze[k]! ? 1 : 0))
      }
    }
    gl!.activeTexture(gl!.TEXTURE2)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.R16F, GW, GH, 0, gl!.RED, gl!.FLOAT, gaze)
  }

  let alive = true
  let raf = 0
  const onPointer = (e: PointerEvent) => {
    const b = el.getBoundingClientRect()
    look.x = (e.clientX - b.left) / b.width
    look.y = (e.clientY - b.top) / b.height
    look.seen = true
  }
  addEventListener('pointermove', onPointer, { passive: true })
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf)
    last = 0
    if (e!.isIntersecting && ready) raf = requestAnimationFrame(frame)
    visible = e!.isIntersecting
  })
  onUnmounted(() => {
    alive = false
    cancelAnimationFrame(raf)
    io.disconnect()
    removeEventListener('pointermove', onPointer)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  })

  let visible = false, ready = false
  let last = 0, time = 0, slow = 0, drawn = ''
  let born = still.matches ? 1 : 0
  let night = props.night ? 1 : 0
  const sway = { x: 0, y: 0 }
  let quality = Math.min(devicePixelRatio, 2)

  if (heading) await document.fonts.load(getComputedStyle(heading).font)
  if (!alive) return
  let name = letter()

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const gap = last ? now - last : 16
    last = now
    const dt = Math.min(gap / 1000, 0.05)
    const calm = still.matches
    if (!calm) time += dt
    born = Math.min(born + dt / 3.2, 1)
    const ease = (from: number, to: number, seconds: number) => (calm ? to : from + (to - from) * (1 - Math.exp(-dt / seconds)))
    night = ease(night, props.night ? 1 : 0, 0.35)
    sway.x = ease(sway.x, calm ? 0 : (look.x - 0.5) * 0.9 + 0.25 * Math.sin(time * 0.09), 1.2)
    sway.y = ease(sway.y, calm ? 0 : (0.5 - look.y) * 0.16, 1.2)

    // Weak GPUs get fewer pixels rather than fewer frames.
    slow = gap > 20 && gap < 200 ? slow + 1 : Math.max(slow - 0.5, 0)
    if (slow > 16 && quality > 0.5) { quality *= 0.8; slow = 0 }

    const cw = el.clientWidth, ch = el.clientHeight
    if (heading && name.size !== size()) name = letter()
    const w = Math.round(cw * quality), h = Math.round(ch * quality)
    if (heading && !calm) {
      // The scene is pinned for a while (see .hero) and the name goes under as that is scrolled through.
      const pin = el.parentElement!
      const travel = pin.parentElement!.offsetHeight - pin.offsetHeight
      const through = travel > 0 ? Math.min(Math.max(scrollY / (travel * 0.92), 0), 1) : 0
      const water = name.foot + ch * 0.012
      const before = sink
      sink = ease(sink, through * (water - name.y - name.em * 0.72), 0.09)
      if (Math.abs(sink) < 0.05) sink = 0
      stir = ease(stir, Math.min(Math.abs(sink - before) / dt / 260, 1), sink === before ? 1.1 : 0.25)
      pin.style.setProperty('--sink', `${sink}px`)
      pin.style.setProperty('--water', `${water}px`)
    }
    const key = [w, h, night, name.w].join()
    if (calm && key === drawn) return
    drawn = key
    attend(dt, time, 1 - (1 - born) ** 2, cw / ch)
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; gl!.viewport(0, 0, w, h) }

    const focal = Math.max(ch * 1.05, cw * 0.62)
    gl!.uniform2f(loc.uView!, w, h)
    gl!.uniform4f(loc.uBox!, name.x * quality, name.y * quality, name.w * quality, name.h * quality)
    gl!.uniform1f(loc.uEm!, name.em * quality)
    gl!.uniform1f(loc.uSink!, sink * quality)
    gl!.uniform1f(loc.uStir!, stir)
    // The water meets the lettering's plane just under its lowest stroke.
    gl!.uniform1f(loc.uHorizon!, (name.foot + ch * 0.012 - (0.85 / 13) * focal) * quality)
    gl!.uniform1f(loc.uFocal!, focal * quality)
    gl!.uniform1f(loc.uTime!, time)
    gl!.uniform1f(loc.uNight!, night)
    gl!.uniform1f(loc.uBorn!, Math.min(born * 2.5, 1))
    gl!.uniform2f(loc.uSway!, sway.x, sway.y)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    el.classList.add('is-lit') // only now: an undrawn canvas is black
    heading?.classList.add('is-drawn')
  }
  ready = true
  io.observe(el)
})
</script>

<template>
  <canvas ref="canvas" class="world" aria-hidden="true" />
</template>
