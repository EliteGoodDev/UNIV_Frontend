import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import {
  Engine,
  Scene,
  Vector3,
  HemisphericLight,
  ArcRotateCamera,
  MeshBuilder,
  StandardMaterial,
  Color3,
  Animation,
  Mesh,
  PointLight,
  GlowLayer,
  Color4,
  EasingFunction,
  CircleEase,
  ParticleSystem,
  Texture,
  SceneLoader,
  AbstractMesh,
  CubeTexture,
  DynamicTexture,
  TransformNode,
  Quaternion
} from '@babylonjs/core';
import '@babylonjs/loaders/glTF';

const TEXTURE_SIZE = {
  mobile: 1024,
  desktop: 2048
};

const TEXTURE_QUALITY = {
  format: Texture.BILINEAR_SAMPLINGMODE,
  mipmap: true,
  optimizeSize: true
};

const loadModel = async (
  scene: Scene,
  planetDir: string,
  isMobile: boolean
): Promise<AbstractMesh[]> => {
  try {
    const result = await SceneLoader.ImportMeshAsync("", planetDir, 'planet.glb', scene, null, ".glb");
    
    result.meshes.forEach(mesh => {
      if (mesh.material instanceof StandardMaterial) {
        const material = mesh.material;

        if (material.diffuseTexture) {
          const newTexture = new Texture(material.diffuseTexture.name, scene, {
            samplingMode: TEXTURE_QUALITY.format,
            noMipmap: !TEXTURE_QUALITY.mipmap
          });
          material.diffuseTexture = newTexture;
          if (TEXTURE_QUALITY.optimizeSize) {
            const size = isMobile ? TEXTURE_SIZE.mobile : TEXTURE_SIZE.desktop;
            newTexture.scale(newTexture.getSize().width / size);
          }
        }

        if (material.bumpTexture) {
          const newTexture = new Texture(material.bumpTexture.name, scene, {
            samplingMode: TEXTURE_QUALITY.format,
            noMipmap: !TEXTURE_QUALITY.mipmap
          });
          material.bumpTexture = newTexture;
        }

        if (material.emissiveTexture) {
          const newTexture = new Texture(material.emissiveTexture.name, scene, {
            samplingMode: TEXTURE_QUALITY.format,
            noMipmap: !TEXTURE_QUALITY.mipmap
          });
          material.emissiveTexture = newTexture;
        }
      }
    });

    return result.meshes;
  } catch (error) {
    console.error("Error loading model:", error);
    
    const defaultSphere = MeshBuilder.CreateSphere("defaultSphere", { 
      diameter: 1,
      segments: 32 
    }, scene);
    
    const defaultMaterial = new StandardMaterial("defaultMaterial", scene);
    defaultMaterial.emissiveColor = new Color3(1, 1, 1);
    defaultSphere.material = defaultMaterial;

    return [defaultSphere];
  }
};

interface PlanetData {
  name: string;
  dailyRewards: number;
  compoundsRequired: number;
  modelPath: string;
  size: number;
  mobileSize: number;
  glowColor: Color3;
  hasRings?: boolean;
}

const planets: PlanetData[] = [
  {
    name: 'Earth',
    dailyRewards: 4,
    compoundsRequired: 0,
    modelPath: '/models/earth/',
    size: 0.0009,
    mobileSize: 0.0009,
    glowColor: new Color3(0, 0, 0)
  },
  {
    name: 'Moon',
    dailyRewards: 5,
    compoundsRequired: 1,
    modelPath: '/models/moon/',
    size: 0.4,
    mobileSize: 0.28,
    glowColor: new Color3(0.5, 0.5, 0.5)
  },
  {
    name: 'Mercury',
    dailyRewards: 6,
    compoundsRequired: 3,
    modelPath: '/models/mercury/',
    size: 0.0009,
    mobileSize: 0.0009,
    glowColor: new Color3(0.3, 0.3, 0.2)
  },
  {
    name: 'Venus',
    dailyRewards: 7,
    compoundsRequired: 6,
    modelPath: '/models/venus/',
    size: 0.0009,
    mobileSize: 0.0009,
    glowColor: new Color3(1, 0.7, 0.3)
  },
  {
    name: 'Mars',
    dailyRewards: 8,
    compoundsRequired: 10,
    modelPath: '/models/mars/',
    size: 0.0009,
    mobileSize: 0.0009,
    glowColor: new Color3(1, 0.3, 0.2)
  },
  {
    name: 'Jupiter',
    dailyRewards: 9,
    compoundsRequired: 15,
    modelPath: '/models/jupiter/',
    size: 0.5,
    mobileSize: 0.5,
    glowColor: new Color3(0.9, 0.6, 0.3)
  },
  {
    name: 'Saturn',
    dailyRewards: 10,
    compoundsRequired: 21,
    modelPath: '/models/saturn/',
    size: 0.003,
    mobileSize: 0.003,
    glowColor: new Color3(0.8, 0.7, 0.5),
    hasRings: true
  },
  {
    name: 'Uranus',
    dailyRewards: 11,
    compoundsRequired: 28,
    modelPath: '/models/uranus/',
    size: 0.0009,
    mobileSize: 0.0009,
    glowColor: new Color3(0.4, 0.7, 0.8),
    hasRings: true
  },
  {
    name: 'Neptune',
    dailyRewards: 12,
    compoundsRequired: 36,
    modelPath: '/models/neptune/',
    size: 0.5,
    mobileSize: 0.3,
    glowColor: new Color3(0.2, 0.4, 1)
  },
  {
    name: 'Sun',
    dailyRewards: 14,
    compoundsRequired: 46,
    modelPath: '/models/sun/',
    size: 0.05,
    mobileSize: 0.05,
    glowColor: new Color3(1, 3, 0.3)
  }
];

const PlanetShowcase: React.FC = () => {
  const titleRef = useRef(null);
  const isInView = useInView(titleRef, { once: true, amount: 0.5 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPlanetIndex, setCurrentPlanetIndex] = React.useState(0);
  const sceneRef = useRef<Scene | null>(null);
  const planetMeshRef = useRef<TransformNode | null>(null);
  const defaultSphereRef = useRef<Mesh | null>(null);
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  const [isExpanded, setIsExpanded] = React.useState(true);
  const [isMobile, setIsMobile] = React.useState(window.innerWidth < 768);

  React.useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      if (mobile !== isMobile) {
        setIsMobile(mobile);
        if (sceneRef.current && planetMeshRef.current) {
          const currentPlanet = planets[currentPlanetIndex];
          const size = mobile ? currentPlanet.mobileSize : currentPlanet.size;
          planetMeshRef.current.scaling.setAll(size);
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobile, currentPlanetIndex]);

  const titleWords = "DISCOVER THE CELESTIAL BODIES".split(" ");

  const titleContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const titleWord = {
    hidden: { 
      opacity: 0, 
      y: -50,
      filter: "blur(10px)"
    },
    visible: { 
      opacity: 1, 
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.5,
        type: "spring",
        stiffness: 200,
        damping: 20
      }
    }
  };

  const navigatePlanet = (direction: 'prev' | 'next') => {
    if (isTransitioning) return;

    let newIndex = currentPlanetIndex;
    if (direction === 'prev') {
      newIndex = currentPlanetIndex === 0 ? planets.length - 1 : currentPlanetIndex - 1;
    } else {
      newIndex = currentPlanetIndex === planets.length - 1 ? 0 : currentPlanetIndex + 1;
    }
    
    setIsTransitioning(true);
    animatePlanetTransition(planets[newIndex], direction).then(() => {
      setCurrentPlanetIndex(newIndex);
      setIsTransitioning(false);
    });
  };

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new Engine(canvasRef.current, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      antialias: true,
      adaptToDeviceRatio: true
    });

    const scene = new Scene(engine);
    sceneRef.current = scene;

    scene.clearColor = new Color4(0.02, 0.02, 0.05, 1);
    scene.autoClear = true;
    scene.skipPointerMovePicking = true;

    const camera = new ArcRotateCamera(
      "camera",
      Math.PI / 2,
      Math.PI / 2,
      3,
      new Vector3(0, 0, 0),
      scene
    );
    
    const fixedRadius = 3;
    camera.setPosition(new Vector3(fixedRadius, 0, 0));
    camera.lowerRadiusLimit = fixedRadius;
    camera.upperRadiusLimit = fixedRadius;
    camera.inputs.clear();
    camera.detachControl();
    camera.alpha = Math.PI / 2;
    camera.beta = Math.PI / 2;

    const hemisphericLight = new HemisphericLight(
      "light",
      new Vector3(0, 1, 0),
      scene
    );
    hemisphericLight.intensity = 0.5;

    const pointLight = new PointLight(
      "pointLight",
      new Vector3(2, 2, -2),
      scene
    );
    pointLight.intensity = 1;

    const skybox = MeshBuilder.CreateBox("skyBox", { size: 1000.0 }, scene);
    const skyboxMaterial = new StandardMaterial("skyBox", scene);
    skyboxMaterial.backFaceCulling = false;
    skyboxMaterial.reflectionTexture = new CubeTexture(
      "/textures/space",
      scene
    );
    skyboxMaterial.reflectionTexture.coordinatesMode = Texture.SKYBOX_MODE;
    skyboxMaterial.diffuseColor = new Color3(0, 0, 0);
    skyboxMaterial.specularColor = new Color3(0, 0, 0);
    skybox.material = skyboxMaterial;

    const createStars = () => {
      const starTextureSize = 32;
      const starTexture = new DynamicTexture("starTexture", starTextureSize, scene, true);
      const starTextureContext = starTexture.getContext();
      
      const gradient = starTextureContext.createRadialGradient(
        starTextureSize / 2,
        starTextureSize / 2,
        0,
        starTextureSize / 2,
        starTextureSize / 2,
        starTextureSize / 2
      );
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.8)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      
      starTextureContext.fillStyle = gradient;
      starTextureContext.fillRect(0, 0, starTextureSize, starTextureSize);
      starTexture.update();

      const easeInOut = new CircleEase();
      easeInOut.setEasingMode(EasingFunction.EASINGMODE_EASEINOUT);

      const particleSystem = new ParticleSystem("starfield", 2000, scene);
      particleSystem.particleTexture = starTexture;
      particleSystem.minEmitBox = new Vector3(-80, -80, -80);
      particleSystem.maxEmitBox = new Vector3(80, 80, 80);
      particleSystem.minSize = 0.05;
      particleSystem.maxSize = 0.07;
      particleSystem.minLifeTime = 4;
      particleSystem.maxLifeTime = 8;
      particleSystem.emitRate = 300;
      particleSystem.blendMode = ParticleSystem.BLENDMODE_ADD;
      particleSystem.color1 = new Color4(0.9, 0.9, 1.0, 0);
      particleSystem.color2 = new Color4(0.8, 0.85, 1.0, 0);
      particleSystem.colorDead = new Color4(0, 0, 0.2, 0);
      particleSystem.minEmitPower = 0;
      particleSystem.maxEmitPower = 0;
      particleSystem.updateSpeed = 0.005;
      
      particleSystem.addSizeGradient(0, 0);
      particleSystem.addSizeGradient(0.3, 0.25, 0.4);
      particleSystem.addSizeGradient(0.7, 0.4, 0.5);
      particleSystem.addSizeGradient(1, 0);

      particleSystem.addColorGradient(0, new Color4(0.9, 0.9, 1.0, 0));
      particleSystem.addColorGradient(0.4, new Color4(0.9, 0.9, 1.0, 0.8));
      particleSystem.addColorGradient(0.7, new Color4(0.8, 0.85, 1.0, 0.8));
      particleSystem.addColorGradient(1.0, new Color4(0.8, 0.85, 1.0, 0));

      particleSystem.start();

      const particleSystem2 = new ParticleSystem("starfield2", 1500, scene);
      particleSystem2.particleTexture = starTexture;
      particleSystem2.minEmitBox = new Vector3(-100, -100, -100);
      particleSystem2.maxEmitBox = new Vector3(100, 100, 100);
      particleSystem2.minSize = 0.07;
      particleSystem2.maxSize = 0.1;
      particleSystem2.minLifeTime = 6;
      particleSystem2.maxLifeTime = 10;
      particleSystem2.emitRate = 200;
      particleSystem2.blendMode = ParticleSystem.BLENDMODE_ADD;
      particleSystem2.color1 = new Color4(1.0, 0.9, 0.8, 0);
      particleSystem2.color2 = new Color4(0.9, 0.85, 0.7, 0);
      particleSystem2.colorDead = new Color4(0.2, 0, 0, 0);
      particleSystem2.minEmitPower = 0;
      particleSystem2.maxEmitPower = 0;
      particleSystem2.updateSpeed = 0.002;

      particleSystem2.addSizeGradient(0, 0);
      particleSystem2.addSizeGradient(0.3, 0.15, 0.3);
      particleSystem2.addSizeGradient(0.7, 0.3, 0.45);
      particleSystem2.addSizeGradient(1, 0);

      particleSystem2.addColorGradient(0, new Color4(1.0, 0.9, 0.8, 0));
      particleSystem2.addColorGradient(0.4, new Color4(1.0, 0.9, 0.8, 0.6));
      particleSystem2.addColorGradient(0.7, new Color4(0.9, 0.85, 0.7, 0.6));
      particleSystem2.addColorGradient(1.0, new Color4(0.9, 0.85, 0.7, 0));

      particleSystem2.start();
    };

    createStars();

    const glowLayer = new GlowLayer("glow", scene);
    glowLayer.intensity = 0.5;

    createPlanet(planets[0]);

    engine.runRenderLoop(() => {
      scene.render();
    });

    window.addEventListener('resize', () => {
      engine.resize();
    });

    return () => {
      engine.dispose();
    };
  }, []);

  const createPlanet = async (planetData: PlanetData) => {
    if (!sceneRef.current) return;

    const scene = sceneRef.current;
    const size = isMobile ? planetData.mobileSize : planetData.size;

    const parentNode = new TransformNode("parentNode", scene);
    parentNode.scaling.setAll(size);

    try {
      const meshes = await loadModel(scene, planetData.modelPath, isMobile);
      meshes[0].parent = parentNode;

      meshes.forEach(mesh => {
        if (mesh.material) {
          const material = mesh.material as StandardMaterial;
          material.emissiveColor = planetData.glowColor.scale(0.2);
        }
      });

      const levitationAnim = new Animation(
        "levitation",
        "position.y",
        30,
        Animation.ANIMATIONTYPE_FLOAT,
        Animation.ANIMATIONLOOPMODE_CYCLE
      );

      const levitationFrames = [];
      const levitationTotalFrames = 180;
      const levitationAmplitude = 0.05;

      for (let frame = 0; frame <= levitationTotalFrames; frame++) {
        const progress = frame / levitationTotalFrames;
        levitationFrames.push({
          frame: frame,
          value: levitationAmplitude * Math.sin(progress * Math.PI * 2)
        });
      }

      levitationAnim.setKeys(levitationFrames);

      const rotationAnim = new Animation(
        "rotationQuaternion",
        "rotationQuaternion",
        15,
        Animation.ANIMATIONTYPE_QUATERNION,
        Animation.ANIMATIONLOOPMODE_CYCLE
      );

      const rotationFrames = [];
      const rotationTotalFrames = 600;
      const obliqueAngle = planetData.hasRings ? Math.PI / 6 : 0;

      for (let frame = 0; frame <= rotationTotalFrames; frame++) {
        const progress = frame / rotationTotalFrames;
        const yRotation = progress * Math.PI * 2;
        
        const quaternion = Quaternion.RotationYawPitchRoll(
          yRotation,
          obliqueAngle,
          0
        );

        rotationFrames.push({
          frame: frame,
          value: quaternion
        });
      }

      rotationAnim.setKeys(rotationFrames);

      parentNode.animations = [levitationAnim, rotationAnim];
      scene.beginAnimation(parentNode, 0, rotationTotalFrames, true);

      planetMeshRef.current = parentNode;
      return parentNode;
    } catch (error) {
      console.error("Error loading model:", error);
      
      const defaultSphere = MeshBuilder.CreateSphere("defaultSphere", { 
        diameter: 1,
        segments: 32 
      }, scene);
      
      const defaultMaterial = new StandardMaterial("defaultMaterial", scene);
      defaultMaterial.emissiveColor = planetData.glowColor;
      defaultSphere.material = defaultMaterial;
      defaultSphere.parent = parentNode;

      planetMeshRef.current = parentNode;
      defaultSphereRef.current = defaultSphere;
      return parentNode;
    }
  };

  const animatePlanetTransition = async (newPlanetData: PlanetData, direction: 'prev' | 'next') => {
    if (!sceneRef.current || !planetMeshRef.current) return;

    const scene = sceneRef.current;
    const currentPlanet = planetMeshRef.current;

    if (defaultSphereRef.current) {
      defaultSphereRef.current.dispose();
      defaultSphereRef.current = null;
    }

    const newPlanet = await createPlanet(newPlanetData);
    if (!newPlanet) return;

    const startOffset = direction === 'next' ? 15 : -15;
    const endOffset = direction === 'next' ? -15 : 15;
    
    currentPlanet.position.x = 0;
    newPlanet.position.x = startOffset;

    const slideOutAnim = new Animation(
      "slideOut",
      "position.x",
      60,
      Animation.ANIMATIONTYPE_FLOAT,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const slideInAnim = new Animation(
      "slideIn",
      "position.x",
      60,
      Animation.ANIMATIONTYPE_FLOAT,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const ease = new CircleEase();
    ease.setEasingMode(EasingFunction.EASINGMODE_EASEINOUT);
    slideOutAnim.setEasingFunction(ease);
    slideInAnim.setEasingFunction(ease);

    const framesOut = [];
    const framesIn = [];
    const totalFrames = 60;
    
    for (let frame = 0; frame <= totalFrames; frame++) {
      const progress = frame / totalFrames;
      framesOut.push({
        frame: frame,
        value: progress * endOffset
      });
      framesIn.push({
        frame: frame,
        value: startOffset + progress * (-startOffset)
      });
    }

    slideOutAnim.setKeys(framesOut);
    slideInAnim.setKeys(framesIn);

    return new Promise<void>((resolve) => {
      scene.beginDirectAnimation(
        currentPlanet,
        [slideOutAnim],
        0,
        totalFrames,
        false,
        1,
        () => {
          currentPlanet.dispose(false, true);
          
          scene.beginDirectAnimation(
            newPlanet,
            [slideInAnim],
            0,
            totalFrames,
            false,
            1,
            () => {
              planetMeshRef.current = newPlanet;
              resolve();
            }
          );
        }
      );
    });
  };

  return (
    <div className="relative min-h-screen bg-[#1a0f0f] overflow-hidden">
      <div className="absolute top-0 left-0 right-0 z-10 py-6 text-center" ref={titleRef}>
        <motion.h1 
          className="flex flex-wrap justify-center px-4 text-2xl font-bold tracking-wider text-white sm:text-3xl md:text-4xl gap-x-3"
          variants={titleContainer}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          {titleWords.map((word, index) => (
            <motion.span
              key={index}
              variants={titleWord}
              className="inline-block"
            >
              {word}
            </motion.span>
          ))}
        </motion.h1>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-screen select-none touch-none"
        style={{ touchAction: 'none', userSelect: 'none' }}
      />
      
      <div className="absolute inset-y-0 flex items-center left-4">
        <motion.button
          onClick={() => navigatePlanet('prev')}
          className="p-3 text-orange-200 transition-colors border rounded-full bg-black/30 backdrop-blur-sm border-orange-900/30 hover:bg-orange-900/30"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          disabled={isTransitioning}
        >
          <ChevronLeft size={24} />
        </motion.button>
      </div>

      <div className="absolute inset-y-0 flex items-center right-4">
        <motion.button
          onClick={() => navigatePlanet('next')}
          className="p-3 text-orange-200 transition-colors border rounded-full bg-black/30 backdrop-blur-sm border-orange-900/30 hover:bg-orange-900/30"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          disabled={isTransitioning}
        >
          <ChevronRight size={24} />
        </motion.button>
      </div>
      
      <div className="absolute w-full max-w-lg px-4 -translate-x-1/2 bottom-8 left-1/2">
        <motion.div 
          className="overflow-hidden border bg-black/30 backdrop-blur-sm border-orange-900/30 rounded-xl"
          initial={false}
          animate={{ opacity: isTransitioning ? 0 : 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
            <h2 className="text-2xl font-bold text-orange-200 sm:text-3xl">
              {planets[currentPlanetIndex].name}
            </h2>
            <motion.button
              className="text-orange-200 transition-colors hover:text-orange-300"
              animate={{ rotate: isExpanded ? 180 : 0 }}
            >
              <ChevronUp size={24} />
            </motion.button>
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-6">
                  <div className="flex justify-center gap-8">
                    <div>
                      <p className="text-sm text-orange-300/70">Daily Rewards</p>
                      <p className="text-xl font-bold text-orange-200">
                        {planets[currentPlanetIndex].dailyRewards}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-orange-300/70">Compounds Required</p>
                      <p className="text-xl font-bold text-orange-200">
                        {planets[currentPlanetIndex].compoundsRequired}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 text-sm text-orange-200">
                    {currentPlanetIndex + 1} / {planets.length}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default PlanetShowcase;