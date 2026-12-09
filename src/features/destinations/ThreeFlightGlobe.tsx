import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  SlidersHorizontal,
  RotateCcw,
  Sun,
  Moon,
  Globe2,
  Map as MapIcon,
  Search,
  X,
  ArrowUpRight,
} from 'lucide-react';
import {
  GLOBE_HUBS,
  GlobeHubSpec,
  GlobeRegion,
  findCountryAtLatLon,
  generateRealisticEarthTextures,
  getCountryBorderRings,
  getSecondaryAirportCoords,
} from '../../features/destinations/earthMapCanvas.ts';

type LightingPreset = 'orbital' | 'day' | 'night';

const REGIONS: { id: GlobeRegion; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Middle East', label: 'Gulf & ME' },
  { id: 'South Asia', label: 'S. Asia' },
  { id: 'Europe', label: 'Europe' },
  { id: 'Asia-Pacific', label: 'Asia-Pac' },
  { id: 'Americas', label: 'Americas' },
  { id: 'Africa', label: 'Africa' },
];

// Pre-allocated scratch math objects (zero per-frame GC allocations)
const _vecPos = new THREE.Vector3();
const _vecTangent = new THREE.Vector3();
const _vecUp = new THREE.Vector3();
const _vecTarget = new THREE.Vector3();
const _matLook = new THREE.Matrix4();
const _quatTarget = new THREE.Quaternion();
const _pointerNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _focusDest = new THREE.Vector3();
const _sphericalCur = new THREE.Spherical();
const _sphericalDest = new THREE.Spherical();
const _trailPt = new THREE.Vector3();
const _sunPos = new THREE.Vector3();
const _hitNormal = new THREE.Vector3();

function latLonToVec3(
  lat: number,
  lon: number,
  radius: number,
  target = new THREE.Vector3()
): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  target.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return target;
}

function vec3ToLatLon(unitVec: THREE.Vector3): { lat: number; lon: number } {
  const lat = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(unitVec.y, -1, 1)));
  let theta = Math.atan2(unitVec.z, -unitVec.x);
  if (theta < 0) theta += Math.PI * 2;
  const lon = THREE.MathUtils.radToDeg(theta) - 180;
  return { lat, lon };
}

function buildCountryBorderGeometry(countryName: string, radius: number): THREE.BufferGeometry | null {
  const rings = getCountryBorderRings(countryName);
  if (rings.length === 0) return null;

  const verts: number[] = [];
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    if (ring.length < 2) continue;
    for (let i = 0; i < ring.length - 1; i++) {
      const a = ring[i];
      const b = ring[i + 1];
      // Skip antimeridian wrap spikes
      if (Math.abs(a[0] - b[0]) > 180) continue;
      latLonToVec3(a[1], a[0], radius, pA);
      latLonToVec3(b[1], b[0], radius, pB);
      verts.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z);
    }
  }
  if (verts.length === 0) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  return geo;
}

/**
 * Generates a soft radial glow texture for grounded aviation hub beacons.
 */
function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 96;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.22, 'rgba(255, 255, 255, 0.72)');
  g.addColorStop(0.52, 'rgba(255, 255, 255, 0.18)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface SharedJetlinerKit {
  fuselageMat: THREE.MeshStandardMaterial;
  bellyMat: THREE.MeshStandardMaterial;
  wingMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  intakeCoreMat: THREE.MeshBasicMaterial;
  portMat: THREE.MeshBasicMaterial;
  stbdMat: THREE.MeshBasicMaterial;
  strobeMat: THREE.MeshBasicMaterial;
  liveryMats: Map<number, THREE.MeshStandardMaterial>;
  fuselageGeo: THREE.LatheGeometry;
  fairingGeo: THREE.SphereGeometry;
  cockpitGeo: THREE.CylinderGeometry;
  wingRightGeo: THREE.ExtrudeGeometry;
  wingLeftGeo: THREE.ExtrudeGeometry;
  wingletGeo: THREE.ExtrudeGeometry;
  finGeo: THREE.ExtrudeGeometry;
  tailRightGeo: THREE.ExtrudeGeometry;
  tailLeftGeo: THREE.ExtrudeGeometry;
  nacelleGeo: THREE.CylinderGeometry;
  inletRingGeo: THREE.TorusGeometry;
  fanCoreGeo: THREE.CircleGeometry;
  pylonGeo: THREE.BoxGeometry;
  navGeo: THREE.SphereGeometry;
  disposables: { dispose: () => void }[];
}

function createSharedJetlinerKit(): SharedJetlinerKit {
  const disposables: { dispose: () => void }[] = [];
  const reg = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const fuselageMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf4f7fb,
      metalness: 0.24,
      roughness: 0.2,
      envMapIntensity: 1.15,
    })
  );
  const bellyMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.52,
      roughness: 0.34,
    })
  );
  const wingMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdbe4ef,
      metalness: 0.5,
      roughness: 0.26,
      envMapIntensity: 1.1,
    })
  );
  const chromeMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.16,
    })
  );
  const glassMat = reg(
    new THREE.MeshStandardMaterial({
      color: 0x06101e,
      metalness: 0.88,
      roughness: 0.08,
      envMapIntensity: 1.25,
    })
  );
  const intakeCoreMat = reg(new THREE.MeshBasicMaterial({ color: 0x09111c }));
  const portMat = reg(new THREE.MeshBasicMaterial({ color: 0xff5a5a }));
  const stbdMat = reg(new THREE.MeshBasicMaterial({ color: 0x34d399 }));
  const strobeMat = reg(new THREE.MeshBasicMaterial({ color: 0xffffff }));

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.158),
    new THREE.Vector2(0.004, -0.142),
    new THREE.Vector2(0.009, -0.112),
    new THREE.Vector2(0.0145, -0.072),
    new THREE.Vector2(0.0175, -0.025),
    new THREE.Vector2(0.018, 0.045),
    new THREE.Vector2(0.0175, 0.095),
    new THREE.Vector2(0.0155, 0.122),
    new THREE.Vector2(0.0115, 0.142),
    new THREE.Vector2(0.006, 0.156),
    new THREE.Vector2(0.001, 0.164),
  ];
  const fuselageGeo = reg(new THREE.LatheGeometry(profile, 16));

  const fairingGeo = reg(new THREE.SphereGeometry(0.019, 10, 8));
  fairingGeo.scale(1.05, 0.46, 3.1);

  const cockpitGeo = reg(
    new THREE.CylinderGeometry(
      0.0138,
      0.016,
      0.019,
      12,
      1,
      true,
      -Math.PI * 0.36,
      Math.PI * 0.72
    )
  );

  const makeWingGeo = (side: 1 | -1) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.048);
    shape.lineTo(side * 0.046, 0.022);
    shape.lineTo(side * 0.158, -0.052);
    shape.lineTo(side * 0.162, -0.068);
    shape.lineTo(side * 0.056, -0.028);
    shape.lineTo(0, -0.036);
    shape.closePath();
    return reg(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.0036,
        bevelEnabled: true,
        bevelThickness: 0.0014,
        bevelSize: 0.0014,
        bevelSegments: 2,
      })
    );
  };
  const wingRightGeo = makeWingGeo(1);
  const wingLeftGeo = makeWingGeo(-1);

  const wingletShape = new THREE.Shape();
  wingletShape.moveTo(0.002, 0);
  wingletShape.lineTo(-0.016, 0);
  wingletShape.lineTo(-0.024, 0.02);
  wingletShape.lineTo(-0.013, 0.021);
  wingletShape.closePath();
  const wingletGeo = reg(
    new THREE.ExtrudeGeometry(wingletShape, { depth: 0.0016, bevelEnabled: false })
  );
  wingletGeo.translate(0, 0, -0.0008);

  const finShape = new THREE.Shape();
  finShape.moveTo(0.038, 0);
  finShape.lineTo(-0.02, 0);
  finShape.lineTo(-0.052, 0.058);
  finShape.lineTo(-0.026, 0.06);
  finShape.closePath();
  const finGeo = reg(
    new THREE.ExtrudeGeometry(finShape, {
      depth: 0.0028,
      bevelEnabled: true,
      bevelThickness: 0.001,
      bevelSize: 0.001,
      bevelSegments: 2,
    })
  );
  finGeo.translate(0, 0, -0.0014);

  const makeTailGeo = (side: 1 | -1) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.014);
    s.lineTo(side * 0.058, -0.024);
    s.lineTo(side * 0.056, -0.035);
    s.lineTo(0, -0.02);
    s.closePath();
    return reg(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.0022,
        bevelEnabled: true,
        bevelThickness: 0.0008,
        bevelSize: 0.0008,
        bevelSegments: 1,
      })
    );
  };
  const tailRightGeo = makeTailGeo(1);
  const tailLeftGeo = makeTailGeo(-1);

  const nacelleGeo = reg(new THREE.CylinderGeometry(0.0082, 0.0068, 0.034, 12));
  const inletRingGeo = reg(new THREE.TorusGeometry(0.0079, 0.0014, 8, 14));
  const fanCoreGeo = reg(new THREE.CircleGeometry(0.0072, 10));
  const pylonGeo = reg(new THREE.BoxGeometry(0.0028, 0.01, 0.022));
  const navGeo = reg(new THREE.SphereGeometry(0.0032, 6, 6));

  return {
    fuselageMat,
    bellyMat,
    wingMat,
    chromeMat,
    glassMat,
    intakeCoreMat,
    portMat,
    stbdMat,
    strobeMat,
    liveryMats: new Map(),
    fuselageGeo,
    fairingGeo,
    cockpitGeo,
    wingRightGeo,
    wingLeftGeo,
    wingletGeo,
    finGeo,
    tailRightGeo,
    tailLeftGeo,
    nacelleGeo,
    inletRingGeo,
    fanCoreGeo,
    pylonGeo,
    navGeo,
    disposables,
  };
}

/**
 * Builds an aerodynamic 12-part swept-wing widebody commercial jetliner
 * oriented with nose along +Z and vertical stabilizer along +Y, reusing shared GPU geometries/materials.
 */
function buildCompositeJetliner(kit: SharedJetlinerKit, liveryHex = 0xf5b82e): THREE.Group {
  const group = new THREE.Group();

  let liveryMat = kit.liveryMats.get(liveryHex);
  if (!liveryMat) {
    liveryMat = new THREE.MeshStandardMaterial({
      color: liveryHex,
      emissive: liveryHex,
      emissiveIntensity: 0.24,
      metalness: 0.62,
      roughness: 0.22,
      envMapIntensity: 1.15,
    });
    kit.liveryMats.set(liveryHex, liveryMat);
    kit.disposables.push(liveryMat);
  }

  const fuselage = new THREE.Mesh(kit.fuselageGeo, kit.fuselageMat);
  fuselage.rotation.x = Math.PI / 2;
  group.add(fuselage);

  const fairing = new THREE.Mesh(kit.fairingGeo, kit.bellyMat);
  fairing.position.set(0, -0.012, 0.005);
  group.add(fairing);

  const cockpit = new THREE.Mesh(kit.cockpitGeo, kit.glassMat);
  cockpit.rotation.x = Math.PI / 2;
  cockpit.rotation.z = Math.PI;
  cockpit.position.set(0, 0.0045, 0.128);
  group.add(cockpit);

  ([-1, 1] as const).forEach((side) => {
    const wing = new THREE.Mesh(side === 1 ? kit.wingRightGeo : kit.wingLeftGeo, kit.wingMat);
    wing.rotation.x = Math.PI / 2;
    wing.rotation.y = side * 0.075;
    wing.position.set(0, -0.004, 0.002);
    group.add(wing);

    const winglet = new THREE.Mesh(kit.wingletGeo, liveryMat);
    winglet.rotation.order = 'ZXY';
    winglet.rotation.y = -Math.PI / 2;
    winglet.rotation.z = -side * 0.22;
    winglet.position.set(side * 0.158, 0.007, -0.05);
    group.add(winglet);

    const tail = new THREE.Mesh(side === 1 ? kit.tailRightGeo : kit.tailLeftGeo, kit.wingMat);
    tail.rotation.x = Math.PI / 2;
    tail.rotation.y = side * 0.09;
    tail.position.set(0, 0.004, -0.122);
    group.add(tail);

    const pod = new THREE.Group();
    pod.position.set(side * 0.052, -0.011, 0.012);

    const cowl = new THREE.Mesh(kit.nacelleGeo, kit.fuselageMat);
    cowl.rotation.x = Math.PI / 2;
    pod.add(cowl);

    const lip = new THREE.Mesh(kit.inletRingGeo, kit.chromeMat);
    lip.position.z = 0.0165;
    pod.add(lip);

    const fan = new THREE.Mesh(kit.fanCoreGeo, kit.intakeCoreMat);
    fan.position.z = 0.0158;
    pod.add(fan);

    const pylon = new THREE.Mesh(kit.pylonGeo, kit.bellyMat);
    pylon.position.set(0, 0.007, -0.004);
    pod.add(pylon);

    group.add(pod);
  });

  const fin = new THREE.Mesh(kit.finGeo, liveryMat);
  fin.rotation.y = -Math.PI / 2;
  fin.position.set(0, 0.009, -0.118);
  group.add(fin);

  const portLight = new THREE.Mesh(kit.navGeo, kit.portMat);
  portLight.position.set(-0.161, 0.008, -0.058);
  group.add(portLight);

  const stbdLight = new THREE.Mesh(kit.navGeo, kit.stbdMat);
  stbdLight.position.set(0.161, 0.008, -0.058);
  group.add(stbdLight);

  const tailStrobe = new THREE.Mesh(kit.navGeo, kit.strobeMat);
  tailStrobe.position.set(0, 0.004, -0.157);
  tailStrobe.scale.setScalar(0.8);
  group.add(tailStrobe);

  return group;
}

interface ThreeFlightGlobeProps {
  className?: string;
  autoRotate?: boolean;
  shaderIntensity?: number;
  compact?: boolean;
  onSelectHub?: (hub: GlobeHubSpec) => void;
}

// 32 real intercontinental & regional trunk corridors spanning all 6 continents
const CORRIDOR_PAIRS: [string, string, number][] = [
  // Primary Middle East flagship links
  ['DXB', 'LHR', 0xf5b82e],
  ['DXB', 'JED', 0xf5b82e],
  ['DXB', 'SIN', 0x67c7f5],
  ['DXB', 'DEL', 0xf5b82e],
  ['DXB', 'KHI', 0xf5b82e],
  ['DXB', 'ISB', 0x67c7f5],
  ['DXB', 'BOM', 0x67c7f5],
  ['DXB', 'IST', 0x67c7f5],
  ['DXB', 'CDG', 0x67c7f5],
  ['DXB', 'FRA', 0x67c7f5],
  ['DXB', 'JFK', 0xf5b82e],
  ['DXB', 'NRT', 0xf5b82e],
  ['DXB', 'SYD', 0x67c7f5],
  ['DXB', 'JNB', 0x67c7f5],
  ['DXB', 'CAI', 0x67c7f5],
  ['DXB', 'GRU', 0xf5b82e],
  ['DOH', 'LHR', 0x67c7f5],
  ['DOH', 'BKK', 0x67c7f5],
  ['DOH', 'LAX', 0x67c7f5],
  ['JED', 'KUL', 0xf5b82e],
  ['JED', 'LHE', 0xf5b82e],
  ['JED', 'CAI', 0xf5b82e],
  ['JED', 'CGK', 0xf5b82e],
  // Transatlantic, Europe & Africa links
  ['LHR', 'JFK', 0x67c7f5],
  ['LHR', 'YYZ', 0x67c7f5],
  ['CDG', 'LAX', 0x67c7f5],
  ['FRA', 'ORD', 0x67c7f5],
  ['MAD', 'GRU', 0x67c7f5],
  ['IST', 'ICN', 0x67c7f5],
  ['ADD', 'JNB', 0x67c7f5],
  ['CMN', 'JFK', 0x67c7f5],
  // Asia-Pacific & Trans-Pacific links
  ['SIN', 'SYD', 0xf5b82e],
  ['SIN', 'NRT', 0x67c7f5],
  ['HKG', 'SFO', 0x67c7f5],
  ['NRT', 'LAX', 0xf5b82e],
  ['SYD', 'AKL', 0x67c7f5],
  ['DEL', 'BKK', 0x67c7f5],
  ['ICN', 'YVR', 0x67c7f5],
];

const TRAIL_SEGMENTS = 26;

export function ThreeFlightGlobe({
  className = 'w-full h-[430px]',
  autoRotate = true,
  shaderIntensity = 1.0,
  onSelectHub,
}: ThreeFlightGlobeProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const [isRotating, setIsRotating] = useState(autoRotate);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>('orbital');
  const [showBorders, setShowBorders] = useState(true);
  const [dockOpen, setDockOpen] = useState(false);
  const [regionFilter, setRegionFilter] = useState<GlobeRegion>('All');
  const [airportQuery, setAirportQuery] = useState('');
  const [hoveredHub, setHoveredHub] = useState<GlobeHubSpec | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [selectedHub, setSelectedHub] = useState<GlobeHubSpec>(GLOBE_HUBS[0]);
  const [contextError, setContextError] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  const rotatingRef = useRef(isRotating);
  const presetRef = useRef<LightingPreset>(lightingPreset);
  const showBordersRef = useRef(showBorders);
  const intensityRef = useRef(shaderIntensity);
  const activeHubCodeRef = useRef<string>(GLOBE_HUBS[0].code);
  const activeCountryRef = useRef<string>(GLOBE_HUBS[0].country);
  const focusTriggerRef = useRef<{ hub: GlobeHubSpec; nonce: number } | null>(null);
  const resetTriggerRef = useRef(0);
  const onSelectHubRef = useRef(onSelectHub);

  // Filtered list of interactive international airports for the dock picker
  const filteredHubs = useMemo(() => {
    const q = airportQuery.trim().toLowerCase();
    return GLOBE_HUBS.filter((h) => {
      if (regionFilter !== 'All' && h.region !== regionFilter) return false;
      if (!q) return true;
      return (
        h.code.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.country.toLowerCase().includes(q) ||
        h.airportName.toLowerCase().includes(q)
      );
    });
  }, [regionFilter, airportQuery]);

  // Count how many curated hubs are inside the hovered country for richer readout
  const hoveredCountryHubCount = useMemo(() => {
    if (!hoveredCountry) return 0;
    const lc = hoveredCountry.toLowerCase();
    return GLOBE_HUBS.filter((h) => {
      const hc = h.country.toLowerCase();
      return (
        hc === lc ||
        (lc === 'united states of america' && hc === 'united states') ||
        (lc === 'czechia' && hc === 'czech republic')
      );
    }).length;
  }, [hoveredCountry]);

  useEffect(() => {
    setIsRotating(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    rotatingRef.current = isRotating;
  }, [isRotating]);

  useEffect(() => {
    presetRef.current = lightingPreset;
  }, [lightingPreset]);

  useEffect(() => {
    showBordersRef.current = showBorders;
  }, [showBorders]);

  useEffect(() => {
    intensityRef.current = shaderIntensity;
  }, [shaderIntensity]);

  useEffect(() => {
    activeHubCodeRef.current = (hoveredHub || selectedHub).code;
  }, [hoveredHub, selectedHub]);

  useEffect(() => {
    activeCountryRef.current = hoveredHub?.country || hoveredCountry || selectedHub.country;
  }, [hoveredHub, hoveredCountry, selectedHub]);

  useEffect(() => {
    onSelectHubRef.current = onSelectHub;
  }, [onSelectHub]);

  const focusHub = (hub: GlobeHubSpec) => {
    setSelectedHub(hub);
    setHoveredCountry(null);
    setIsRotating(false);
    focusTriggerRef.current = { hub, nonce: Date.now() };
  };

  const resetCameraView = () => {
    setSelectedHub(GLOBE_HUBS[0]);
    setHoveredCountry(null);
    setRegionFilter('All');
    setAirportQuery('');
    setIsRotating(true);
    focusTriggerRef.current = null;
    resetTriggerRef.current += 1;
  };

  const cycleLightingPreset = () => {
    setLightingPreset((prev) =>
      prev === 'orbital' ? 'day' : prev === 'day' ? 'night' : 'orbital'
    );
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSmallViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 430;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSmallViewport,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setContextError(true);
      return;
    }

    const gl = renderer.getContext();
    if (!gl || gl.isContextLost()) {
      renderer.dispose();
      setContextError(true);
      return;
    }

    setContextError(false);

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const gpuParam = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpuString = String(gl.getParameter(gpuParam) || '');
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuString);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isSmallViewport ? 1.5 : 2)
    );
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    let frameId = 0;
    let disposed = false;
    let contextLost = false;

    const triggerContextRecovery = () => {
      if (disposed || contextLost) return;
      contextLost = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      setContextError(true);
    };

    renderer.debug.onShaderError = (
      glCtx: WebGLRenderingContext,
      program: WebGLProgram,
      glVertexShader: WebGLShader,
      glFragmentShader: WebGLShader
    ) => {
      const pLog = (glCtx.getProgramInfoLog(program) || '').trim();
      const vLog = (glCtx.getShaderInfoLog(glVertexShader) || '').trim();
      const fLog = (glCtx.getShaderInfoLog(glFragmentShader) || '').trim();
      if (glCtx.isContextLost() || (!pLog && !vLog && !fLog)) {
        triggerContextRecovery();
        return;
      }
      console.error('WebGL shader link error:', pLog, vLog, fLog);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      triggerContextRecovery();
    };

    const onContextRestored = () => {
      if (disposed) return;
      setRetryNonce((n) => n + 1);
    };

    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    const scene = new THREE.Scene();

    // Studio reflection environment strictly enhances the metallic 3D commercial jetliners
    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (!gl.isContextLost()) {
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envTarget = pmrem.fromScene(roomEnv, 0.04);
        if (!gl.isContextLost()) {
          scene.environment = envTarget.texture;
        }
        roomEnv.dispose();
        pmrem.dispose();
      } catch {
        envTarget = null;
      }
    }

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 80);
    const defaultCamLat = 26;
    const defaultCamLon = 38;
    const defaultCamDist = 4.22;
    latLonToVec3(defaultCamLat, defaultCamLon, defaultCamDist, camera.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.075, 0);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 1.92; // Allow close country & regional airport inspection
    controls.maxDistance = 6.2;
    controls.zoomSpeed = 0.72;
    controls.rotateSpeed = 0.66;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = rotatingRef.current && !prefersReducedMotion;
    controls.autoRotateSpeed = 0.36;

    let activeFocusTarget: THREE.Vector3 | null = null;
    let lastFocusNonce = 0;
    let lastResetCount = resetTriggerRef.current;

    const onControlStart = () => {
      activeFocusTarget = null;
    };
    controls.addEventListener('start', onControlStart);

    // Solar direction: iconic ~65% sunlit / ~35% night-lights orbital crescent on load
    const sunDir = latLonToVec3(21, -22, 1).normalize();
    _sunPos.copy(sunDir).multiplyScalar(10);

    const hemi = new THREE.HemisphereLight(0xb8e2ff, 0x0b1a30, 0.88);
    scene.add(hemi);
    const sunLight = new THREE.DirectionalLight(0xfff6e5, 2.35);
    sunLight.position.copy(_sunPos);
    scene.add(sunLight);
    const rimLight = new THREE.DirectionalLight(0x52a8e8, 0.65);
    rimLight.position.copy(_sunPos).multiplyScalar(-0.8);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = envTarget ? [envTarget] : [];
    const disposableSet = new Set<{ dispose: () => void }>();
    const track = <T extends { dispose: () => void }>(item: T): T => {
      if (!disposableSet.has(item)) {
        disposableSet.add(item);
        disposables.push(item);
      }
      return item;
    };

    // 1. Multi-magnitude blackbody deep-space starfield (single draw call)
    const starCount = 720;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);
    const palette = [
      new THREE.Color(0xcadfff),
      new THREE.Color(0xf4f8ff),
      new THREE.Color(0xfff4df),
      new THREE.Color(0xffdfb8),
    ];
    for (let i = 0; i < starCount; i++) {
      const u = (i + 0.5) / starCount;
      const phi = Math.acos(1 - 2 * u);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + Math.sin(i * 12.9898) * 0.25;
      const dist = 16 + ((i * 73) % 19) * 0.9;
      starPositions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = dist * Math.cos(phi);
      starPositions[i * 3 + 2] = dist * Math.sin(phi) * Math.sin(theta);

      const mag = Math.pow(((i * 37) % 100) / 100, 2.4);
      const brightness = 0.28 + mag * 0.72;
      const tint = palette[i % palette.length];
      starColors[i * 3] = tint.r * brightness;
      starColors[i * 3 + 1] = tint.g * brightness;
      starColors[i * 3 + 2] = tint.b * brightness;

      starSizes[i] = 1.2 + mag * 3.1;
      starPhases[i] = (i * 1.618) % (Math.PI * 2);
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

    const starMat = track(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
        },
        vertexShader: `
          attribute float aSize;
          attribute float aPhase;
          uniform float uTime;
          uniform float uPixelRatio;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            vColor = color;
            vAlpha = 0.84 + 0.16 * sin(uTime * 1.4 + aPhase * 4.0);
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPixelRatio * (20.0 / max(-mvPos.z, 1.0));
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float core = pow(smoothstep(0.5, 0.0, d), 2.2);
            gl_FragColor = vec4(vColor, core * vAlpha * 0.9);
          }
        `,
      })
    );
    const starPoints = new THREE.Points(starGeo, starMat);
    starPoints.frustumCulled = false;
    scene.add(starPoints);

    // 2. High-res 50m country-accurate Earth textures (4096x2048 on capable GPUs)
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const globeRadius = 1.26;
    const isCompactGpu =
      isSoftwareGl || isSmallViewport || (typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 4) <= 4);
    const maxTex = renderer.capabilities.maxTextureSize || 2048;
    const texW = isCompactGpu || maxTex < 2048 ? 1024 : 1536;
    const texH = texW >> 1;
    const { dayCanvas, nightCanvas, maskBumpCanvas, cloudCanvas, bordersOverlayCanvas } =
      generateRealisticEarthTextures(texW, texH);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

    const dayTex = track(new THREE.CanvasTexture(dayCanvas));
    dayTex.colorSpace = THREE.SRGBColorSpace;
    dayTex.wrapS = THREE.RepeatWrapping;
    dayTex.wrapT = THREE.ClampToEdgeWrapping;
    dayTex.anisotropy = maxAniso;
    dayTex.needsUpdate = true;

    const nightTex = track(new THREE.CanvasTexture(nightCanvas));
    nightTex.colorSpace = THREE.SRGBColorSpace;
    nightTex.wrapS = THREE.RepeatWrapping;
    nightTex.wrapT = THREE.ClampToEdgeWrapping;
    nightTex.anisotropy = maxAniso;
    nightTex.needsUpdate = true;

    const maskBumpTex = track(new THREE.CanvasTexture(maskBumpCanvas));
    maskBumpTex.wrapS = THREE.RepeatWrapping;
    maskBumpTex.wrapT = THREE.ClampToEdgeWrapping;
    maskBumpTex.anisotropy = maxAniso;
    maskBumpTex.needsUpdate = true;

    const cloudTex = track(new THREE.CanvasTexture(cloudCanvas));
    cloudTex.wrapS = THREE.RepeatWrapping;
    cloudTex.wrapT = THREE.ClampToEdgeWrapping;
    cloudTex.anisotropy = maxAniso;
    cloudTex.needsUpdate = true;

    const bordersTex = track(new THREE.CanvasTexture(bordersOverlayCanvas));
    bordersTex.colorSpace = THREE.SRGBColorSpace;
    bordersTex.wrapS = THREE.RepeatWrapping;
    bordersTex.wrapT = THREE.ClampToEdgeWrapping;
    bordersTex.anisotropy = maxAniso;
    bordersTex.needsUpdate = true;

    // 3. Orbital Earth GLSL Shader
    const mbW = maskBumpCanvas.width;
    const mbH = maskBumpCanvas.height;
    const globeGeo = track(new THREE.SphereGeometry(globeRadius, 64, 48));
    const earthMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uDayMap: { value: dayTex },
          uNightMap: { value: nightTex },
          uMaskBumpMap: { value: maskBumpTex },
          uCloudMap: { value: cloudTex },
          uSunDir: { value: sunDir.clone() },
          uCloudOffset: { value: 0 },
          uTexel: { value: new THREE.Vector2(1 / mbW, 1 / mbH) },
          uDayFill: { value: 0.0 },
          uNightMode: { value: 0.0 },
          uGlowIntensity: { value: intensityRef.current },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPos.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform sampler2D uDayMap;
          uniform sampler2D uNightMap;
          uniform sampler2D uMaskBumpMap;
          uniform sampler2D uCloudMap;
          uniform vec3 uSunDir;
          uniform float uCloudOffset;
          uniform vec2 uTexel;
          uniform float uDayFill;
          uniform float uNightMode;
          uniform float uGlowIntensity;

          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;

          void main() {
            vec3 N_geo = normalize(vWorldNormal);
            vec3 V = normalize(cameraPosition - vWorldPos);
            vec3 L = normalize(uSunDir);

            vec3 dayAlbedo = texture2D(uDayMap, vUv).rgb;
            vec3 nightLights = texture2D(uNightMap, vUv).rgb;
            vec3 mb = texture2D(uMaskBumpMap, vUv).rgb;
            float waterMask = mb.r;
            float landMask = mb.b;

            // Elevation bump normals
            float hL = texture2D(uMaskBumpMap, vUv - vec2(uTexel.x, 0.0)).g;
            float hR = texture2D(uMaskBumpMap, vUv + vec2(uTexel.x, 0.0)).g;
            float hD = texture2D(uMaskBumpMap, vUv - vec2(0.0, uTexel.y)).g;
            float hU = texture2D(uMaskBumpMap, vUv + vec2(0.0, uTexel.y)).g;

            vec3 refUp = abs(N_geo.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
            vec3 T = normalize(cross(refUp, N_geo));
            vec3 B = cross(N_geo, T);

            float bumpScale = mix(0.28, 3.4, landMask);
            vec3 N = normalize(N_geo + T * (hL - hR) * bumpScale + B * (hD - hU) * bumpScale);

            float ndlGeo = dot(N_geo, L);
            float ndlBump = dot(N, L);

            float orbitalDay = smoothstep(-0.14, 0.24, ndlGeo);
            float litFactor = clamp(mix(orbitalDay, 0.94, uDayFill) * (1.0 - uNightMode * 0.92), 0.0, 1.0);

            float diff = max(ndlBump, 0.0);
            float dayShade = mix(0.36, 1.52, pow(diff, 0.8));
            dayShade = mix(dayShade, 1.05 + 0.36 * max(ndlBump, 0.0), uDayFill);

            vec2 cloudShadowUv = vec2(vUv.x + uCloudOffset + 0.0028, clamp(vUv.y - 0.0018, 0.001, 0.999));
            float cloudShadow = texture2D(uCloudMap, cloudShadowUv).a * 0.28 * litFactor;

            vec3 warmSunTint = vec3(1.04, 0.99, 0.94);
            vec3 dayColor = dayAlbedo * dayShade * warmSunTint * (1.0 - cloudShadow);

            vec3 H = normalize(L + V);
            float ndh = max(dot(N, H), 0.0);
            float oceanCloudMask = 1.0 - texture2D(uCloudMap, vec2(vUv.x + uCloudOffset, vUv.y)).a * 0.78;
            float specTight = pow(ndh, 128.0) * 0.46;
            float specBroad = pow(ndh, 24.0) * 0.12;
            float specVis = waterMask * smoothstep(0.0, 0.25, ndlGeo) * oceanCloudMask * (1.0 - uNightMode * 0.92);
            vec3 sunGlint = vec3(1.0, 0.94, 0.84) * (specTight + specBroad) * specVis;

            float termBand = exp(-pow((ndlGeo - 0.015) / 0.11, 2.0)) * (1.0 - uDayFill * 0.85) * (1.0 - uNightMode * 0.85);
            vec3 twilightColor = dayAlbedo * vec3(1.1, 0.48, 0.18) * termBand * 0.46;

            vec3 nightOceanTint = mix(vec3(0.005, 0.013, 0.030), vec3(0.014, 0.028, 0.056), landMask);
            vec3 nightBase = dayAlbedo * 0.07 + nightOceanTint;

            float cityMask = smoothstep(0.16, -0.16, ndlGeo);
            cityMask = mix(cityMask, 0.06, uDayFill);
            cityMask = mix(cityMask, 1.0, uNightMode);
            float cloudCover = texture2D(uCloudMap, vec2(vUv.x + uCloudOffset, vUv.y)).a;
            vec3 cityGlow = nightLights * vec3(1.55, 1.15, 0.72) * cityMask * (1.0 - cloudCover * 0.36) * 1.6;

            vec3 color = mix(nightBase, dayColor, litFactor) + sunGlint + twilightColor + cityGlow;

            float viewDot = max(dot(N_geo, V), 0.0);
            float fresnel = pow(1.0 - viewDot, 3.2);
            float limbSun = clamp(mix(smoothstep(-0.32, 0.48, ndlGeo), 0.92, uDayFill) * (1.0 - uNightMode * 0.68), 0.0, 1.0);
            vec3 limbCol = mix(vec3(0.04, 0.14, 0.34), vec3(0.24, 0.62, 0.98), limbSun);
            limbCol = mix(limbCol, vec3(0.92, 0.52, 0.28), termBand * 0.35);
            color += limbCol * fresnel * mix(0.28, 0.66, limbSun) * uGlowIntensity;

            gl_FragColor = vec4(color, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );
    const globeMesh = new THREE.Mesh(globeGeo, earthMat);
    globeGroup.add(globeMesh);

    // 4. Crisp Country Borders & Cartographic Country Labels Overlay Sphere (toggleable!)
    const borderSphereGeo = track(new THREE.SphereGeometry(globeRadius * 1.0032, 96, 64));
    const borderSphereMat = track(
      new THREE.MeshBasicMaterial({
        map: bordersTex,
        transparent: true,
        opacity: showBordersRef.current ? 0.9 : 0.0,
        depthWrite: false,
      })
    );
    const borderSphereMesh = new THREE.Mesh(borderSphereGeo, borderSphereMat);
    borderSphereMesh.renderOrder = 2;
    globeGroup.add(borderSphereMesh);

    // 5. Dynamic 3D Illuminated Active Country Border Outline (exact 50m TopoJSON polygon!)
    const countryBorderCache = new Map<string, THREE.BufferGeometry | null>();
    const activeBorderMat = track(
      new THREE.LineBasicMaterial({
        color: 0xf5c84c,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      })
    );
    const activeBorderMesh = new THREE.LineSegments(track(new THREE.BufferGeometry()), activeBorderMat);
    activeBorderMesh.renderOrder = 4;
    activeBorderMesh.frustumCulled = false;
    globeGroup.add(activeBorderMesh);

    let lastHighlightedCountry = '';
    const syncCountryHighlight = (countryName: string) => {
      if (countryName === lastHighlightedCountry) return;
      lastHighlightedCountry = countryName;
      if (!countryName) {
        activeBorderMesh.visible = false;
        return;
      }
      if (!countryBorderCache.has(countryName)) {
        const g = buildCountryBorderGeometry(countryName, globeRadius * 1.0055);
        if (g) track(g);
        countryBorderCache.set(countryName, g);
      }
      const cached = countryBorderCache.get(countryName) || null;
      if (cached) {
        activeBorderMesh.geometry = cached;
        activeBorderMesh.visible = true;
      } else {
        activeBorderMesh.visible = false;
      }
    };
    syncCountryHighlight(activeCountryRef.current);

    // 6. Elevated Drifting Synoptic Cloud Layer (subtle so borders & country names stay crisp)
    const cloudGeo = track(new THREE.SphereGeometry(globeRadius * 1.012, 72, 48));
    const cloudMat = track(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uCloudMap: { value: cloudTex },
          uSunDir: { value: sunDir.clone() },
          uCloudOffset: { value: 0 },
          uDayFill: { value: 0.0 },
          uNightMode: { value: 0.0 },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPos.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform sampler2D uCloudMap;
          uniform vec3 uSunDir;
          uniform float uCloudOffset;
          uniform float uDayFill;
          uniform float uNightMode;
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;

          void main() {
            vec2 uv = vec2(vUv.x + uCloudOffset, vUv.y);
            vec4 c = texture2D(uCloudMap, uv);
            if (c.a < 0.01) discard;

            vec3 N = normalize(vWorldNormal);
            vec3 L = normalize(uSunDir);
            vec3 V = normalize(cameraPosition - vWorldPos);
            float ndl = dot(N, L);

            float lit = smoothstep(-0.18, 0.3, ndl);
            lit = clamp(mix(lit, 0.92, uDayFill) * (1.0 - uNightMode * 0.85), 0.0, 1.0);

            float sunset = exp(-pow((ndl - 0.01) / 0.12, 2.0)) * (1.0 - uDayFill * 0.85) * (1.0 - uNightMode * 0.85);
            vec3 cloudDay = vec3(0.95, 0.97, 1.0) * (0.55 + 0.48 * max(ndl, 0.0));
            vec3 cloudNight = vec3(0.05, 0.1, 0.19);
            vec3 col = mix(cloudNight, cloudDay, lit);
            col = mix(col, vec3(0.98, 0.62, 0.36), sunset * 0.42);

            float edgeFade = smoothstep(0.0, 0.18, max(dot(N, V), 0.0));
            float alpha = c.a * mix(0.11, 0.34, lit) * edgeFade;

            gl_FragColor = vec4(col, alpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.renderOrder = 3;
    globeGroup.add(cloudMesh);

    // 7. Physically Soft Outer Rayleigh Scattering Halo (BackSide — zero sharp cutoff seam)
    const atmosGeo = track(new THREE.SphereGeometry(globeRadius * 1.145, 72, 48));
    const atmosMat = track(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uSunDir: { value: sunDir.clone() },
          uIntensity: { value: intensityRef.current },
          uDayFill: { value: 0.0 },
          uNightMode: { value: 0.0 },
        },
        vertexShader: `
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPos.xyz;
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uSunDir;
          uniform float uIntensity;
          uniform float uDayFill;
          uniform float uNightMode;
          varying vec3 vWorldNormal;
          varying vec3 vWorldPos;

          void main() {
            vec3 N = normalize(vWorldNormal);
            vec3 V = normalize(cameraPosition - vWorldPos);
            vec3 L = normalize(uSunDir);

            float viewDot = max(dot(-N, V), 0.0);
            float limb = clamp(viewDot / 0.50, 0.0, 1.0);
            float scatter = pow(limb, 3.6);

            float ndl = dot(N, L);
            float sunWeight = smoothstep(-0.42, 0.52, ndl);
            sunWeight = clamp(mix(sunWeight, 0.9, uDayFill) * (1.0 - uNightMode * 0.62), 0.16, 1.0);

            float twilight = exp(-pow((ndl + 0.04) / 0.2, 2.0)) * (1.0 - uDayFill * 0.85) * (1.0 - uNightMode * 0.85);
            vec3 blueRayleigh = mix(vec3(0.08, 0.28, 0.65), vec3(0.28, 0.68, 1.0), limb);
            vec3 col = mix(blueRayleigh, vec3(0.85, 0.48, 0.25), twilight * 0.22);

            float alpha = scatter * sunWeight * 0.76 * uIntensity;
            gl_FragColor = vec4(col, alpha);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    atmosMesh.renderOrder = 1;
    globeGroup.add(atmosMesh);

    // 8. Global Secondary IATA Airport Lattice (~1,400 real airports in a single GPU draw call!)
    const secondaryCoords = getSecondaryAirportCoords(1400);
    const secCount = secondaryCoords.length >> 1;
    const secPositions = new Float32Array(secCount * 3);
    const pSec = new THREE.Vector3();
    for (let i = 0; i < secCount; i++) {
      latLonToVec3(secondaryCoords[i * 2], secondaryCoords[i * 2 + 1], globeRadius + 0.0085, pSec);
      secPositions[i * 3] = pSec.x;
      secPositions[i * 3 + 1] = pSec.y;
      secPositions[i * 3 + 2] = pSec.z;
    }
    const secGeo = track(new THREE.BufferGeometry());
    secGeo.setAttribute('position', new THREE.BufferAttribute(secPositions, 3));
    const secMat = track(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uPixelRatio: { value: renderer.getPixelRatio() },
        },
        vertexShader: `
          uniform float uPixelRatio;
          varying float vFacing;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vec3 N = normalize(worldPos.xyz);
            vec3 V = normalize(cameraPosition - worldPos.xyz);
            vFacing = smoothstep(0.05, 0.35, dot(N, V));
            vec4 mvPos = viewMatrix * worldPos;
            gl_PointSize = clamp(2.1 * uPixelRatio * (3.6 / max(-mvPos.z, 1.0)), 1.5, 4.2);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          varying float vFacing;
          void main() {
            if (vFacing < 0.02) discard;
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float a = smoothstep(0.5, 0.1, d) * 0.42 * vFacing;
            gl_FragColor = vec4(0.62, 0.87, 1.0, a);
          }
        `,
      })
    );
    const secondaryAirportPoints = new THREE.Points(secGeo, secMat);
    secondaryAirportPoints.renderOrder = 4;
    globeGroup.add(secondaryAirportPoints);

    // 9. 108 Curated Interactive International Airports (InstancedMesh for ultra-fast rendering!)
    const hubCount = GLOBE_HUBS.length;
    const dotGeo = track(new THREE.SphereGeometry(0.011, 10, 10));
    const dotMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const dotInstanced = new THREE.InstancedMesh(dotGeo, dotMat, hubCount);
    dotInstanced.renderOrder = 5;

    const ringGeo = track(new THREE.RingGeometry(0.016, 0.022, 20));
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      })
    );
    const ringInstanced = new THREE.InstancedMesh(ringGeo, ringMat, hubCount);
    ringInstanced.renderOrder = 4;

    // Single InstancedMesh invisible hitbox proxy for crisp O(1) raycasting across all 108 airports
    const hitGeo = track(new THREE.SphereGeometry(0.052, 8, 8));
    const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const hitInstanced = new THREE.InstancedMesh(hitGeo, hitMat, hubCount);

    const glowTex = track(createGlowSpriteTexture());
    const hubPositions = new Map<string, { hub: GlobeHubSpec; pos: THREE.Vector3 }>();
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    GLOBE_HUBS.forEach((hub, i) => {
      const pos = latLonToVec3(hub.lat, hub.lon, globeRadius + 0.0145);
      hubPositions.set(hub.code, { hub, pos });

      const scaleDot = hub.tier === 'primary' ? 1.25 : hub.tier === 'major' ? 0.92 : 0.68;
      dummy.position.copy(pos);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(scaleDot);
      dummy.updateMatrix();
      dotInstanced.setMatrixAt(i, dummy.matrix);
      tmpColor.setHex(
        hub.tier === 'primary' ? 0xffe49e : hub.tier === 'major' ? 0xdbf4ff : 0x8fd6f8
      );
      dotInstanced.setColorAt(i, tmpColor);

      // Surface tangent precision ring
      const scaleRing = hub.tier === 'primary' ? 1.28 : hub.tier === 'major' ? 0.9 : 0.62;
      dummy.position.copy(pos);
      dummy.lookAt(_vecPos.copy(pos).multiplyScalar(2));
      dummy.scale.setScalar(scaleRing);
      dummy.updateMatrix();
      ringInstanced.setMatrixAt(i, dummy.matrix);
      tmpColor.setHex(hub.color);
      ringInstanced.setColorAt(i, tmpColor);

      // Hitbox scale proportional to importance (primary hubs easier to tap from orbit)
      dummy.position.copy(pos);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(hub.tier === 'primary' ? 1.25 : hub.tier === 'major' ? 1.0 : 0.78);
      dummy.updateMatrix();
      hitInstanced.setMatrixAt(i, dummy.matrix);

      // Soft additive glow sprite for primary flagship hubs
      if (hub.tier === 'primary') {
        const sMat = track(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: hub.color,
            transparent: true,
            opacity: 0.56,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        const sp = new THREE.Sprite(sMat);
        sp.position.copy(pos);
        sp.scale.setScalar(0.088);
        sp.renderOrder = 4;
        globeGroup.add(sp);
      }
    });

    dotInstanced.instanceMatrix.needsUpdate = true;
    if (dotInstanced.instanceColor) dotInstanced.instanceColor.needsUpdate = true;
    dotInstanced.computeBoundingSphere();

    ringInstanced.instanceMatrix.needsUpdate = true;
    if (ringInstanced.instanceColor) ringInstanced.instanceColor.needsUpdate = true;
    ringInstanced.computeBoundingSphere();

    hitInstanced.instanceMatrix.needsUpdate = true;
    hitInstanced.computeBoundingSphere();

    globeGroup.add(dotInstanced, ringInstanced, hitInstanced);

    // Dedicated active/selected double-reticle beacon & glow halo
    const activeOuterGeo = track(new THREE.RingGeometry(0.031, 0.039, 32));
    const activeOuterMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xf5b82e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      })
    );
    const activeBeaconRing = new THREE.Mesh(activeOuterGeo, activeOuterMat);
    activeBeaconRing.renderOrder = 6;
    globeGroup.add(activeBeaconRing);

    const activeSpriteMat = track(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xf5b82e,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const activeBeaconSprite = new THREE.Sprite(activeSpriteMat);
    activeBeaconSprite.scale.setScalar(0.145);
    activeBeaconSprite.renderOrder = 6;
    globeGroup.add(activeBeaconSprite);

    const positionActiveBeacon = (code: string) => {
      const entry = hubPositions.get(code);
      if (!entry) return;
      activeBeaconRing.position.copy(entry.pos);
      activeBeaconRing.lookAt(_vecPos.copy(entry.pos).multiplyScalar(2));
      activeBeaconSprite.position.copy(entry.pos);
    };
    positionActiveBeacon(activeHubCodeRef.current);

    // 10. 38 Global Great-Circle Flight Arcs with Animated GLSL Pulse Shader
    interface ArcSpec {
      fromCode: string;
      toCode: string;
      curve: THREE.CatmullRomCurve3;
      speed: number;
      phase: number;
      material: THREE.ShaderMaterial;
      highlight: number;
    }
    const fleetArcs: ArcSpec[] = [];

    CORRIDOR_PAIRS.forEach(([fromCode, toCode, colorHex], idx) => {
      const from = hubPositions.get(fromCode);
      const to = hubPositions.get(toCode);
      if (!from || !to) return;

      const dist = from.pos.distanceTo(to.pos);
      const loft = 0.065 + dist * 0.145;

      const pts: THREE.Vector3[] = [];
      const steps = 6;
      const aNorm = from.pos.clone().normalize();
      const bNorm = to.pos.clone().normalize();
      const omega = Math.acos(THREE.MathUtils.clamp(aNorm.dot(bNorm), -1, 1));
      const sinOmega = Math.sin(omega) || 1;
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const wA = Math.sin((1 - f) * omega) / sinOmega;
        const wB = Math.sin(f * omega) / sinOmega;
        const dir = new THREE.Vector3()
          .addScaledVector(aNorm, wA)
          .addScaledVector(bNorm, wB)
          .normalize();
        const alt = globeRadius + 0.015 + Math.sin(f * Math.PI) * loft;
        pts.push(dir.multiplyScalar(alt));
      }
      const curve = new THREE.CatmullRomCurve3(pts);

      const speed = 0.068 + (idx % 5) * 0.013;
      const phase = (idx * 0.19) % 1;
      const tubeGeo = track(new THREE.TubeGeometry(curve, 56, 0.0023, 5, false));
      const arcMat = track(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uColor: { value: new THREE.Color(colorHex) },
            uTime: { value: 0 },
            uSpeed: { value: speed },
            uPhase: { value: phase },
            uHighlight: { value: 0.2 },
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform vec3 uColor;
            uniform float uTime;
            uniform float uSpeed;
            uniform float uPhase;
            uniform float uHighlight;
            varying vec2 vUv;

            void main() {
              float endFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
              float head = fract(uTime * uSpeed + uPhase);
              float distBack = fract(head - vUv.x);
              float packet = smoothstep(0.22, 0.0, distBack) * step(distBack, 0.22);
              float baseAlpha = mix(0.08, 0.42, uHighlight);
              float pulseAlpha = packet * mix(0.16, 0.72, uHighlight);
              vec3 col = mix(uColor, vec3(1.0, 0.98, 0.92), packet * 0.55);
              gl_FragColor = vec4(col, (baseAlpha + pulseAlpha) * endFade);
            }
          `,
        })
      );
      const arcMesh = new THREE.Mesh(tubeGeo, arcMat);
      arcMesh.renderOrder = 4;
      globeGroup.add(arcMesh);

      fleetArcs.push({
        fromCode,
        toCode,
        curve,
        speed,
        phase,
        material: arcMat,
        highlight: 0.2,
      });
    });

    // 11. 6 Sculpted Swept-Wing Commercial Jetliners + Fading Contrail Wakes
    const aircraftRoutes: { from: string; to: string; livery: number; scale: number }[] = [
      { from: 'DXB', to: 'LHR', livery: 0xf5b82e, scale: 0.46 },
      { from: 'DXB', to: 'JED', livery: 0xf5b82e, scale: 0.42 },
      { from: 'DXB', to: 'SIN', livery: 0x38bdf8, scale: 0.44 },
      { from: 'DXB', to: 'DEL', livery: 0xf5b82e, scale: 0.41 },
      { from: 'LHR', to: 'JFK', livery: 0x38bdf8, scale: 0.44 },
      { from: 'SIN', to: 'SYD', livery: 0xf5b82e, scale: 0.44 },
    ];

    const jetlinerKit = createSharedJetlinerKit();
    const aircraftFleet = aircraftRoutes
      .map((cfg) => {
        const spec = fleetArcs.find((a) => a.fromCode === cfg.from && a.toCode === cfg.to);
        if (!spec) return null;
        const mesh = buildCompositeJetliner(jetlinerKit, cfg.livery);
        mesh.scale.setScalar(cfg.scale);
        mesh.renderOrder = 7;
        globeGroup.add(mesh);

        const positions = new Float32Array((TRAIL_SEGMENTS + 1) * 3);
        const alphas = new Float32Array(TRAIL_SEGMENTS + 1);
        for (let i = 0; i <= TRAIL_SEGMENTS; i++) {
          alphas[i] = i / TRAIL_SEGMENTS;
        }
        const trailGeo = track(new THREE.BufferGeometry());
        const posAttr = new THREE.BufferAttribute(positions, 3);
        posAttr.setUsage(THREE.DynamicDrawUsage);
        trailGeo.setAttribute('position', posAttr);
        trailGeo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

        const trailMat = track(
          new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: {
              uColor: { value: new THREE.Color(0xfff7e6) },
            },
            vertexShader: `
              attribute float aAlpha;
              varying float vAlpha;
              void main() {
                vAlpha = aAlpha;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              uniform vec3 uColor;
              varying float vAlpha;
              void main() {
                gl_FragColor = vec4(uColor, pow(vAlpha, 2.5) * 0.65);
              }
            `,
          })
        );
        const trailLine = new THREE.Line(trailGeo, trailMat);
        trailLine.frustumCulled = false;
        trailLine.renderOrder = 6;
        globeGroup.add(trailLine);

        return { mesh, spec, posAttr, baseScale: cfg.scale };
      })
      .filter(Boolean) as {
      mesh: THREE.Group;
      spec: ArcSpec;
      posAttr: THREE.BufferAttribute;
      baseScale: number;
    }[];

    jetlinerKit.disposables.forEach((d) => track(d));

    // 12. Throttled pointer raycast picking (108 airports + exact 241-country surface lookup!)
    let lastPickTime = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickAirport = (): GlobeHubSpec | null => {
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObject(hitInstanced, false);
      if (hits.length > 0 && hits[0].instanceId !== undefined) {
        return GLOBE_HUBS[hits[0].instanceId] || null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastPickTime < 45) return;
      lastPickTime = now;

      if (e.buttons) {
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      updatePointerNdc(e);
      const hub = pickAirport();
      if (hub) {
        renderer.domElement.style.cursor = 'pointer';
        setHoveredHub(hub);
        setHoveredCountry(null);
        return;
      }

      setHoveredHub(null);
      const globeHits = _raycaster.intersectObject(globeMesh, false);
      if (globeHits.length > 0) {
        _hitNormal.copy(globeHits[0].point).normalize();
        const { lat, lon } = vec3ToLatLon(_hitNormal);
        const country = findCountryAtLatLon(lat, lon);
        setHoveredCountry(country);
        renderer.domElement.style.cursor = 'grab';
      } else {
        setHoveredCountry(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      renderer.domElement.style.cursor = 'grab';
      if (moved > 6) return;

      updatePointerNdc(e);
      const hub = pickAirport();
      if (hub) {
        setSelectedHub(hub);
        setHoveredCountry(null);
        setIsRotating(false);
        focusTriggerRef.current = { hub, nonce: Date.now() };
      }
    };

    const onPointerLeave = () => {
      setHoveredHub(null);
      setHoveredCountry(null);
      renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const clock = new THREE.Clock();
    let simTime = 0;
    let curDayFill = 0;
    let curNightMode = 0;

    const afterDraw = (cb: () => void) => {
      if (disposed || contextLost || gl.isContextLost()) return;
      const gl2 = gl as WebGL2RenderingContext;
      const sync = gl2.fenceSync ? gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl2.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed || contextLost || gl2.isContextLost()) {
          if (!gl2.isContextLost()) gl2.deleteSync(sync);
          return;
        }
        const state = gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
        if (state === gl2.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl2.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed || contextLost || gl.isContextLost()) {
        if (!disposed && !contextLost && gl.isContextLost()) {
          triggerContextRecovery();
        }
        return;
      }

      const rawDt = Math.min(clock.getDelta(), 0.05);
      if ((!isVisible || document.hidden) && simTime > 0.1) {
        frameId = window.setTimeout(tick, document.hidden ? 500 : 180);
        return;
      }

      const dt = prefersReducedMotion ? 0 : rawDt;
      simTime += dt;

      const preset = presetRef.current;
      const targetDay = preset === 'day' ? 1 : 0;
      const targetNight = preset === 'night' ? 1 : 0;
      curDayFill = THREE.MathUtils.damp(curDayFill, targetDay, 5.2, rawDt);
      curNightMode = THREE.MathUtils.damp(curNightMode, targetNight, 5.2, rawDt);

      const cloudDrift = (simTime * 0.0022) % 1;
      earthMat.uniforms.uCloudOffset.value = cloudDrift;
      earthMat.uniforms.uDayFill.value = curDayFill;
      earthMat.uniforms.uNightMode.value = curNightMode;
      earthMat.uniforms.uGlowIntensity.value = intensityRef.current;

      cloudMat.uniforms.uCloudOffset.value = cloudDrift;
      cloudMat.uniforms.uDayFill.value = curDayFill;
      cloudMat.uniforms.uNightMode.value = curNightMode;

      atmosMat.uniforms.uDayFill.value = curDayFill;
      atmosMat.uniforms.uNightMode.value = curNightMode;
      atmosMat.uniforms.uIntensity.value = intensityRef.current;

      starMat.uniforms.uTime.value = simTime;

      // Smoothly fade country borders & cartographic labels overlay
      const targetBorderOpacity = showBordersRef.current
        ? THREE.MathUtils.lerp(0.9, 0.58, curNightMode)
        : 0.0;
      borderSphereMat.opacity = THREE.MathUtils.damp(
        borderSphereMat.opacity,
        targetBorderOpacity,
        6.5,
        rawDt
      );
      borderSphereMesh.visible = borderSphereMat.opacity > 0.01;

      // Sync exact 3D illuminated country border polygon
      syncCountryHighlight(activeCountryRef.current);
      activeBorderMat.opacity = THREE.MathUtils.damp(
        activeBorderMat.opacity,
        showBordersRef.current ? 0.88 : 0.45,
        6.0,
        rawDt
      );

      sunLight.intensity = THREE.MathUtils.lerp(2.35, 1.35, curNightMode);
      hemi.intensity = THREE.MathUtils.lerp(0.88, 1.25, curDayFill);

      // Handle airport focus or camera reset
      if (focusTriggerRef.current && focusTriggerRef.current.nonce !== lastFocusNonce) {
        lastFocusNonce = focusTriggerRef.current.nonce;
        const { lat, lon } = focusTriggerRef.current.hub;
        const dist = THREE.MathUtils.clamp(camera.position.length(), 2.55, 3.65);
        latLonToVec3(lat, lon, dist, _focusDest);
        activeFocusTarget = _focusDest;
      }

      if (resetTriggerRef.current !== lastResetCount) {
        lastResetCount = resetTriggerRef.current;
        latLonToVec3(defaultCamLat, defaultCamLon, defaultCamDist, _focusDest);
        activeFocusTarget = _focusDest;
      }

      if (activeFocusTarget) {
        _sphericalCur.setFromVector3(camera.position);
        _sphericalDest.setFromVector3(activeFocusTarget);
        let dTheta = _sphericalDest.theta - _sphericalCur.theta;
        if (dTheta > Math.PI) dTheta -= Math.PI * 2;
        if (dTheta < -Math.PI) dTheta += Math.PI * 2;
        const alpha = 1 - Math.exp(-5.0 * rawDt);
        _sphericalCur.theta += dTheta * alpha;
        _sphericalCur.phi = THREE.MathUtils.damp(_sphericalCur.phi, _sphericalDest.phi, 5.0, rawDt);
        _sphericalCur.radius = THREE.MathUtils.damp(
          _sphericalCur.radius,
          _sphericalDest.radius,
          5.0,
          rawDt
        );
        camera.position.setFromSpherical(_sphericalCur);
        if (camera.position.distanceTo(activeFocusTarget) < 0.025) {
          activeFocusTarget = null;
        }
      }

      controls.autoRotate = rotatingRef.current && !activeFocusTarget && !prefersReducedMotion;
      controls.update();

      // Active airport beacon & linked route illumination
      const activeCode = activeHubCodeRef.current;
      positionActiveBeacon(activeCode);

      for (const arc of fleetArcs) {
        arc.material.uniforms.uTime.value = simTime;
        const linked = arc.fromCode === activeCode || arc.toCode === activeCode;
        arc.highlight = THREE.MathUtils.damp(arc.highlight, linked ? 1.0 : 0.16, 6.0, rawDt);
        arc.material.uniforms.uHighlight.value = arc.highlight;
      }

      // Animate sculpted swept-wing jetliners + fading contrail wakes
      for (const { mesh, spec, posAttr, baseScale } of aircraftFleet) {
        const t = (simTime * spec.speed + spec.phase) % 1;
        spec.curve.getPointAt(t, _vecPos);
        spec.curve.getTangentAt(t, _vecTangent);
        mesh.position.copy(_vecPos);

        const envScale =
          THREE.MathUtils.smoothstep(t, 0.0, 0.06) *
          (1 - THREE.MathUtils.smoothstep(t, 0.94, 1.0));
        mesh.scale.setScalar(baseScale * (0.35 + 0.65 * envScale));

        _vecUp.copy(_vecPos).normalize();
        _vecTarget.copy(_vecPos).add(_vecTangent);
        _matLook.lookAt(_vecTarget, _vecPos, _vecUp);
        _quatTarget.setFromRotationMatrix(_matLook);
        mesh.quaternion.copy(_quatTarget);

        const trailLen = 0.135;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i <= TRAIL_SEGMENTS; i++) {
          const frac = i / TRAIL_SEGMENTS;
          const sampleT = Math.max(0.0005, t - (1 - frac) * trailLen);
          spec.curve.getPointAt(sampleT, _trailPt);
          arr[i * 3] = _trailPt.x;
          arr[i * 3 + 1] = _trailPt.y;
          arr[i * 3 + 2] = _trailPt.z;
        }
        posAttr.needsUpdate = true;
      }

      if (disposed || contextLost || gl.isContextLost()) {
        if (!disposed && !contextLost && gl.isContextLost()) {
          triggerContextRecovery();
        }
        return;
      }

      renderer.render(scene, camera);

      if (disposed || contextLost || gl.isContextLost()) {
        if (!disposed && !contextLost && gl.isContextLost()) {
          triggerContextRecovery();
        }
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const applyResize = () => {
      if (!container || disposed || contextLost || gl.isContextLost()) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 430;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(applyResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      io.disconnect();
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      renderer.debug.onShaderError = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [retryNonce]);

  const activeHubInfo = hoveredHub || selectedHub;
  const showingCountryReadout = Boolean(!hoveredHub && hoveredCountry);
  const presetLabel =
    lightingPreset === 'orbital'
      ? 'Orbital'
      : lightingPreset === 'day'
        ? 'Daylight'
        : 'Night';

  return (
    <div
      className={`relative select-none overflow-hidden bg-[radial-gradient(circle_at_50%_46%,#0b1f38_0%,#051020_54%,#020812_100%)] ${className}`}
    >
      {/* Dedicated isolated WebGL canvas mount (100% unobstructed center & top-right) */}
      <div
        ref={mountRef}
        role="region"
        aria-label="Interactive 3D Global Country & Airport Route Network"
        className="w-full h-full"
      />

      {contextError && (
        <div className="absolute inset-0 z-10 pb-14 flex flex-col items-center justify-center gap-3 px-6 text-center bg-[#040d1a]/95">
          <Globe2 className="w-9 h-9 text-[#67C7F5]" />
          <div className="space-y-1 max-w-xs">
            <p className="text-sm font-semibold text-white">3D Globe Paused</p>
            <p className="text-xs text-slate-300">
              Graphics memory was reset by your device. Reload the globe or browse airports below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#DEC17E] text-[#071526] text-xs font-semibold hover:bg-[#f7c44d] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reload 3D Globe</span>
          </button>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (solid dark surface, zero backdrop-blur over WebGL) */}
      <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-none flex justify-center">
        {!dockOpen ? (
          <div className="pointer-events-auto w-full flex items-center justify-between gap-2 rounded-xl bg-[#051120]/95 border border-white/15 px-3 py-2 text-white shadow-[0_12px_32px_rgba(0,0,0,0.48)]">
            {showingCountryReadout ? (
              <div className="flex items-center gap-2 min-w-0">
                <MapIcon className="w-3.5 h-3.5 text-[#DEC17E] shrink-0" />
                <span className="text-xs font-semibold text-white truncate">{hoveredCountry}</span>
                <span className="hidden sm:inline text-[11px] text-slate-400 truncate">
                  ·{' '}
                  {hoveredCountryHubCount > 0
                    ? `${hoveredCountryHubCount} major hub${hoveredCountryHubCount > 1 ? 's' : ''} pinned`
                    : 'Active IATA coverage'}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-xs font-bold tracking-wide text-[#DEC17E] shrink-0">
                  {activeHubInfo.code}
                </span>
                <span className="text-xs font-semibold text-white truncate">
                  {activeHubInfo.city}
                </span>
                <span className="hidden sm:inline text-[11px] text-slate-400 truncate">
                  · {activeHubInfo.country}
                </span>
              </div>
            )}

            <div className="flex items-center gap-1.5 shrink-0">
              {onSelectHub && (
                <button
                  type="button"
                  onClick={() => onSelectHub(activeHubInfo)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#DEC17E] text-[#071526] text-[11px] font-semibold hover:bg-[#f7c44d] transition-colors cursor-pointer"
                  title={`Quote flight to ${activeHubInfo.city} (${activeHubInfo.code})`}
                >
                  <span>Quote</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setDockOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-[11px] font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
                aria-label="Open airports and globe controls"
              >
                <SlidersHorizontal className="w-3 h-3 text-[#67C7F5]" />
                <span>Airports</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="pointer-events-auto w-full rounded-xl bg-[#051120]/96 border border-white/15 px-3 py-2.5 text-white shadow-[0_16px_42px_rgba(0,0,0,0.6)] space-y-2">
            {/* Row 1: Active hub readout + view toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-mono text-xs font-bold text-[#DEC17E] shrink-0">
                  {activeHubInfo.code}
                </span>
                <span className="text-xs font-semibold text-white truncate">
                  {activeHubInfo.city}
                </span>
                <span className="hidden sm:inline text-[11px] text-slate-400 truncate">
                  ({activeHubInfo.country})
                </span>
                {onSelectHub && (
                  <button
                    type="button"
                    onClick={() => onSelectHub(activeHubInfo)}
                    className="inline-flex items-center gap-0.5 ml-1 text-[11px] font-semibold text-[#67C7F5] hover:text-white transition-colors shrink-0 cursor-pointer"
                  >
                    <span>Quote</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={cycleLightingPreset}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-medium text-slate-100 transition-colors cursor-pointer"
                  title="Switch orbital lighting"
                >
                  {lightingPreset === 'orbital' ? (
                    <Globe2 className="w-3 h-3 text-[#67C7F5]" />
                  ) : lightingPreset === 'day' ? (
                    <Sun className="w-3 h-3 text-[#DEC17E]" />
                  ) : (
                    <Moon className="w-3 h-3 text-indigo-300" />
                  )}
                  <span>{presetLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowBorders((b) => !b)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    showBorders
                      ? 'bg-[#67C7F5]/20 text-[#9ce0ff] border border-[#67C7F5]/40'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                  title="Toggle country borders & labels"
                >
                  <MapIcon className="w-3 h-3" />
                  <span className="hidden sm:inline">Borders</span>
                </button>
                <button
                  type="button"
                  onClick={resetCameraView}
                  className="inline-flex items-center justify-center p-1 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 transition-colors cursor-pointer"
                  title="Reset view"
                  aria-label="Reset camera view"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setDockOpen(false)}
                  aria-label="Collapse globe controls"
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Row 2: Region filter tabs + instant IATA / country search */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {REGIONS.map((r) => {
                  const active = regionFilter === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRegionFilter(r.id)}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-white/10'
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
              <div className="relative w-full sm:w-36 shrink-0">
                <Search className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={airportQuery}
                  onChange={(e) => setAirportQuery(e.target.value)}
                  placeholder="IATA or country..."
                  aria-label="Filter globe airports by code, city, or country"
                  className="w-full pl-6 pr-2 py-0.5 rounded-md bg-white/10 border border-white/10 text-[10px] text-white placeholder:text-slate-400 focus:outline-none focus:border-[#67C7F5]"
                />
              </div>
            </div>

            {/* Row 3: Scrollable chip strip across all 108 interactive international airports */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {filteredHubs.length === 0 ? (
                <span className="text-[10px] text-slate-400 py-0.5">
                  No matching hubs — try DXB, ISB, LHR, DOH, KUL, JFK…
                </span>
              ) : (
                filteredHubs.map((hub) => {
                  const active = selectedHub.code === hub.code;
                  return (
                    <button
                      key={hub.code}
                      type="button"
                      onClick={() => focusHub(hub)}
                      title={`${hub.airportName} — ${hub.city}, ${hub.country}`}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] transition-colors shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#DEC17E] text-[#051120] font-bold'
                          : hub.tier === 'primary'
                            ? 'bg-white/12 text-white hover:bg-white/20 font-semibold'
                            : 'bg-white/8 text-slate-300 hover:bg-white/18 hover:text-white font-medium'
                      }`}
                    >
                      <span className="font-mono">{hub.code}</span>
                      <span className={`text-[9px] ${active ? 'text-[#051120]/80' : 'text-slate-400'}`}>
                        {hub.city.split(' ')[0]}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
