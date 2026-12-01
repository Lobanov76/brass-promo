import {useMemo} from 'react';
import * as THREE from 'three';

// Профессиональные парикмахерские ножницы, деталь за деталью (по фото-референсу Артёма).
// Реализм металла даёт не цвет, а форма: отражение меняется только там, где меняется нормаль.
// Поэтому лезвие — не плоская пластина, а настоящее сечение: скруглённая спинка, выпуклая
// внешняя грань, узкая фаска заточки вдоль кромки, вогнутая (hollow-ground) внутренняя сторона.
// Хвостовики, кольца и упор — гладкие «трубки» овального сечения, кольцо и хвостовик одного
// сечения, поэтому перетекают друг в друга без шва.
// Единицы: 1 ≈ 3 см. Винт — в начале координат, лезвия смотрят в +X, внешняя сторона — +Z.

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---------- лезвие: параметрическая поверхность по сечениям ----------
const TIP_X = 3.66;
const ROOT_X = -0.17; // корень лезвия спрятан в диске у винта
const spineY = (x: number) => {
  if (x < 0.3) return 0.13 + 0.15 * smooth(ROOT_X, 0.3, x); // скругляется в диск у винта
  const k = (x - 0.3) / (TIP_X - 0.3);
  return 0.28 * Math.pow(1 - k, 0.8) + 0.004;
};
const edgeY = () => -0.012;
const thick = (u: number) => 0.012 + 0.028 * Math.pow(1 - u, 0.6);

const buildBlade = () => {
  const NU = 220;
  const NV = 18; // точек на грани
  const ARC = 7;
  const pos: number[] = [];
  const uv: number[] = [];
  let M = 0;
  for (let i = 0; i <= NU; i++) {
    const u = i / NU;
    const x = ROOT_X + (TIP_X - ROOT_X) * u;
    const ys = spineY(x);
    const w = Math.max(0.0005, ys - edgeY());
    const T = thick(u);
    const zf = (v: number) => {
      const s = smooth(0.8, 1, v); // фаска заточки
      return T * (1 - 0.22 * v) * (1 - s) + 0.0015 * s;
    };
    const zb = (v: number) => -(T * 0.55 * (1 - v) + 0.0015) + T * 0.22 * Math.sin(Math.PI * v); // вогнутая внутренняя
    const ring: [number, number][] = [];
    for (let j = 0; j <= NV; j++) {
      const v = j / NV;
      ring.push([ys - v * w, zf(v)]);
    }
    for (let j = NV - 1; j >= 0; j--) {
      const v = j / NV;
      ring.push([ys - v * w, zb(v)]);
    }
    // скруглённая спинка: дуга от внутренней грани к внешней
    const z0 = zb(0);
    const z1 = zf(0);
    const zc = (z0 + z1) / 2;
    const r = (z1 - z0) / 2;
    for (let k = 1; k <= ARC; k++) {
      const a = -Math.PI / 2 + (Math.PI * k) / (ARC + 1);
      ring.push([ys + r * 0.7 * Math.cos(a), zc + r * Math.sin(a)]);
    }
    M = ring.length;
    ring.forEach(([y, z], j) => {
      pos.push(x, y, z);
      uv.push(u, j / M);
    });
  }
  const idx: number[] = [];
  for (let i = 0; i < NU; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * M + j;
      const b = i * M + ((j + 1) % M);
      const c = (i + 1) * M + j;
      const d = (i + 1) * M + ((j + 1) % M);
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

// ---------- «трубка» овального сечения вдоль кривой в плоскости XY ----------
// a(t) — полуширина в плоскости ножниц, b(t) — полутолщина по Z.
const sweep = (pts: THREE.Vector2[], closed: boolean, a: (t: number) => number, b: (t: number) => number, radial = 28) => {
  const n = pts.length;
  const pos: number[] = [];
  const nrm: number[] = [];
  const uv: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = closed ? i / n : i / (n - 1);
    const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const p1 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const tan = new THREE.Vector2().subVectors(p1, p0).normalize();
    const N = new THREE.Vector3(-tan.y, tan.x, 0);
    const A = a(t);
    const B = b(t);
    for (let j = 0; j < radial; j++) {
      const th = (j / radial) * Math.PI * 2;
      const c = Math.cos(th);
      const s = Math.sin(th);
      pos.push(pts[i].x + N.x * A * c, pts[i].y + N.y * A * c, B * s);
      const nn = new THREE.Vector3(N.x * (c / A), N.y * (c / A), s / B).normalize();
      nrm.push(nn.x, nn.y, nn.z);
      uv.push(t, j / radial);
    }
  }
  const idx: number[] = [];
  const rows = closed ? n : n - 1;
  for (let i = 0; i < rows; i++) {
    const i2 = (i + 1) % n;
    for (let j = 0; j < radial; j++) {
      const j2 = (j + 1) % radial;
      // порядок обхода согласован с внешними нормалями (иначе металл «белеет» как при скользящем взгляде)
      idx.push(i * radial + j, i * radial + j2, i2 * radial + j, i * radial + j2, i2 * radial + j2, i2 * radial + j);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
};

const ellipsePts = (cx: number, cy: number, rx: number, ry: number, n = 160) =>
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return new THREE.Vector2(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
  });

// Диск у винта и головка винта — тела вращения со скруглённой кромкой
const lathe = (profile: [number, number][]) => {
  const g = new THREE.LatheGeometry(
    profile.map(([r, h]) => new THREE.Vector2(r, h)),
    96,
  );
  g.rotateX(Math.PI / 2); // ось вращения → Z
  return g;
};

// ---------- сборка ----------
const RING_RX = 0.37;
const RING_RY = 0.34;
const RING_A = 0.066; // ширина ободка кольца в плоскости
const RING_B = 0.06; // толщина ободка по Z
const RING_Y = -0.62;

const buildGeometry = () => {
  const half = (ringX: number) => {
    const ang = THREE.MathUtils.degToRad(40);
    const attach = new THREE.Vector2(ringX + RING_RX * Math.cos(ang), RING_Y + RING_RY * Math.sin(ang));
    const curve = new THREE.QuadraticBezierCurve(new THREE.Vector2(0.02, -0.01), new THREE.Vector2(-0.85, -0.06), attach);
    const shank = sweep(
      curve.getPoints(80),
      false,
      (t) => 0.13 - (0.13 - RING_A) * smooth(0, 1, t), // от широкого у винта к ширине ободка
      (t) => 0.042 + (RING_B - 0.042) * t,
    );
    const ring = sweep(ellipsePts(ringX, RING_Y, RING_RX, RING_RY), true, () => RING_A, () => RING_B);
    const insert = sweep(ellipsePts(ringX, RING_Y, RING_RX - RING_A - 0.024, RING_RY - RING_A - 0.024), true, () => 0.03, () => 0.052, 20);
    return {shank, ring, insert, ringX};
  };
  // упор для пальца на длинном кольце: выходит из ободка снизу-сзади, короткий, сужается
  const lx = -2.3;
  const startA = THREE.MathUtils.degToRad(215);
  const s0 = new THREE.Vector2(lx + RING_RX * Math.cos(startA), RING_Y + RING_RY * Math.sin(startA));
  const tangCurve = new THREE.QuadraticBezierCurve(s0, new THREE.Vector2(s0.x - 0.12, s0.y - 0.2), new THREE.Vector2(s0.x - 0.34, s0.y - 0.24));
  const tangEnd = tangCurve.getPoint(1);
  return {
    blade: buildBlade(),
    boss: lathe([
      [0, -0.04],
      [0.17, -0.04],
      [0.2, -0.03],
      [0.205, 0],
      [0.2, 0.03],
      [0.17, 0.04],
      [0, 0.04],
    ]),
    upper: half(-1.95), // кольцо большого пальца — короче
    lower: half(-2.3), // кольцо для пальцев — длиннее (офсет-ручка)
    tang: sweep(tangCurve.getPoints(40), false, (t) => 0.04 - 0.018 * t, (t) => 0.045 - 0.02 * t, 20),
    tangTip: new THREE.SphereGeometry(0.03, 24, 16),
    tangEnd: new THREE.Vector3(tangEnd.x, tangEnd.y, 0),
    screw: lathe([
      [0, 0.032],
      [0.05, 0.03],
      [0.09, 0.02],
      [0.112, 0.006],
      [0.115, 0],
      [0, 0],
    ]),
    slot: new THREE.BoxGeometry(0.17, 0.018, 0.02),
  };
};

type Geo = ReturnType<typeof buildGeometry>;

export type ScissorsMaterials = {
  blade: THREE.Material;
  handle: THREE.Material;
  screw: THREE.Material;
  insert: THREE.Material;
  copper: THREE.Material;
};

const Half: React.FC<{side: 1 | -1; angle: number; mats: ScissorsMaterials; g: Geo}> = ({side, angle, mats, g}) => {
  const h = side === 1 ? g.upper : g.lower;
  // вторая половина повёрнута на 180° вокруг X: к зрителю — её внутренняя (вогнутая) сторона, как у настоящих ножниц
  return (
    <group rotation={[0, 0, (side * angle) / 2]} scale={[1, side, side]} position={[0, 0, side * 0.043]}>
      <mesh geometry={g.blade} material={mats.blade} castShadow receiveShadow />
      <mesh geometry={g.boss} material={mats.handle} castShadow />
      <mesh geometry={h.shank} material={mats.handle} castShadow receiveShadow />
      <mesh geometry={h.ring} material={mats.handle} castShadow receiveShadow />
      <mesh geometry={h.insert} material={mats.insert} />
      {side === -1 && (
        <>
          <mesh geometry={g.tang} material={mats.handle} castShadow />
          <mesh geometry={g.tangTip} material={mats.handle} position={g.tangEnd} />
        </>
      )}
    </group>
  );
};

export const Scissors: React.FC<{open: number; mats: ScissorsMaterials}> = ({open, mats}) => {
  // open: 0 — закрыты, 1 — раскрыты (~32°)
  const g = useMemo(buildGeometry, []);
  const angle = THREE.MathUtils.degToRad(1 + open * 31);
  return (
    <group>
      <Half side={1} angle={angle} mats={mats} g={g} />
      <Half side={-1} angle={angle} mats={mats} g={g} />
      <mesh geometry={g.screw} material={mats.screw} position={[0, 0, 0.083]} castShadow />
      <mesh geometry={g.slot} position={[0, 0, 0.11]} rotation={[0, 0, 0.6]}>
        <meshStandardMaterial color="#2A1A0A" metalness={0.5} roughness={0.6} />
      </mesh>
    </group>
  );
};

// Микрорельеф металла: продольные риски шлифовки (вдоль U = вдоль лезвия) → roughnessMap.
// Без него идеальный металл выглядит как пластиковая игрушка.
const brushed = (seed: number) => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const x = c.getContext('2d')!;
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  x.fillStyle = 'rgb(128,128,128)';
  x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 1400; i++) {
    const y = rnd() * 256;
    const v = 95 + rnd() * 75;
    x.fillStyle = `rgba(${v},${v},${v},${0.25 + rnd() * 0.5})`;
    x.fillRect(rnd() * 512 - 100, y, 80 + rnd() * 500, 0.6 + rnd() * 1.2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

export const useBrassMaterials = (): ScissorsMaterials =>
  useMemo(() => {
    const rough = brushed(11);
    const rough2 = brushed(29);
    rough2.repeat.set(3, 1);
    return {
      // позолота: F0 золота ≈ (1.0, 0.78, 0.34), чуть приглушено — иначе «мультяшный» жёлтый
      blade: new THREE.MeshPhysicalMaterial({
        color: '#F3C66E',
        metalness: 1,
        roughness: 0.26,
        roughnessMap: rough,
        envMapIntensity: 1.3,
        side: THREE.DoubleSide,
      }),
      handle: new THREE.MeshPhysicalMaterial({
        color: '#F1BE5E',
        metalness: 1,
        roughness: 0.3,
        roughnessMap: rough2,
        envMapIntensity: 1.3,
        side: THREE.DoubleSide,
      }),
      screw: new THREE.MeshPhysicalMaterial({color: '#D9A85A', metalness: 1, roughness: 0.22, envMapIntensity: 1.2}),
      insert: new THREE.MeshPhysicalMaterial({color: '#EDE9E1', metalness: 0, roughness: 0.5, envMapIntensity: 2.2, emissive: '#1C1A16', side: THREE.DoubleSide}),
      copper: new THREE.MeshPhysicalMaterial({color: '#C8743A', metalness: 1, roughness: 0.2}),
    };
  }, []);
