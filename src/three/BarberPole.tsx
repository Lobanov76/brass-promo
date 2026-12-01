import {useMemo} from 'react';
import * as THREE from 'three';

// Барберский столб: стеклянная колба (transmission) + вращающиеся спиральные полосы + латунные колпаки.
const stripeTexture = () => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#F4EDE0';
  g.fillRect(0, 0, 512, 512);
  const stripes = ['#D96B27', '#F4EDE0', '#24150F', '#F4EDE0'];
  for (let i = -8; i < 16; i++) {
    g.fillStyle = stripes[((i % 4) + 4) % 4];
    g.beginPath();
    const x = i * 64;
    g.moveTo(x, 0);
    g.lineTo(x + 64, 0);
    g.lineTo(x + 64 + 512, 512);
    g.lineTo(x + 512, 512);
    g.closePath();
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export const BarberPole: React.FC<{spin: number}> = ({spin}) => {
  const tex = useMemo(stripeTexture, []);
  tex.offset.set(0, -spin);
  const brass = useMemo(
    () => new THREE.MeshPhysicalMaterial({color: '#D9B16A', metalness: 1, roughness: 0.2, clearcoat: 0.4}),
    [],
  );
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[0.42, 0.42, 3.2, 64, 1, true]} />
        <meshStandardMaterial map={tex} roughness={0.45} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.55, 0.55, 3.3, 64, 1, true]} />
        <meshPhysicalMaterial
          transmission={1}
          thickness={0.25}
          roughness={0.04}
          ior={1.45}
          transparent
          color="#fff6ea"
          envMapIntensity={1.4}
        />
      </mesh>
      {[1.78, -1.78].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh material={brass} castShadow>
            <cylinderGeometry args={[0.66, 0.66, 0.22, 64]} />
          </mesh>
          <mesh material={brass} position={[0, y > 0 ? 0.28 : -0.24, 0]}>
            {y > 0 ? <sphereGeometry args={[0.42, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /> : <cylinderGeometry args={[0.3, 0.5, 0.26, 48]} />}
          </mesh>
        </group>
      ))}
    </group>
  );
};
