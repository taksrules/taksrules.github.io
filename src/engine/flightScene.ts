import * as THREE from 'three';

export type SuitTheme = 'arc' | 'stealth';

export interface FlightSnapshot {
  headingDeg: number;
  altitudeFt: number;
  mach: number;
  pitchNorm: number;
  yawNorm: number;
  boosting: boolean;
}

const THEME_PALETTES: Record<
  SuitTheme,
  {
    bg: number;
    fog: number;
    horizon: number;
    accent: number;
    warm: number;
    buildingBase: number;
    windowPrimary: string;
    windowWarm: string;
  }
> = {
  arc: {
    bg: 0x040811,
    fog: 0x050b16,
    horizon: 0x0f3b54,
    accent: 0x38e8ff,
    warm: 0xffb74d,
    buildingBase: 0x0a1322,
    windowPrimary: '#38e8ff',
    windowWarm: '#ffb74d'
  },
  stealth: {
    bg: 0x050609,
    fog: 0x07090e,
    horizon: 0x262118,
    accent: 0xe8c568,
    warm: 0x7dd3fc,
    buildingBase: 0x0c0e14,
    windowPrimary: '#e8c568',
    windowWarm: '#9fb3c8'
  }
};

function createWindowTexture(primaryColor: string, warmColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cols = 8;
    const rows = 28;
    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;

    for (let r = 1; r < rows - 1; r += 1) {
      for (let c = 1; c < cols - 1; c += 1) {
        const seed = Math.sin(r * 127.1 + c * 311.7) * 43758.5453;
        const frac = seed - Math.floor(seed);
        if (frac > 0.74) {
          ctx.fillStyle = frac > 0.92 ? warmColor : primaryColor;
          ctx.globalAlpha = 0.25 + (frac - 0.74) * 2.2;
          ctx.fillRect(c * cellW + 3, r * cellH + 2, cellW - 6, cellH - 4);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * First-person nocturnal flight engine:
 * Gliding above an atmospheric Gotham-style city canyon with Iron Man telemetry hooks.
 */
export class NightFlightScene {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private rafId = 0;
  private clock = new THREE.Clock();

  private cityGroup = new THREE.Group();
  private buildingMesh: THREE.InstancedMesh | null = null;
  private buildingMat: THREE.MeshStandardMaterial | null = null;
  private beaconMesh: THREE.InstancedMesh | null = null;
  private beaconMat: THREE.MeshBasicMaterial | null = null;
  private gridHelper: THREE.GridHelper | null = null;
  private horizonMesh: THREE.Mesh | null = null;
  private horizonMat: THREE.MeshBasicMaterial | null = null;
  private windPoints: THREE.Points | null = null;
  private windMat: THREE.PointsMaterial | null = null;
  private starMat: THREE.PointsMaterial | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private rimLight: THREE.PointLight | null = null;

  private pointerX = 0;
  private pointerY = 0;
  private smoothX = 0;
  private smoothY = 0;
  private scrollRatio = 0;
  private boosting = false;
  private currentSpeed = 28;
  private reducedMotion = false;
  private onTelemetry?: (snapshot: FlightSnapshot) => void;

  private readonly cityDepth = 420;
  private readonly buildingCount = 240;
  private buildingData: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];

  constructor(canvas: HTMLCanvasElement, initialTheme: SuitTheme, onTelemetry?: (s: FlightSnapshot) => void) {
    this.onTelemetry = onTelemetry;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.5, 520);
    this.camera.position.set(0, 34, 0);

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
    } catch {
      // WebGL unavailable — gracefully skip 3D rendering while keeping CSS HUD active
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.buildWorld(initialTheme);
    this.bindEvents();
    this.animate();
  }

  public setTheme(theme: SuitTheme): void {
    const p = THEME_PALETTES[theme];
    this.scene.background = new THREE.Color(p.bg);
    this.scene.fog = new THREE.FogExp2(p.fog, 0.0068);

    if (this.buildingMat) {
      const tex = createWindowTexture(p.windowPrimary, p.windowWarm);
      this.buildingMat.color.setHex(p.buildingBase);
      this.buildingMat.emissive.setHex(0xffffff);
      this.buildingMat.emissiveMap?.dispose();
      this.buildingMat.emissiveMap = tex;
      this.buildingMat.emissiveIntensity = 0.72;
      this.buildingMat.needsUpdate = true;
    }

    if (this.beaconMat) {
      this.beaconMat.color.setHex(p.warm);
    }

    if (this.horizonMat) {
      this.horizonMat.color.setHex(p.horizon);
    }

    if (this.windMat) {
      this.windMat.color.setHex(p.accent);
    }

    if (this.starMat) {
      this.starMat.color.setHex(p.accent);
    }

    if (this.keyLight) {
      this.keyLight.color.setHex(p.accent);
    }

    if (this.rimLight) {
      this.rimLight.color.setHex(p.warm);
    }

    if (this.gridHelper) {
      this.scene.remove(this.gridHelper);
      this.gridHelper.geometry.dispose();
      this.gridHelper = new THREE.GridHelper(380, 44, p.accent, p.horizon);
      this.gridHelper.position.set(0, -14, -140);
      const mats = Array.isArray(this.gridHelper.material)
        ? this.gridHelper.material
        : [this.gridHelper.material];
      mats.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.14;
      });
      this.scene.add(this.gridHelper);
    }
  }

  public setBoosting(active: boolean): void {
    this.boosting = active;
    document.body.classList.toggle('is-boosting', active);
  }

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    this.renderer?.dispose();
  }

  private buildWorld(theme: SuitTheme): void {
    const p = THEME_PALETTES[theme];
    this.scene.background = new THREE.Color(p.bg);
    this.scene.fog = new THREE.FogExp2(p.fog, 0.0068);

    // Subtle moonlit nocturnal lighting
    const ambient = new THREE.AmbientLight(0x6b88a8, 0.55);
    this.scene.add(ambient);

    this.keyLight = new THREE.DirectionalLight(p.accent, 1.15);
    this.keyLight.position.set(-40, 120, -80);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.PointLight(p.warm, 2.2, 260);
    this.rimLight.position.set(0, 42, -190);
    this.scene.add(this.rimLight);

    // Distant atmospheric horizon glow band
    const horizonGeo = new THREE.PlaneGeometry(680, 140);
    this.horizonMat = new THREE.MeshBasicMaterial({
      color: p.horizon,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    this.horizonMesh = new THREE.Mesh(horizonGeo, this.horizonMat);
    this.horizonMesh.position.set(0, 14, -310);
    this.scene.add(this.horizonMesh);

    // Subtle tactical radar ground grid far beneath the city canyon
    this.gridHelper = new THREE.GridHelper(380, 44, p.accent, p.horizon);
    this.gridHelper.position.set(0, -14, -140);
    const gridMats = Array.isArray(this.gridHelper.material)
      ? this.gridHelper.material
      : [this.gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.14;
    });
    this.scene.add(this.gridHelper);

    // Procedural nocturnal cityscape (flanking a flight corridor down the center)
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const windowTex = createWindowTexture(p.windowPrimary, p.windowWarm);
    this.buildingMat = new THREE.MeshStandardMaterial({
      color: p.buildingBase,
      roughness: 0.65,
      metalness: 0.35,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: windowTex,
      emissiveIntensity: 0.72
    });

    this.buildingMesh = new THREE.InstancedMesh(boxGeo, this.buildingMat, this.buildingCount);
    const beaconGeo = new THREE.SphereGeometry(0.42, 6, 6);
    this.beaconMat = new THREE.MeshBasicMaterial({ color: p.warm });
    this.beaconMesh = new THREE.InstancedMesh(beaconGeo, this.beaconMat, this.buildingCount);

    for (let i = 0; i < this.buildingCount; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const laneOffset = 18 + Math.random() * 135;
      const x = side * laneOffset;
      const z = -Math.random() * this.cityDepth;
      const w = 7 + Math.random() * 15;
      const d = 7 + Math.random() * 15;
      const h = 16 + Math.pow(Math.random(), 1.35) * 86;
      this.buildingData.push({ x, z, w, h, d });
    }

    this.updateBuildings(0);
    this.cityGroup.add(this.buildingMesh);
    this.cityGroup.add(this.beaconMesh);
    this.scene.add(this.cityGroup);

    // High-altitude stars
    const starCount = 450;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      starPos[i * 3] = (Math.random() - 0.5) * 460;
      starPos[i * 3 + 1] = 48 + Math.random() * 150;
      starPos[i * 3 + 2] = -60 - Math.random() * 340;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({
      color: p.accent,
      size: 0.9,
      transparent: true,
      opacity: 0.55
    });
    this.scene.add(new THREE.Points(starGeo, this.starMat));

    // Streaming wind-streak particles passing around the helmet visor
    const windCount = 700;
    const windPos = new Float32Array(windCount * 3);
    for (let i = 0; i < windCount; i += 1) {
      windPos[i * 3] = (Math.random() - 0.5) * 160;
      windPos[i * 3 + 1] = 2 + Math.random() * 88;
      windPos[i * 3 + 2] = -Math.random() * 240;
    }
    const windGeo = new THREE.BufferGeometry();
    windGeo.setAttribute('position', new THREE.BufferAttribute(windPos, 3));
    this.windMat = new THREE.PointsMaterial({
      color: p.accent,
      size: 0.52,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.windPoints = new THREE.Points(windGeo, this.windMat);
    this.scene.add(this.windPoints);
  }

  private updateBuildings(forwardDelta: number): void {
    if (!this.buildingMesh || !this.beaconMesh) return;
    const dummy = new THREE.Object3D();
    const beaconDummy = new THREE.Object3D();

    for (let i = 0; i < this.buildingData.length; i += 1) {
      const b = this.buildingData[i];
      b.z += forwardDelta;
      if (b.z > 28) {
        b.z -= this.cityDepth;
      }

      dummy.position.set(b.x, b.h / 2 - 14, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      this.buildingMesh.setMatrixAt(i, dummy.matrix);

      beaconDummy.position.set(b.x, b.h - 13.2, b.z);
      beaconDummy.scale.setScalar(b.h > 64 ? 1 : 0.001);
      beaconDummy.updateMatrix();
      this.beaconMesh.setMatrixAt(i, beaconDummy.matrix);
    }

    this.buildingMesh.instanceMatrix.needsUpdate = true;
    this.beaconMesh.instanceMatrix.needsUpdate = true;
  }

  private bindEvents(): void {
    window.addEventListener('pointermove', (e) => {
      this.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    });

    window.addEventListener(
      'scroll',
      () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        this.scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      },
      { passive: true }
    );

    window.addEventListener('resize', () => {
      if (!this.renderer) return;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    });
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    if (!this.renderer || document.hidden) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);

    // Smooth pointer banking
    const lerpRate = 1 - Math.exp(-4.5 * dt);
    this.smoothX += (this.pointerX - this.smoothX) * lerpRate;
    this.smoothY += (this.pointerY - this.smoothY) * lerpRate;

    // Speed & FOV surge on Thruster Boost
    const targetSpeed = this.reducedMotion ? 4 : this.boosting ? 118 : 30;
    this.currentSpeed += (targetSpeed - this.currentSpeed) * (1 - Math.exp(-4 * dt));

    const targetFov = this.boosting ? 76 : 64;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-5 * dt));
      this.camera.updateProjectionMatrix();
    }

    // Glide altitude shifts gracefully with scroll depth (high cruise -> urban canyon)
    const targetY = 44 - this.scrollRatio * 18 - this.smoothY * 3.2;
    this.camera.position.y += (targetY - this.camera.position.y) * lerpRate;
    this.camera.position.x += (this.smoothX * 7.5 - this.camera.position.x) * lerpRate;

    // Banking roll & pitch like gliding inside the suit
    this.camera.rotation.z = -this.smoothX * 0.095;
    this.camera.rotation.x = -this.smoothY * 0.06 - 0.04;
    this.camera.rotation.y = -this.smoothX * 0.14;

    // Advance skyline & wind particles
    const moveDist = this.currentSpeed * dt;
    this.updateBuildings(moveDist);

    if (this.windPoints) {
      const attr = this.windPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const windSpeed = moveDist * (this.boosting ? 2.6 : 1.55);
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 2] += windSpeed;
        if (arr[i + 2] > 16) {
          arr[i + 2] = -230 - Math.random() * 20;
          arr[i] = (Math.random() - 0.5) * 160;
        }
      }
      attr.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);

    if (this.onTelemetry) {
      const headingDeg = (360 + Math.round(this.smoothX * 38)) % 360;
      const altitudeFt = Math.round(16400 - this.scrollRatio * 9200 - this.smoothY * 450);
      const mach = Number((0.42 + (this.currentSpeed / 118) * 1.98).toFixed(2));
      this.onTelemetry({
        headingDeg,
        altitudeFt,
        mach,
        pitchNorm: this.smoothY,
        yawNorm: this.smoothX,
        boosting: this.boosting
      });
    }
  };
}
