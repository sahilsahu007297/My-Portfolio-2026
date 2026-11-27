import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uAspect;
  uniform float uAerial;
  uniform float uOverhead;
  uniform vec3 uView;
  uniform vec4 uShipRect;
  uniform sampler2D uShipTexture;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(cell), hash(cell + vec2(1, 0)), f.x),
      mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), f.x), f.y);
  }
  float turbulence(vec2 p) {
    return noise(p) * 0.55 + noise(p * 2.1 + 14.3) * 0.3 + noise(p * 4.3) * 0.15;
  }
  float segmentDistance(vec2 p, vec2 a, vec2 b) {
    vec2 line = b - a;
    return length(p - a - line * clamp(dot(p - a, line) / dot(line, line), 0.0, 1.0));
  }

  // A directional wave spectrum. Short waves ride on the longer swells.
  vec3 surface(vec2 point, float detail) {
    point *= mix(1.0, 1.3, uAerial);
    point.x -= uTime * 0.42 * (1.0 - uAerial);
    vec2 current = vec2(uTime * 0.045, -uTime * 0.06);
    point += (vec2(noise(point * 0.16 + current), noise(point * 0.13 - current + 17.4)) - 0.5) * 0.7;
    float height = 0.0;
    vec2 slope = vec2(0.0);
    float frequency = 0.32;
    float amplitude = mix(0.58, 0.73, uOverhead);
    float angle = 0.4;
    for (int i = 0; i < 11; i++) {
      vec2 direction = vec2(cos(angle), sin(angle));
      // Deep-water dispersion: longer waves travel faster than capillary ripples.
      float phase = dot(direction, point) * frequency
        + uTime * sqrt(frequency * 9.81) * 0.52 + float(i) * 17.13;
      float crest = exp(sin(phase) - 1.0);
      float attenuation = 1.0 - smoothstep(detail, detail * 2.0, frequency);
      height += crest * amplitude * attenuation;
      vec2 derivative = direction * frequency * cos(phase) * crest;
      slope += derivative * amplitude * attenuation;
      point -= direction * crest * amplitude * 0.67;
      frequency *= 1.68;
      amplitude *= 0.48;
      angle += 2.39996 + sin(float(i) * 1.7) * 0.35;
    }
    return vec3(height, slope);
  }

  vec3 sky(vec3 direction) {
    float elevation = pow(clamp(direction.y, 0.0, 1.0), 0.45);
    vec3 color = mix(vec3(0.78, 0.84, 0.85), vec3(0.22, 0.40, 0.55), elevation);
    float clouds = turbulence(direction.xz / max(0.2, direction.y) * 1.5);
    return mix(color, vec3(0.86, 0.87, 0.84), smoothstep(0.5, 0.82, clouds) * 0.3);
  }

  void main() {
    vec2 screen = vec2((vUv.x - 0.5) * uAspect, 1.0 - vUv.y);
    vec3 origin = vec3(0.0, 6.0, 0.0);
    vec3 ray = normalize(vec3(screen.x * 0.72, -0.012 - screen.y * 0.8, -1.3));
    if (uAerial > 0.5) {
      origin = vec3(uView.x * 0.03, 28.0 / uView.z, uView.y * 0.03);
      ray = normalize(vec3(screen.x * 0.92, -1.1, (screen.y - 0.5) * 0.83 - mix(0.4,0.0,uOverhead)));
    }
    float distanceToWater = -origin.y / ray.y;
    vec3 point = origin + ray * distanceToWater;
    point.x += uTime * uOverhead * 3.6;
    float detail = mix(clamp(72.0 / (1.0 + distanceToWater * 0.065), 0.8, 72.0), 48.0, uAerial);
    // Filter waves smaller than a screen pixel to prevent distant specular shimmer.
    float footprint = max(length(dFdx(point.xz)), length(dFdy(point.xz)));
    detail = min(detail, 1.25 / max(0.001, footprint) / mix(1.0, 1.3, uAerial));
    for (int i = 0; i < 2; i++) {
      float height = surface(point.xz, detail).x;
      distanceToWater = (height - origin.y) / ray.y;
      point = origin + ray * distanceToWater;
      point.x += uTime * uOverhead * 3.6;
    }
    vec3 wave = surface(point.xz, detail);
    vec2 ripplePoint=point.xz*3.7+vec2(uTime*.3,-uTime*.2);
    vec2 ripple=vec2(noise(ripplePoint+vec2(.08,0.0))-noise(ripplePoint-vec2(.08,0.0)),noise(ripplePoint+vec2(0.0,.08))-noise(ripplePoint-vec2(0.0,.08)));
    vec3 normal = normalize(vec3(-wave.y+ripple.x*.8, 1.0, -wave.z+ripple.y*.8));
    vec3 reflected = reflect(ray, normal);
    float facing = clamp(dot(normal, -ray), 0.0, 1.0);
    float fresnel = 0.025 + 0.975 * pow(1.0 - facing, 5.0);
    vec3 sun = normalize(vec3(0.6 * uAerial, 0.38, -0.75));
    float light = max(dot(normal, sun), 0.0);
    vec3 deep = mix(vec3(0.012, 0.105, 0.15), vec3(0.018, 0.13, 0.18), uAerial);
    vec3 body = deep + vec3(0.012, 0.085, 0.105) * light;
    float transmission = pow(max(dot(-ray, sun), 0.0), 3.0) * wave.x;
    body += vec3(0.018, 0.10, 0.085) * transmission;
    vec3 color = mix(body, sky(reflected), max(fresnel * 0.85, uOverhead * 0.16));
    float sparkle = pow(max(dot(reflected, sun), 0.0), 240.0);
    float sheen = pow(max(dot(reflected, sun), 0.0), 12.0);
    float glintWidth = mix(.045, .09, screen.y);
    float offsetFromSun = (vUv.x - .496) / glintWidth;
    float sunPath = mix(exp(-offsetFromSun * offsetFromSun), 1.0, uAerial);
    color += vec3(1.0, 0.88, 0.68) * (sparkle * 1.1 + sheen * 0.08) * sunPath;
    float horizon = exp(-distanceToWater * 0.006);
    color = mix(vec3(0.53, 0.68, 0.75), color, mix(horizon, 1.0, uAerial));

    vec2 shipUv = (vec2(vUv.x, 1.0 - vUv.y) - uShipRect.xy) / uShipRect.zw;
    if (uAerial < 0.5) {
      // Reflect the actual transparent vessel, distorted by the live surface normals.
      vec2 reflectionUv = vec2(shipUv.x, 1.66 - shipUv.y);
      reflectionUv += normal.xz * vec2(0.008, 0.012);
      vec4 reflection = texture2D(uShipTexture, vec2(reflectionUv.x, 1.0 - reflectionUv.y));
      float reflectionMask = step(0.83, shipUv.y) * (1.0 - smoothstep(0.84, 1.09, shipUv.y));
      color = mix(color, reflection.rgb * 0.65, reflection.a * reflectionMask * 0.32);
    }

    // The hull coordinates follow the image's camera transform, keeping froth attached.
    vec2 p = shipUv * vec2(1.777, 1.0);
    vec2 stern = mix(vec2(0.155 * 1.777, 0.83), vec2(0.17 * 1.777, 0.785), uAerial);
    vec2 bow = mix(vec2(0.84 * 1.777, 0.83), vec2(0.927 * 1.777, 0.17), uAerial);
    vec2 middle = mix(mix(stern, bow, 0.5), vec2(0.65 * 1.777, 0.49), uAerial);
    if (uOverhead > .5) {
      stern=vec2(.025*1.777,.55);
      bow=vec2(.985*1.777,.545);
      middle=vec2(.71*1.777,.755);
    }
    float edge = min(segmentDistance(p, stern, middle), segmentDistance(p, middle, bow));
    if(uOverhead>.5){
      edge=min(edge,segmentDistance(p,vec2(.02*1.777,.72),middle));
      edge=min(edge,segmentDistance(p,vec2(.02*1.777,.34),vec2(.72*1.777,.34)));
      edge=min(edge,segmentDistance(p,vec2(.72*1.777,.34),bow));
    }
    vec2 heading = normalize(bow - stern);
    vec2 behind = p - stern;
    float along = -dot(behind, heading);
    float across = abs(dot(behind, vec2(-heading.y, heading.x)));
    float churn = turbulence(p * 170.0 + vec2(uTime * 15.0, -uTime * 2.0));
    float bubbles = smoothstep(0.38, 0.75, churn);
    float hullFoam = exp(-edge * edge / mix(0.000065,0.00018,uOverhead)) * bubbles;
    float kelvin = abs(across - along * 0.34);
    float wake = exp(-kelvin * kelvin / (0.0002 + max(along, 0.0) * 0.004));
    wake *= smoothstep(0.0, 0.03, along) * exp(-max(along, 0.0) * 2.2) * bubbles;
    float bowFoam = exp(-length(p - bow) * 80.0) * bubbles;
    float sternChurn=exp(-along*along/0.15-across*across/(.006+max(along,0.0)*.08))*step(0.0,along)*bubbles;
    float foam = clamp(hullFoam * 0.7 + wake * 0.6 + bowFoam+sternChurn*uOverhead*.65, 0.0, 0.8);
    if (uOverhead > .5) {
      float crestFoam = smoothstep(.28, .62, wave.y + .38 * wave.z) * bubbles;
      float washBand = sin(along * 75.0 - across * 110.0 - uTime * 2.6);
      float wakeLines = wake * (.58 + .42 * washBand);
      foam = clamp(foam + crestFoam * .34 + wakeLines * .48 + sternChurn * .28, 0.0, .94);
    }
    if (uAerial < .5) {
      // Break up the wash along the same moving crests that reflect the sky.
      float crest = smoothstep(-.12, .30, normal.z + .12 * churn);
      float wash = hullFoam * .48 + wake * .56 + bowFoam + sternChurn * .25;
      foam = clamp(wash * (.28 + .72 * crest), 0.0, .76);
      foam *= smoothstep(.818,.83,shipUv.y) * (1.0-smoothstep(.855,.895,shipUv.y));
      color += vec3(1.0,.67,.28) * sparkle * sunPath * .45 * smoothstep(.83,.86,shipUv.y);
    }
    color = mix(color, vec3(0.85, 0.92, 0.92), foam);
    color = pow(color, vec3(0.78));
    gl_FragColor = vec4(color, 1.0);
  }
`;

export default function Ocean({
  aerial = false,
  overhead = false,
  paused = false,
  view,
  vessel,
}) {
  const host = useRef(null);
  const pausedRef = useRef(paused);
  const wake = useRef(null);
  useEffect(() => {
    pausedRef.current = paused;
    wake.current?.();
  }, [paused]);

  useEffect(() => {
    const element = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "low-power",
      });
    } catch {
      element.dataset.fallback = "true";
      return;
    }
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, innerWidth < 700 ? 0.7 : 0.8),
    );
    element.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");
    const uniforms = {
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uAerial: { value: aerial ? 1 : 0 },
      uOverhead: { value: overhead ? 1 : 0 },
      uView: { value: new THREE.Vector3(0, 0, 1) },
      uShipRect: { value: new THREE.Vector4(0, 0, 1, 1) },
      uShipTexture: { value: null },
    };
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
    });
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(geometry, material));
    const camera = new THREE.Camera();
    let frame = 0;
    let previous = 0;
    let visible = false;
    let lost = false;
    let dirty = true;
    const shipTexture = new THREE.TextureLoader().load(
      "/assets/hero-ship.png",
      () => {
        dirty = true;
        resume();
      },
    );
    uniforms.uShipTexture.value = shipTexture;

    function render(now) {
      frame = 0;
      if (!visible || document.hidden || lost) return;
      if (now - previous < 1000 / 32) {
        frame = requestAnimationFrame(render);
        return;
      }
      const elapsed = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      if (!pausedRef.current) {
        uniforms.uTime.value += elapsed;
        dirty = true;
      }
      if (view?.current) {
        const [x, y, zoom] = view.current;
        const previousView = uniforms.uView.value;
        dirty ||=
          previousView.x !== x ||
          previousView.y !== y ||
          previousView.z !== zoom;
        previousView.set(x, y, zoom);
      }
      if (vessel?.current) {
        const image = vessel.current.getBoundingClientRect();
        const water = element.getBoundingClientRect();
        const bounds = uniforms.uShipRect.value;
        const x = (image.left - water.left) / water.width;
        const y = (image.top - water.top) / water.height;
        const width = image.width / water.width;
        const height = image.height / water.height;
        dirty ||=
          bounds.x !== x ||
          bounds.y !== y ||
          bounds.z !== width ||
          bounds.w !== height;
        bounds.set(x, y, width, height);
      }
      if (dirty) renderer.render(scene, camera);
      dirty = false;
      if (!pausedRef.current) frame = requestAnimationFrame(render);
    }
    function resume() {
      cancelAnimationFrame(frame);
      previous = performance.now();
      frame = requestAnimationFrame(render);
    }
    wake.current = resume;
    const resize = new ResizeObserver(() => {
      renderer.setSize(element.clientWidth, element.clientHeight);
      uniforms.uAspect.value =
        element.clientWidth / Math.max(1, element.clientHeight);
      dirty = true;
      resume();
    });
    resize.observe(element);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    visibility.observe(element);
    function contextLost(event) {
      event.preventDefault();
      lost = true;
      element.dataset.fallback = "true";
      cancelAnimationFrame(frame);
    }
    function contextRestored() {
      lost = false;
      dirty = true;
      delete element.dataset.fallback;
      resume();
    }
    renderer.domElement.addEventListener("webglcontextlost", contextLost);
    renderer.domElement.addEventListener(
      "webglcontextrestored",
      contextRestored,
    );
    document.addEventListener("visibilitychange", resume);
    return () => {
      cancelAnimationFrame(frame);
      wake.current = null;
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", resume);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      renderer.domElement.removeEventListener(
        "webglcontextrestored",
        contextRestored,
      );
      geometry.dispose();
      material.dispose();
      shipTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [aerial, overhead, view, vessel]);

  return (
    <div
      ref={host}
      className={`ocean-canvas ${aerial ? "ocean-aerial" : "ocean-horizon"}`}
      aria-hidden="true"
    />
  );
}
