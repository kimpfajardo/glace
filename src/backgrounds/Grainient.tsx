import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle } from 'ogl'

const hexToRgb = (hex: string): [number, number, number] => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return [1, 1, 1]
  return [parseInt(result[1], 16) / 255, parseInt(result[2], 16) / 255, parseInt(result[3], 16) / 255]
}

const vertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragment = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uTimeSpeed;
uniform float uColorBalance;
uniform float uWarpStrength;
uniform float uWarpFrequency;
uniform float uWarpSpeed;
uniform float uWarpAmplitude;
uniform float uBlendAngle;
uniform float uBlendSoftness;
uniform float uRotationAmount;
uniform float uNoiseScale;
uniform float uGrainAmount;
uniform float uGrainScale;
uniform float uGrainAnimated;
uniform float uContrast;
uniform float uGamma;
uniform float uSaturation;
uniform vec2 uCenterOffset;
uniform float uZoom;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
out vec4 fragColor;

mat2 Rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
vec2 hash(vec2 p){p=vec2(dot(p,vec2(2127.1,81.17)),dot(p,vec2(1269.5,283.37)));return fract(sin(p)*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);float n=mix(mix(dot(-1.0+2.0*hash(i+vec2(0.0,0.0)),f-vec2(0.0,0.0)),dot(-1.0+2.0*hash(i+vec2(1.0,0.0)),f-vec2(1.0,0.0)),u.x),mix(dot(-1.0+2.0*hash(i+vec2(0.0,1.0)),f-vec2(0.0,1.0)),dot(-1.0+2.0*hash(i+vec2(1.0,1.0)),f-vec2(1.0,1.0)),u.x),u.y);return 0.5+0.5*n;}

void main(){
  float t=iTime*uTimeSpeed;
  vec2 uv=gl_FragCoord.xy/iResolution.xy;
  float ratio=iResolution.x/iResolution.y;
  vec2 tuv=uv-0.5+uCenterOffset;
  tuv/=max(uZoom,0.001);

  float degree=noise(vec2(t*0.1,tuv.x*tuv.y)*uNoiseScale);
  tuv.y*=1.0/ratio;
  tuv*=Rot(radians((degree-0.5)*uRotationAmount+180.0));
  tuv.y*=ratio;

  float frequency=uWarpFrequency;
  float ws=max(uWarpStrength,0.001);
  float amplitude=uWarpAmplitude/ws;
  float warpTime=t*uWarpSpeed;
  tuv.x+=sin(tuv.y*frequency+warpTime)/amplitude;
  tuv.y+=sin(tuv.x*(frequency*1.5)+warpTime)/(amplitude*0.5);

  vec3 colA=uColor1;
  vec3 colB=uColor2;
  vec3 colC=uColor3;
  float b=uColorBalance;
  float s=max(uBlendSoftness,0.0);
  mat2 blendRot=Rot(radians(uBlendAngle));
  float blendX=(tuv*blendRot).x;
  float edge0=-0.3-b-s;
  float edge1=0.2-b+s;
  float v0=0.5-b+s;
  float v1=-0.3-b-s;
  vec3 layer1=mix(colC,colB,smoothstep(edge0,edge1,blendX));
  vec3 layer2=mix(colB,colA,smoothstep(edge0,edge1,blendX));
  vec3 col=mix(layer1,layer2,smoothstep(v0,v1,tuv.y));

  vec2 grainUv=uv*max(uGrainScale,0.001);
  if(uGrainAnimated>0.5){grainUv+=vec2(iTime*0.008);}
  float grain=fract(sin(dot(grainUv,vec2(12.9898,78.233)))*43758.5453);
  col+=(grain-0.5)*uGrainAmount;

  col=(col-0.5)*uContrast+0.5;
  float luma=dot(col,vec3(0.2126,0.7152,0.0722));
  col=mix(vec3(luma),col,uSaturation);
  col=pow(max(col,0.0),vec3(1.0/max(uGamma,0.001)));
  col=clamp(col,0.0,1.0);

  fragColor=vec4(col,1.0);
}
`

const MONTH_COLORS: [string, string, string][] = [
  ['#C8D6E5', '#576574', '#8395A7'], // Jan
  ['#5F27CD', '#C8B6E2', '#8395A7'], // Feb
  ['#A3CB38', '#F6E58D', '#7B8D50'], // Mar
  ['#B388EB', '#88D8B0', '#9B8FC2'], // Apr
  ['#FF6B81', '#55E6C1', '#D4A5A5'], // May
  ['#F9CA24', '#54A0FF', '#F0C987'], // Jun
  ['#FF6348', '#F0932B', '#E17055'], // Jul
  ['#E17055', '#00B894', '#D4804E'], // Aug
  ['#CD6133', '#6B8E23', '#A07548'], // Sep
  ['#B33939', '#DAA520', '#8B2500'], // Oct
  ['#4B4B4B', '#6B2D5B', '#3D3D3D'], // Nov
  ['#1B2838', '#C0C0C0', '#2C3E50'], // Dec
]

const Grainient = ({ month }: { month: number }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const monthRef = useRef(month)
  const targetRef = useRef([
    hexToRgb(MONTH_COLORS[month][0]),
    hexToRgb(MONTH_COLORS[month][1]),
    hexToRgb(MONTH_COLORS[month][2]),
  ])

  useEffect(() => {
    monthRef.current = month
    targetRef.current = [
      hexToRgb(MONTH_COLORS[month][0]),
      hexToRgb(MONTH_COLORS[month][1]),
      hexToRgb(MONTH_COLORS[month][2]),
    ]
  }, [month])

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const renderer = new Renderer({
      webgl: 2,
      alpha: true,
      antialias: false,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
    })

    const gl = renderer.gl
    const canvas = gl.canvas as HTMLCanvasElement
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    const geometry = new Triangle(gl)
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new Float32Array([1, 1]) },
        uTimeSpeed: { value: 0.25 },
        uColorBalance: { value: 0.0 },
        uWarpStrength: { value: 1.9 },
        uWarpFrequency: { value: 5.0 },
        uWarpSpeed: { value: 4.8 },
        uWarpAmplitude: { value: 30.0 },
        uBlendAngle: { value: -28.0 },
        uBlendSoftness: { value: 0.0 },
        uRotationAmount: { value: 500.0 },
        uNoiseScale: { value: 3.0 },
        uGrainAmount: { value: 0.15 },
        uGrainScale: { value: 5.2 },
        uGrainAnimated: { value: 1.0 },
        uContrast: { value: 1.5 },
        uGamma: { value: 1.9 },
        uSaturation: { value: 1.0 },
        uCenterOffset: { value: new Float32Array([0.03, -0.15]) },
        uZoom: { value: 1.1 },
        uColor1: { value: new Float32Array(hexToRgb(MONTH_COLORS[monthRef.current][0])) },
        uColor2: { value: new Float32Array(hexToRgb(MONTH_COLORS[monthRef.current][1])) },
        uColor3: { value: new Float32Array(hexToRgb(MONTH_COLORS[monthRef.current][2])) },
      },
    })

    const mesh = new Mesh(gl, { geometry, program })

    const setSize = () => {
      const width = Math.max(1, Math.floor(container.clientWidth))
      const height = Math.max(1, Math.floor(container.clientHeight))
      renderer.setSize(width, height)
      const res = program.uniforms.iResolution.value as Float32Array
      res[0] = gl.canvas.width
      res[1] = gl.canvas.height
    }

    const ro = new ResizeObserver(setSize)
    ro.observe(container)
    setSize()

    const LERP_SPEED = 0.03
    const colorUniforms = [
      program.uniforms.uColor1.value as Float32Array,
      program.uniforms.uColor2.value as Float32Array,
      program.uniforms.uColor3.value as Float32Array,
    ]

    let raf = 0
    const t0 = performance.now()
    const loop = (t: number) => {
      ;(program.uniforms.iTime as { value: number }).value = (t - t0) * 0.001

      const targets = targetRef.current
      for (let i = 0; i < 3; i++) {
        const cur = colorUniforms[i]
        const tgt = targets[i]
        cur[0] += (tgt[0] - cur[0]) * LERP_SPEED
        cur[1] += (tgt[1] - cur[1]) * LERP_SPEED
        cur[2] += (tgt[2] - cur[2]) * LERP_SPEED
      }

      renderer.render({ scene: mesh })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      container.removeChild(canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return <div ref={containerRef} className="fixed inset-0 -z-10" />
}

export default Grainient
