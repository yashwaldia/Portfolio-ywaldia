import * as THREE from 'three';
import { loadHeroSprite, loadCrowdSheetSprites } from './spriteExtractor';

const PAPER_COLOR = new THREE.Color('#ffffff');

const SPRITE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vWorldX;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldX = worldPos.x;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SPRITE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uFlipX;
  uniform float uMotionBlur;
  uniform float uDepthFade;
  uniform float uOpacity;
  uniform float uStageHalfWidth;
  uniform vec3 uPaperColor;

  varying vec2 vUv;
  varying float vWorldX;

  vec4 sampleSprite(vec2 uv) {
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      return vec4(uPaperColor, 0.0);
    }
    return texture2D(uMap, uv);
  }

  void main() {
    vec2 uv = vec2(uFlipX > 0.5 ? 1.0 - vUv.x : vUv.x, vUv.y);

    // Velocity-proportional 5-tap horizontal cinematic shutter blur for moving passersby
    vec4 color;
    if (uMotionBlur > 0.0005) {
      float blur = uMotionBlur;
      vec4 c0 = sampleSprite(uv);
      vec4 c1 = sampleSprite(uv + vec2(blur * 0.5, 0.0));
      vec4 c2 = sampleSprite(uv - vec2(blur * 0.5, 0.0));
      vec4 c3 = sampleSprite(uv + vec2(blur, 0.0));
      vec4 c4 = sampleSprite(uv - vec2(blur, 0.0));

      float w0 = 0.44;
      float w1 = 0.20;
      float w2 = 0.08;

      float alpha = c0.a * w0 + (c1.a + c2.a) * w1 + (c3.a + c4.a) * w2;
      vec3 premul =
        c0.rgb * c0.a * w0 +
        (c1.rgb * c1.a + c2.rgb * c2.a) * w1 +
        (c3.rgb * c3.a + c4.rgb * c4.a) * w2;

      vec3 rgb = alpha > 0.001 ? (premul / alpha) : uPaperColor;
      color = vec4(rgb, alpha);
    } else {
      color = sampleSprite(uv);
    }

    if (color.a < 0.04) discard;

    // Atmospheric depth softening toward paper tone for distant/fast walkers
    vec3 finalRgb = mix(color.rgb, uPaperColor, uDepthFade);

    // Smooth entry/exit fade near the horizontal stage edges
    float edgeDist = uStageHalfWidth - abs(vWorldX);
    float edgeAlpha = smoothstep(-0.3, 1.25, edgeDist);

    float finalAlpha = color.a * uOpacity * edgeAlpha;
    if (finalAlpha < 0.03) discard;

    gl_FragColor = vec4(finalRgb, finalAlpha);
  }
`;

function detectSoftwareWebGL() {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createShadowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(10, 10, 10, 0.22)');
  grad.addColorStop(0.55, 'rgba(10, 10, 10, 0.08)');
  grad.addColorStop(1, 'rgba(10, 10, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrosswalkTexture() {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Subtle architectural pedestrian crossing stripes receding in depth
  const stripeCount = 12;
  const stripeW = w / (stripeCount * 2);
  for (let i = 0; i < stripeCount; i++) {
    const x = i * stripeW * 2 + stripeW * 0.5;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(15, 15, 15, 0)');
    grad.addColorStop(0.25, 'rgba(15, 15, 15, 0.032)');
    grad.addColorStop(0.55, 'rgba(15, 15, 15, 0.048)');
    grad.addColorStop(0.85, 'rgba(15, 15, 15, 0.025)');
    grad.addColorStop(1, 'rgba(15, 15, 15, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, stripeW, h);
  }

  // Faint curb hairline at the horizon of the street
  const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
  lineGrad.addColorStop(0, 'rgba(15, 15, 15, 0)');
  lineGrad.addColorStop(0.2, 'rgba(15, 15, 15, 0.09)');
  lineGrad.addColorStop(0.8, 'rgba(15, 15, 15, 0.09)');
  lineGrad.addColorStop(1, 'rgba(15, 15, 15, 0)');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(0, h * 0.14, w, 2);
  ctx.fillRect(0, h * 0.86, w, 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a unit plane geometry whose origin is bottom-center (so y=0 sits flush on the street).
 */
function createGroundedPlaneGeometry() {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  return geo;
}

function createSpriteMaterial(texture, { flipX = false, depthFade = 0, opacity = 1, stageHalfWidth = 9.5 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uFlipX: { value: flipX ? 1.0 : 0.0 },
      uMotionBlur: { value: 0.0 },
      uDepthFade: { value: depthFade },
      uOpacity: { value: opacity },
      uStageHalfWidth: { value: stageHalfWidth },
      uPaperColor: { value: PAPER_COLOR.clone() },
    },
    vertexShader: SPRITE_VERTEX_SHADER,
    fragmentShader: SPRITE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.FrontSide,
  });
}

// 3 curated street-crossing depth lanes:
// Back lane (receding depth), Mid lane (flowing directly behind Yash), Foreground lane (dramatic passersby in front)
const LANE_CONFIGS = [
  // Far background commuters
  { lane: 'back', zMin: -2.6, zMax: -1.35, count: 11, speedMin: 0.65, speedMax: 1.15, heightMin: 2.08, heightMax: 2.30, depthFade: 0.30, opacity: 0.90, blurScale: 0.005 },
  // Mid-ground pedestrians passing directly behind Yash
  { lane: 'mid',  zMin: -1.15, zMax: -0.35, count: 11, speedMin: 0.95, speedMax: 1.55, heightMin: 2.16, heightMax: 2.38, depthFade: 0.10, opacity: 0.97, blurScale: 0.008 },
  // Close foreground passersby sweeping across the lower lens
  { lane: 'front', zMin: 0.72, zMax: 1.48, count: 6, speedMin: 1.45, speedMax: 2.25, heightMin: 2.18, heightMax: 2.42, depthFade: 0.03, opacity: 0.99, blurScale: 0.014 },
];

export class CrowdWebGLStage {
  constructor(container, { heroSrc, crowdSheets, onReady, onError }) {
    this.container = container;
    this.heroSrc = heroSrc;
    this.crowdSheets = crowdSheets;
    this.onReady = onReady;
    this.onError = onError;

    this.disposed = false;
    this.paused = false;
    this.visible = true;
    this.speedMultiplier = 1.0;
    this.targetSpeedMultiplier = 1.0;

    this.pointerTarget = { x: 0, y: 0 };
    this.pointerSmooth = { x: 0, y: 0 };

    this.frameId = 0;
    this.lastTime = 0;
    this.elapsed = 0;
    this.stageHalfWidth = 7.8;

    this.textures = [];
    this.materials = [];
    this.geometries = [];
    this.walkers = [];
    this.heroMesh = null;
    this.heroShadow = null;

    this.isSoftwareGl = detectSoftwareWebGL();
    this._init();
  }

  async _init() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      this.onError?.(err);
      return;
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(PAPER_COLOR, 1);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';

    this.container.appendChild(this.renderer.domElement);

    this._onContextLost = (e) => {
      e.preventDefault();
      this._stopLoop();
    };
    this._onContextRestored = () => {
      this._startLoop();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', this._onContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this._onContextRestored, false);

    this.scene = new THREE.Scene();
    this.scene.background = PAPER_COLOR.clone();

    this.camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 50);
    this.baseCameraPos = new THREE.Vector3(0, 1.38, 5.55);
    this.cameraTarget = new THREE.Vector3(0, 1.28, 0);
    this.camera.position.copy(this.baseCameraPos);
    this.camera.lookAt(this.cameraTarget);

    this._updateStageMetrics(width, height);

    // Reusable geometries
    this.spriteGeo = createGroundedPlaneGeometry();
    this.shadowGeo = new THREE.PlaneGeometry(1, 1);
    this.shadowGeo.rotateX(-Math.PI / 2);
    this.floorGeo = new THREE.PlaneGeometry(28, 10);
    this.floorGeo.rotateX(-Math.PI / 2);
    this.geometries.push(this.spriteGeo, this.shadowGeo, this.floorGeo);

    // Street crosswalk floor
    const crosswalkTex = createCrosswalkTexture();
    const shadowTex = createShadowTexture();
    this.textures.push(crosswalkTex, shadowTex);

    const floorMat = new THREE.MeshBasicMaterial({
      map: crosswalkTex,
      transparent: true,
      depthWrite: false,
    });
    this.materials.push(floorMat);
    const floorMesh = new THREE.Mesh(this.floorGeo, floorMat);
    floorMesh.position.set(0, 0, -0.5);
    floorMesh.renderOrder = -100;
    this.scene.add(floorMesh);

    this.shadowTexture = shadowTex;

    // Load and slice sprite assets
    const maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    try {
      const [heroSprite, ...sheetArrays] = await Promise.all([
        loadHeroSprite(this.heroSrc, maxAnisotropy),
        ...this.crowdSheets.map((src) => loadCrowdSheetSprites(src, maxAnisotropy)),
      ]);

      if (this.disposed) return;

      const crowdSprites = sheetArrays.flat();
      this.textures.push(heroSprite.texture, ...crowdSprites.map((s) => s.texture));

      this._buildHero(heroSprite);
      this._buildCrowd(crowdSprites);

      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }

      this._bindEvents();
      this.onReady?.();

      // Render first frame immediately so scene is visible even if paused
      this._renderScene(0);
      this._startLoop();
    } catch (err) {
      if (!this.disposed) {
        this.onError?.(err);
      }
    }
  }

  _updateStageMetrics(width, height) {
    const aspect = width / Math.max(1, height);
    // Pull camera back slightly on narrow mobile screens so Yash + side traffic stay well framed
    this.baseCameraPos.z =
      aspect < 1.35
        ? THREE.MathUtils.lerp(6.25, 5.55, Math.max(0, (aspect - 0.7) / 0.65))
        : 5.55;

    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfHAtZero = Math.tan(vFovRad / 2) * this.baseCameraPos.z;
    const halfWAtZero = halfHAtZero * aspect;
    // Allow walkers to spawn comfortably outside the widest visible frustum
    this.stageHalfWidth = Math.max(4.6, halfWAtZero + 1.9);
  }

  _buildHero(heroSprite) {
    const heroHeight = 2.38;
    const heroWidth = heroHeight * heroSprite.aspect;

    const mat = createSpriteMaterial(heroSprite.texture, {
      flipX: false,
      depthFade: 0.0,
      opacity: 1.0,
      stageHalfWidth: this.stageHalfWidth,
    });
    this.materials.push(mat);

    const mesh = new THREE.Mesh(this.spriteGeo, mat);
    mesh.scale.set(heroWidth, heroHeight, 1);
    mesh.position.set(0, 0, 0);
    mesh.renderOrder = 0;
    this.scene.add(mesh);

    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTexture,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    this.materials.push(shadowMat);
    const shadow = new THREE.Mesh(this.shadowGeo, shadowMat);
    shadow.scale.set(heroWidth * 1.15, 0.45, 1);
    shadow.position.set(0, 0.01, 0);
    shadow.renderOrder = -50;
    this.scene.add(shadow);

    this.heroMesh = mesh;
    this.heroBaseScale = { x: heroWidth, y: heroHeight };
    this.heroShadow = shadow;
  }

  _buildCrowd(crowdSprites) {
    let spriteCursor = 0;

    for (const cfg of LANE_CONFIGS) {
      for (let i = 0; i < cfg.count; i++) {
        const sprite = crowdSprites[spriteCursor % crowdSprites.length];
        spriteCursor++;

        const dir = i % 2 === 0 ? 1 : -1;
        const tLane = cfg.count > 1 ? i / (cfg.count - 1) : 0.5;
        const z = THREE.MathUtils.lerp(cfg.zMin, cfg.zMax, tLane) + (Math.random() - 0.5) * 0.14;
        const height = THREE.MathUtils.lerp(cfg.heightMin, cfg.heightMax, Math.random());
        const width = height * sprite.aspect;
        const speed = THREE.MathUtils.lerp(cfg.speedMin, cfg.speedMax, Math.random());

        // Distribute evenly across the stage width so the very first frame looks alive and cinematic,
        // while keeping the immediate foreground center clear on initial arrival so Yash is never hidden at frame 0.
        let x = THREE.MathUtils.lerp(-this.stageHalfWidth * 0.95, this.stageHalfWidth * 0.95, (i + Math.random() * 0.55) / cfg.count);
        if (cfg.lane === 'front' && Math.abs(x) < 1.65) {
          x = x < 0 ? -1.9 - Math.random() * 1.4 : 1.9 + Math.random() * 1.4;
        }

        const mat = createSpriteMaterial(sprite.texture, {
          flipX: dir < 0,
          depthFade: cfg.depthFade,
          opacity: cfg.opacity,
          stageHalfWidth: this.stageHalfWidth,
        });
        this.materials.push(mat);

        const mesh = new THREE.Mesh(this.spriteGeo, mat);
        mesh.scale.set(width, height, 1);
        mesh.position.set(x, 0, z);
        // Back-to-front render order keyed tightly to Z depth (Yash sits at z=0 -> renderOrder=0)
        mesh.renderOrder = Math.round(z * 100);
        this.scene.add(mesh);

        const shadowMat = new THREE.MeshBasicMaterial({
          map: this.shadowTexture,
          transparent: true,
          opacity: (1 - cfg.depthFade) * 0.72,
          depthWrite: false,
        });
        this.materials.push(shadowMat);
        const shadow = new THREE.Mesh(this.shadowGeo, shadowMat);
        shadow.scale.set(width * 0.95, 0.36, 1);
        shadow.position.set(x, 0.01, z);
        shadow.renderOrder = -60 + Math.round(z * 4);
        this.scene.add(shadow);

        this.walkers.push({
          lane: cfg.lane,
          mesh,
          shadow,
          material: mat,
          dir,
          z,
          x,
          baseWidth: width,
          baseHeight: height,
          speed,
          blurScale: cfg.blurScale,
          strideFreq: 4.8 + speed * 2.1,
          phase: Math.random() * Math.PI * 2,
          bounceAmp: 0.036 + Math.random() * 0.02,
          swayAmp: 0.016 + Math.random() * 0.012,
        });
      }
    }
  }

  _bindEvents() {
    this._onResize = () => {
      if (this.disposed || !this.renderer) return;
      const w = Math.max(1, this.container.clientWidth);
      const h = Math.max(1, this.container.clientHeight);
      this.camera.aspect = w / h;
      this._updateStageMetrics(w, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);

      for (const walker of this.walkers) {
        walker.material.uniforms.uStageHalfWidth.value = this.stageHalfWidth;
      }
      if (this.heroMesh) {
        this.heroMesh.material.uniforms.uStageHalfWidth.value = this.stageHalfWidth;
      }
      if (this.paused) {
        this._renderScene(0);
      }
    };

    this._onPointerMove = (e) => {
      const rect = this.container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      this.pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      this.pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    this._onPointerLeave = () => {
      this.pointerTarget.x = 0;
      this.pointerTarget.y = 0;
    };

    this._resizeObserver = new ResizeObserver(this._onResize);
    this._resizeObserver.observe(this.container);
    this.container.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.container.addEventListener('pointerleave', this._onPointerLeave, { passive: true });

    // Pause automatically when scrolled offscreen
    this._intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        this.visible = Boolean(entry?.isIntersecting);
        if (this.visible && !this.paused) {
          this.lastTime = performance.now();
          this._startLoop();
        } else {
          this._stopLoop();
        }
      },
      { rootMargin: '120px' }
    );
    this._intersectionObserver.observe(this.container);
  }

  setPaused(paused) {
    this.paused = paused;
    if (paused) {
      this._stopLoop();
      this._renderScene(0);
    } else if (this.visible) {
      this.lastTime = performance.now();
      this._startLoop();
    }
  }

  setPace(pace) {
    this.targetSpeedMultiplier = pace === 'rush' ? 1.7 : 0.72;
  }

  _afterDraw(cb) {
    const gl = this.renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  _startLoop() {
    if (this.disposed || this.paused || !this.visible || this.frameId) return;
    this.lastTime = performance.now();

    const tick = () => {
      this.frameId = 0;
      if (this.disposed || this.paused || !this.visible) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      this._renderScene(dt);

      if (this.isSoftwareGl) {
        this._afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    this.frameId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (!this.frameId) return;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.frameId = 0;
  }

  _renderScene(dt) {
    if (this.disposed || !this.renderer) return;

    this.elapsed += dt;

    // Smooth pace interpolation
    this.speedMultiplier = THREE.MathUtils.damp(
      this.speedMultiplier,
      this.targetSpeedMultiplier,
      4.5,
      dt || 0.016
    );

    // Smooth camera parallax toward mouse cursor
    this.pointerSmooth.x = THREE.MathUtils.damp(this.pointerSmooth.x, this.pointerTarget.x, 4.0, dt || 0.016);
    this.pointerSmooth.y = THREE.MathUtils.damp(this.pointerSmooth.y, this.pointerTarget.y, 4.0, dt || 0.016);

    this.camera.position.x = this.baseCameraPos.x + this.pointerSmooth.x * 0.42;
    this.camera.position.y = this.baseCameraPos.y - this.pointerSmooth.y * 0.12;
    this.camera.position.z = this.baseCameraPos.z;
    this.camera.lookAt(
      this.cameraTarget.x + this.pointerSmooth.x * 0.08,
      this.cameraTarget.y - this.pointerSmooth.y * 0.04,
      0
    );

    // Central hero stillness: gentle natural breath + subtle gaze following viewer
    if (this.heroMesh) {
      const breath = 1 + Math.sin(this.elapsed * 1.65) * 0.0055;
      this.heroMesh.scale.set(this.heroBaseScale.x, this.heroBaseScale.y * breath, 1);
      // Subtle turn so Yash stays locked on the viewer as camera shifts
      this.heroMesh.rotation.y = THREE.MathUtils.damp(
        this.heroMesh.rotation.y,
        this.pointerSmooth.x * 0.085,
        5.0,
        dt || 0.016
      );
      this.heroMesh.rotation.z = THREE.MathUtils.damp(
        this.heroMesh.rotation.z,
        -this.pointerSmooth.x * 0.012,
        5.0,
        dt || 0.016
      );
    }

    // Update walking pedestrians across all 3 depth planes
    const wrapLimit = this.stageHalfWidth + 1.1;

    for (let i = 0; i < this.walkers.length; i++) {
      const w = this.walkers[i];
      const effSpeed = w.speed * this.speedMultiplier;

      if (dt > 0) {
        w.phase += dt * w.strideFreq * (0.45 + 0.55 * this.speedMultiplier);
        // Subtle step-surge kinematics (humans move slightly faster mid-stride)
        const strideMod = 1 + Math.cos(w.phase * 2) * 0.09;
        w.x += w.dir * effSpeed * strideMod * dt;

        // Wrap seamlessly around the stage edges
        if (w.dir > 0 && w.x > wrapLimit) {
          w.x = -wrapLimit - Math.random() * 1.8;
        } else if (w.dir < 0 && w.x < -wrapLimit) {
          w.x = wrapLimit + Math.random() * 1.8;
        }
      }

      const stepBounce = Math.abs(Math.sin(w.phase)) * w.bounceAmp;
      const sway = Math.sin(w.phase) * w.swayAmp;

      w.mesh.position.set(w.x, stepBounce, w.z);
      w.mesh.rotation.z = sway - w.dir * 0.012 * this.speedMultiplier;

      // Keep shadow grounded on street directly beneath walker
      w.shadow.position.set(w.x, 0.01, w.z);
      const shadowScale = 1 - stepBounce * 2.2;
      w.shadow.scale.set(w.baseWidth * 0.92 * shadowScale, 0.35 * shadowScale, 1);

      // Update motion-blur uniform (zero when paused so frozen frames stay crisp!)
      w.material.uniforms.uMotionBlur.value = this.paused
        ? 0.0
        : Math.min(0.036, effSpeed * w.blurScale);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this._stopLoop();

    this._resizeObserver?.disconnect();
    this._intersectionObserver?.disconnect();
    if (this._onPointerMove) {
      this.container.removeEventListener('pointermove', this._onPointerMove);
    }
    if (this._onPointerLeave) {
      this.container.removeEventListener('pointerleave', this._onPointerLeave);
    }

    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this._onContextLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', this._onContextRestored);
      this.renderer.domElement.remove();
    }

    for (const tex of this.textures) tex.dispose();
    for (const mat of this.materials) mat.dispose();
    for (const geo of this.geometries) geo.dispose();

    this.renderer?.dispose();
    this.textures = [];
    this.materials = [];
    this.geometries = [];
    this.walkers = [];
  }
}
