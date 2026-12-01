import {Environment, Lightformer} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect} from 'react';
import {useVideoConfig} from 'remotion';
import * as THREE from 'three';

// Предметная студия для полированного металла (скиллы threejs-lighting / threejs-materials):
// металл почти не рассеивает свет — он ОТРАЖАЕТ окружение. Поэтому реализм делает окружение:
// тёмная нейтральная студия + несколько резких белых софтбоксов и полосок. Между ними — темнота,
// отсюда контраст «яркий блик / глубокая тень» на гранях, как на настоящей фотосъёмке ювелирки.
// Цветные (оранжевые) источники убраны: они красили золото в пластиковый оранжевый.

export type Cam = {pos: [number, number, number]; look: [number, number, number]; fov?: number};

const CameraRig: React.FC<{cam: Cam}> = ({cam}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...cam.pos);
    (camera as THREE.PerspectiveCamera).fov = cam.fov ?? 32;
    camera.lookAt(new THREE.Vector3(...cam.look));
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  });
  return null;
};

export const Stage: React.FC<{
  cam: Cam;
  children: React.ReactNode;
  floor?: boolean;
  exposure?: number;
  glint?: number; // x бегущей полоски света: блик скользит по лезвию (окружение пересчитывается каждый кадр)
}> = ({cam, children, exposure = 1, glint}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      gl={{antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.AgXToneMapping, toneMappingExposure: exposure}}
      dpr={1}
      camera={{position: cam.pos, fov: cam.fov ?? 32, near: 0.1, far: 100}}
    >
      <CameraRig cam={cam} />
      {/* прямой свет — только мягкий ключ для объёма вставок и теней; металл живёт отражениями */}
      <directionalLight position={[-3, 6, 6]} intensity={1.2} color="#FFF6EA" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <ambientLight intensity={0.05} />

      <Environment resolution={512} frames={glint === undefined ? 1 : Infinity}>
        <color attach="background" args={['#070707']} />
        {/* ключевой большой софтбокс сверху-спереди */}
        <Lightformer form="rect" intensity={3.2} color="#FFF5E8" position={[0, 5, 5]} scale={[9, 3, 1]} target={[0, 0, 0]} />
        {/* узкие вертикальные стрипы по бокам — дают тонкие длинные блики вдоль лезвий */}
        <Lightformer form="rect" intensity={5} color="#FFFFFF" position={[6.5, 0.5, 3]} scale={[0.6, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#FFF1DC" position={[-6.5, 0.5, 3.5]} scale={[0.5, 9, 1]} target={[0, 0, 0]} />
        {/* горизонтальная полоса снизу — отражение «стола», подсвечивает нижние грани */}
        <Lightformer form="rect" intensity={1.6} color="#FFF3E2" position={[0, -5, 4]} scale={[12, 1.2, 1]} target={[0, 0, 0]} />
        {/* тёплый контровой сзади — едва заметное золотое свечение по силуэту */}
        <Lightformer form="rect" intensity={1.5} color="#FFC37A" position={[0, 2, -7]} scale={[10, 2, 1]} target={[0, 0, 0]} />
        {/* большой фронтальный софтбокс над камерой — именно его «видят» грани, смотрящие на зрителя;
            выпуклое сечение лезвия превращает его в градиент от яркого к тёмному */}
        <Lightformer form="rect" intensity={2.2} color="#FFF8EE" position={[0, 4, 9]} scale={[14, 3.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.9} color="#FFFFFF" position={[0, -2.5, 9]} scale={[14, 1.2, 1]} target={[0, 0, 0]} />
        {glint !== undefined && <Lightformer form="rect" intensity={16} color="#FFFFFF" position={[glint, 0.5, 7]} scale={[0.5, 12, 1]} target={[0, 0, 0]} />}
      </Environment>

      {children}
    </ThreeCanvas>
  );
};
