import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket } from 'lucide-react';
import {
  Engine,
  Scene,
  Vector3,
  Color3,
  Color4,
  FreeCamera,
  HemisphericLight,
  StandardMaterial,
  MeshBuilder,
  ParticleSystem,
  Texture,
  Animation,
  EasingFunction,
  CircleEase,
  DynamicTexture,
  Material,
  Matrix,
  Mesh,
  PointLight,
  ActionManager,
  ExecuteCodeAction,
  CubeTexture
} from '@babylonjs/core';
import GalaxyPhasePanel from './GalaxyPhasePanel';
import BlackHolePanel from './BlackHolePanel';

interface GalaxyConfig {
  position: Vector3;
  rotation: Vector3;
  scale: number;
  colors: {
    primary: Color4;
    secondary: Color4;
    tertiary: Color4;
    core: Color4;
  };
  name: string;
  description: string;
  phase: {
    number: number;
    name: string;
    date: string;
    features: string[];
  };
}

const RoadmapShowcase: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showStartButton, setShowStartButton] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoadingFadeOut, setIsLoadingFadeOut] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const particleSystemsRef = useRef<ParticleSystem[]>([]);
  const blackHoleRef = useRef<{
    blackHole: Mesh;
    accretionSystem: ParticleSystem;
    light: PointLight;
  } | null>(null);
  const cameraRef = useRef<FreeCamera | null>(null);
  const [selectedGalaxy, setSelectedGalaxy] = useState<string | null>(null);
  const [showGalaxyPanel, setShowGalaxyPanel] = useState(false);
  const [isBlackHoleSelected, setIsBlackHoleSelected] = useState(false);
  const [showBlackHolePanel, setShowBlackHolePanel] = useState(false);
  const isAnimatingRef = useRef(false);

  const galaxyConfigs: GalaxyConfig[] = [
    {
      name: "PurpleGalaxy",
      position: new Vector3(0, 0, -10),
      rotation: new Vector3(-0.15, Math.PI / 3, 0.2),
      scale: 0.6,
      colors: {
        primary: new Color4(1.0, 0.4, 0.8, 1),
        secondary: new Color4(0.8, 0.3, 1.0, 1),
        tertiary: new Color4(0.9, 0.35, 0.9, 1),
        core: new Color4(1.0, 0.5, 0.9, 1)
      },
      description: "",
      phase: {
        number: 1,
        name: "GENESIS",
        date: "Q2 2025",
        features: [
          "Full dApp Universe Solana Launch",
          "Presale $UNIV Launch"
        ]
      }
    },
    {
      name: "BlueGalaxy",
      position: new Vector3(-65, 15, -40),
      rotation: new Vector3(0.2, Math.PI / 3, -0.1),
      scale: 1,
      colors: {
        primary: new Color4(0.5, 0.7, 1.0, 1),
        secondary: new Color4(0.7, 0.5, 1.0, 1),
        tertiary: new Color4(0.6, 0.6, 0.9, 1),
        core: new Color4(1, 0.6, 1, 1)
      },
      description: "",
      phase: {
        number: 2,
        name: "COSMIC EXPANSION",
        date: "Q3 2025",
        features: [
          "Strategic Partnership Programs",
          "Galactic Events"
        ]
      }
    },
    {
      name: "RedGalaxy",
      position: new Vector3(105, -10, -20),
      rotation: new Vector3(0.3, -Math.PI / 4, 0.2),
      scale: 0.8,
      colors: {
        primary: new Color4(1.0, 0.3, 0.2, 1),
        secondary: new Color4(1.0, 0.5, 0.2, 1),
        tertiary: new Color4(0.9, 0.4, 0.3, 1),
        core: new Color4(1.0, 0.4, 0.2, 1)
      },
      description: "",
      phase: {
        number: 3,
        name: "COLONIZATION",
        date: "Q4 2025",
        features: [
          "Ambassador Program",
          "DAO fundamentals integration"
        ]
      }
    },
    {
      name: "GreenGalaxy",
      position: new Vector3(-95, -25, -50),
      rotation: new Vector3(-0.4, Math.PI / 6, 0.3),
      scale: 0.7,
      colors: {
        primary: new Color4(0.2, 0.8, 0.4, 1),
        secondary: new Color4(0.3, 0.8, 0.7, 1),
        tertiary: new Color4(0.25, 0.7, 0.5, 1),
        core: new Color4(0.4, 1.0, 0.6, 1)
      },
      description: "",
      phase: {
        number: 4,
        name: "GALACTIC MARKETPLACE",
        date: "Q1 2026",
        features: [
          "Internal Marketplace Launch",
          "Galactic Economy Initialization",
          "DAO-controlled Revenue Distribution"
        ]
      }
    },
    {
      name: "GoldenGalaxy",
      position: new Vector3(140, -50, -100),
      rotation: new Vector3(0.25, -Math.PI / 5, -0.15),
      scale: 0.75,
      colors: {
        primary: new Color4(1.0, 0.8, 0.2, 1),
        secondary: new Color4(0.9, 0.7, 0.3, 1),
        tertiary: new Color4(0.95, 0.75, 0.25, 1),
        core: new Color4(1.0, 0.9, 0.3, 1)
      },
      description: "",
      phase: {
        number: 5,
        name: "MOBILE EXPANSION",
        date: "Q2 2026",
        features: [
          "Dedicated Mobile Application",
          "Decentralized Governance Mobile Interface"
        ]
      }
    }
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowStartButton(true);
    }, 1000);

    return () => {
      clearTimeout(timer);
      if (engineRef.current) {
        engineRef.current.dispose();
      }
      if (blackHoleRef.current) {
        blackHoleRef.current.accretionSystem.dispose();
        blackHoleRef.current.light.dispose();
        blackHoleRef.current.blackHole.dispose();
      }
      particleSystemsRef.current.forEach(system => {
        if (system) {
          system.dispose();
        }
      });
    };
  }, []);

  const createStars = (scene: Scene) => {
    // Create skybox
    const skybox = MeshBuilder.CreateBox("skyBox", { size: 2000.0 }, scene);
    const skyboxMaterial = new StandardMaterial("skyBox", scene);
    skyboxMaterial.backFaceCulling = false;
    skyboxMaterial.reflectionTexture = new CubeTexture("/textures/space", scene);
    skyboxMaterial.reflectionTexture.coordinatesMode = Texture.SKYBOX_MODE;
    skyboxMaterial.diffuseColor = new Color3(0, 0, 0);
    skyboxMaterial.specularColor = new Color3(0, 0, 0);
    skybox.material = skyboxMaterial;

    // Create particle systems for stars in all directions    
    const directions = [
      { position: new Vector3(0, 0, 1), rotation: new Vector3(0, 0, 0) },      
      { position: new Vector3(0, 0, -1), rotation: new Vector3(0, Math.PI, 0) },
      { position: new Vector3(1, 0, 0), rotation: new Vector3(0, Math.PI/2, 0) },
      { position: new Vector3(-1, 0, 0), rotation: new Vector3(0, -Math.PI/2, 0) },
      { position: new Vector3(0, 1, 0), rotation: new Vector3(Math.PI/2, 0, 0) },
      { position: new Vector3(0, -1, 0), rotation: new Vector3(-Math.PI/2, 0, 0) }
    ];

    directions.forEach((dir, index) => {
      const starSystem = new ParticleSystem(`stars_${index}`, 2000, scene);
      starSystem.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);      
      
      const emitter = MeshBuilder.CreateBox(`emitter_${index}`, { size: 1 }, scene);
      emitter.position = dir.position.scale(500);
      emitter.rotation = dir.rotation;
      emitter.isVisible = false;
      
      starSystem.emitter = emitter;
      starSystem.minEmitBox = new Vector3(-200, -200, -1);
      starSystem.maxEmitBox = new Vector3(200, 200, 1);
      
      starSystem.color1 = new Color4(0.9, 0.9, 1.0, 1.0);
      starSystem.color2 = new Color4(0.8, 0.85, 1.0, 1.0);
      starSystem.colorDead = new Color4(0.5, 0.5, 0.6, 0.0);
      
      starSystem.minSize = 0.05;
      starSystem.maxSize = 0.1;
      starSystem.minLifeTime = 2;
      starSystem.maxLifeTime = 8;
      starSystem.emitRate = 50;
      starSystem.blendMode = ParticleSystem.BLENDMODE_ADD;      
      starSystem.gravity = Vector3.Zero();
      starSystem.direction1 = new Vector3(-0.2, -0.2, -0.2);
      starSystem.direction2 = new Vector3(0.2, 0.2, 0.2);
      starSystem.minAngularSpeed = 0;
      starSystem.maxAngularSpeed = Math.PI;
      starSystem.minEmitPower = 0.5;
      starSystem.maxEmitPower = 1;
      starSystem.updateSpeed = 0.01;
      
      starSystem.start();
      particleSystemsRef.current.push(starSystem);
    });

    // Create additional ambient stars
    for (let layer = 0; layer < 2; layer++) {
      const isNearLayer = layer === 0;
      const starCount = isNearLayer ? 2000 : 1500;
      const baseSize = isNearLayer ? 0.045 : 0.035;
      const distanceRange = isNearLayer ? [120, 160] : [160, 200];

      const starMaterial = new StandardMaterial(`starMat_${layer}`, scene);
      starMaterial.emissiveColor = new Color3(1, 1, 1);
      starMaterial.disableLighting = true;

      for (let i = 0; i < starCount; i++) {
        const sizeVariation = Math.random() * 0.015;
        const star = MeshBuilder.CreateBox(
          `star_${layer}_${i}`,
          { size: baseSize + sizeVariation },
          scene
        );

        const phi = Math.random() * Math.PI * 2;
        const theta = Math.acos(2 * Math.random() - 1);
        const distance = distanceRange[0] + Math.random() * (distanceRange[1] - distanceRange[0]);
        
        star.position = new Vector3(
          distance * Math.sin(theta) * Math.cos(phi),
          distance * Math.sin(theta) * Math.sin(phi),
          distance * Math.cos(theta)
        );
        
        star.material = starMaterial;
        star.freezeWorldMatrix();

        if (Math.random() < 0.3) {
          const pulseAnimation = new Animation(
            `starPulse_${layer}_${i}`,
            "scaling",
            30,
            Animation.ANIMATIONTYPE_VECTOR3,
            Animation.ANIMATIONLOOPMODE_CYCLE
          );

          const baseScale = 0.8 + Math.random() * 0.4;
          const pulseKeys = [];
          pulseKeys.push({
            frame: 0,
            value: new Vector3(baseScale, baseScale, baseScale)
          });
          pulseKeys.push({
            frame: 30,
            value: new Vector3(baseScale * 1.5, baseScale * 1.5, baseScale * 1.5)
          });
          pulseKeys.push({
            frame: 60,
            value: new Vector3(baseScale, baseScale, baseScale)
          });

          pulseAnimation.setKeys(pulseKeys);
          star.animations = [pulseAnimation];
          scene.beginAnimation(star, 0, 60, true, Math.random() * 0.5 + 0.5);
        }
      }
    }
  };

  const createBlackHole = (scene: Scene) => {
    if (blackHoleRef.current) {
      blackHoleRef.current.accretionSystem.dispose();
      blackHoleRef.current.light.dispose();
      blackHoleRef.current.blackHole.dispose();
      blackHoleRef.current = null;
    }

    const blackHoleRadius = 15;
    const blackHole = MeshBuilder.CreateSphere("blackHole", {
      diameter: blackHoleRadius * 2,
      segments: 32
    }, scene);
    
    blackHole.position = new Vector3(0, 0, -250);
    
    const blackHoleMaterial = new StandardMaterial("blackHoleMaterial", scene);
    blackHoleMaterial.diffuseColor = new Color3(0, 0, 0);
    blackHoleMaterial.specularColor = new Color3(0, 0, 0);
    blackHoleMaterial.emissiveColor = new Color3(0, 0, 0);
    blackHoleMaterial.ambientColor = new Color3(0, 0, 0);
    blackHoleMaterial.alpha = 1;
    blackHole.material = blackHoleMaterial;

    blackHole.isPickable = true;
    blackHole.actionManager = new ActionManager(scene);
    blackHole.actionManager.registerAction(
      new ExecuteCodeAction(
        ActionManager.OnPickTrigger,
        () => {
          if (!isAnimatingRef.current && cameraRef.current) {
            handleBlackHoleClick();
          }
        }
      )
    );

    const torusRadius = blackHoleRadius * 2;
    const torusThickness = blackHoleRadius * 0.2;
    const torus = MeshBuilder.CreateTorus("torus", {
      diameter: torusRadius * 2,
      thickness: torusThickness,
      tessellation: 64
    }, scene);
    torus.parent = blackHole;
    torus.visibility = 0;

    const particleCount = 10000;
    const accretionSystem = new ParticleSystem("accretion", particleCount, scene);
    accretionSystem.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
    accretionSystem.emitter = torus;

    accretionSystem.minSize = 0.1;
    accretionSystem.maxSize = 0.2;
    accretionSystem.minLifeTime = 2;
    accretionSystem.maxLifeTime = 4;
    accretionSystem.emitRate = 20000;
    accretionSystem.blendMode = ParticleSystem.BLENDMODE_ONEONE;
    accretionSystem.billboardMode = ParticleSystem.BILLBOARDMODE_ALL;

    accretionSystem.addColorGradient(0, new Color4(1, 0.9, 0.2, 1));
    accretionSystem.addColorGradient(0.3, new Color4(1, 0.8, 0.2, 0.95));
    accretionSystem.addColorGradient(0.7, new Color4(1, 0.7, 0.1, 0.9));
    accretionSystem.addColorGradient(1.0, new Color4(1, 0.5, 0, 0)); // Sharp falloff

    const particlePool = new Array(particleCount).fill(null).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const torusAngle = Math.random() * Math.PI * 2;
      const radius = torusRadius + (Math.random() - 0.5) * torusThickness;
      
      return {
        angle,
        torusAngle,
        radius,
        initialRadius: radius,
        orbitalSpeed: 0.05 + Math.random() * 0.05,
        verticalSpeed: 0.02 + Math.random() * 0.1,
        phase: Math.random() * Math.PI * 2
      };
    });

    accretionSystem.startPositionFunction = (_worldMatrix: Matrix, position: Vector3) => {
      const particle = particlePool[Math.floor(Math.random() * particlePool.length)];
      const pos = new Vector3(
        particle.radius * Math.cos(particle.angle),
        particle.radius * Math.sin(particle.torusAngle) * 0.2,
        particle.radius * Math.sin(particle.angle)
      );
      position.copyFrom(pos.add(blackHole.position));
    };

    const calculateDistortion = (distance: number, height: number): number => {
      const schwarzschildRadius = blackHoleRadius * 1.2;
      const x = schwarzschildRadius / distance;
      const verticalFactor = Math.exp(-Math.abs(height) / (blackHoleRadius * 0.2));
      return Math.pow(x, 0.5) * verticalFactor;
    };

    accretionSystem.updateFunction = (particles) => {
      particles.forEach((particle, i) => {
        const data = particlePool[i % particlePool.length];
        const relativePos = particle.position.subtract(blackHole.position);
        const currentRadius = new Vector3(relativePos.x, 0, relativePos.z).length();
        const height = relativePos.y;
        
        if (currentRadius > blackHoleRadius * 1.1) {
          const distortion = calculateDistortion(currentRadius, height);
          const orbitalVelocity = data.orbitalSpeed * Math.pow(data.initialRadius / currentRadius, 0.5);
          
          data.angle += orbitalVelocity;
          data.torusAngle += data.verticalSpeed;
          data.phase += 0.02;
          
          const newRadius = data.radius * (1 - distortion * 0.01);
          const verticalDistortion = Math.sin(data.torusAngle) * (1 - distortion) * torusThickness * 0.5;
          
          particle.position.x = blackHole.position.x + newRadius * Math.cos(data.angle);
          particle.position.z = blackHole.position.z + newRadius * Math.sin(data.angle);
          particle.position.y = blackHole.position.y + verticalDistortion;

          const warpFactor = Math.max(0, 1 - (currentRadius - blackHoleRadius * 1.1) / (blackHoleRadius * 2));
          const warpAngle = data.phase * warpFactor;
          const warpOffset = new Vector3(
            Math.cos(warpAngle) * warpFactor * blackHoleRadius * 0.1,
            Math.sin(warpAngle) * warpFactor * blackHoleRadius * 0.1,
            0
          );
          particle.position.addInPlace(warpOffset);

          const temperature = Math.min(1, distortion * 2);
          particle.color = new Color4(
            1,
            0.65 - temperature * 0.3,
            Math.max(0, 0.3 - temperature * 0.3),
            Math.min(1, 0.7 + temperature * 0.3)
          );

          particle.size = accretionSystem.minSize + (temperature * 0.15);
          data.radius = newRadius;

          if (newRadius <= blackHoleRadius * 1.1) {
            data.radius = data.initialRadius;
            data.angle = Math.random() * Math.PI * 2;
            data.torusAngle = Math.random() * Math.PI * 2;
            data.phase = Math.random() * Math.PI * 2;
          }
        } else {
          data.radius = data.initialRadius;
          data.angle = Math.random() * Math.PI * 2;
          data.torusAngle = Math.random() * Math.PI * 2;
          data.phase = Math.random() * Math.PI * 2;
          
          particle.position.x = blackHole.position.x + data.radius * Math.cos(data.angle);
          particle.position.z = blackHole.position.z + data.radius * Math.sin(data.angle);
          particle.position.y = blackHole.position.y + Math.sin(data.torusAngle) * torusThickness * 0.5;
          
          particle.color.a = 0.5;
        }
      });
    };

    accretionSystem.start();

    const light = new PointLight("blackHoleLight", blackHole.position, scene);
    light.intensity = 5.5;
    light.diffuse = new Color3(1, 0.75, 0.3); 
    light.specular = new Color3(1, 0.75, 0.3);
    light.position = new Vector3(0, 0, -250);

    blackHoleRef.current = {
      blackHole,
      accretionSystem,
      light
    };

    return blackHoleRef.current;
  };

  const initializeScene = () => {
    if (!canvasRef.current || isInitialized) return;

    const engine = new Engine(canvasRef.current, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      antialias: true,
      adaptToDeviceRatio: true
    });
    engineRef.current = engine;

    const scene = new Scene(engine);
    sceneRef.current = scene;
    scene.clearColor = new Color4(0, 0, 0, 1);

    const camera = new FreeCamera("camera", new Vector3(0, 40, -100), scene);
    camera.setTarget(Vector3.Zero());
    camera.attachControl(canvasRef.current, true);
    cameraRef.current = camera;

    camera.minZ = 0.1;
    camera.maxZ = 1000;
    camera.fov = 0.8;
    camera.inertia = 0.7;

    const light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
    light.intensity = 0.7;

    createStars(scene);
    createBlackHole(scene);

    camera.position = new Vector3(0, 40, -100);
    camera.setTarget(Vector3.Zero());

    galaxyConfigs.forEach(config => {
      createSpiralGalaxy(scene, config);
    });

    const textTexture = new DynamicTexture("textTexture", { width: 1024, height: 256 }, scene, true);
    const textContext = textTexture.getContext() as CanvasRenderingContext2D;
    textContext.font = "bold 120px Orbitron";
    textContext.fillStyle = "white";
    textContext.textAlign = "center";
    textContext.fillText("ACT I: GENESIS", 512, 128);
    textTexture.update();

    const plane = MeshBuilder.CreatePlane("textPlane", { width: 24, height: 6 }, scene);
    plane.position = new Vector3(0, 15, -30);
    
    const textMaterial = new StandardMaterial("textMaterial", scene);
    textMaterial.diffuseTexture = textTexture;
    textMaterial.emissiveColor = Color3.White();
    textMaterial.opacityTexture = textTexture;
    textMaterial.useAlphaFromDiffuseTexture = true;
    textMaterial.transparencyMode = Material.MATERIAL_ALPHABLEND;
    plane.material = textMaterial;
    plane.billboardMode = Mesh.BILLBOARDMODE_ALL;

    const fadeAnimation = new Animation(
      "fadeOut",
      "visibility",
      30,
      Animation.ANIMATIONTYPE_FLOAT,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const ease = new CircleEase();
    ease.setEasingMode(EasingFunction.EASINGMODE_EASEINOUT);
    fadeAnimation.setEasingFunction(ease);

    const keys = [];
    keys.push({ frame: 0, value: 1 });
    keys.push({ frame: 90, value: 0 });
    fadeAnimation.setKeys(keys);

    plane.animations = [fadeAnimation];

    setTimeout(() => {
      if (scene && plane.isDisposed() === false) {
        scene.beginAnimation(plane, 0, 90, false, 1);
      }
    }, 3000);

    engine.runRenderLoop(() => {
      scene.render();
    });

    window.addEventListener('resize', () => {
      engine.resize();
    });

    setIsInitialized(true);
  };

  const handleStart = () => {
    setIsLoadingFadeOut(true);
    
    // Wait for animation to finish
    setTimeout(() => {
      setIsLoading(false);
      initializeScene();
    }, 500);
  };

  const handleBlackHoleClick = () => {
    if (!cameraRef.current || !blackHoleRef.current || isAnimatingRef.current) return;

    isAnimatingRef.current = true;
    const camera = cameraRef.current;
    const startPosition = camera.position.clone();
    const startTarget = camera.target.clone();
    const blackHolePosition = blackHoleRef.current.blackHole.position;

    const zoomDistance = 50;
    const direction = blackHolePosition.subtract(camera.position).normalize();
    const newPosition = blackHolePosition.subtract(direction.scale(zoomDistance));
    
    const positionAnimation = new Animation(
      "cameraPosition",
      "position",
      30,
      Animation.ANIMATIONTYPE_VECTOR3,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const targetAnimation = new Animation(
      "cameraTarget",
      "target",
      30,
      Animation.ANIMATIONTYPE_VECTOR3,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const frames = {
      start: 0,
      end: 120
    };

    const ease = new CircleEase();
    ease.setEasingMode(EasingFunction.EASINGMODE_EASEINOUT);
    positionAnimation.setEasingFunction(ease);
    targetAnimation.setEasingFunction(ease);

    const finalPosition = isBlackHoleSelected ? new Vector3(0, 40, -100) : newPosition;
    const finalTarget = isBlackHoleSelected ? Vector3.Zero() : blackHolePosition;

    positionAnimation.setKeys([
      { frame: frames.start, value: startPosition },
      { frame: frames.end, value: finalPosition }
    ]);

    targetAnimation.setKeys([
      { frame: frames.start, value: startTarget },
      { frame: frames.end, value: finalTarget }
    ]);

    camera.animations = [positionAnimation, targetAnimation];
    sceneRef.current?.beginAnimation(
      camera,
      frames.start,
      frames.end,
      false,
      1,
      () => {
        isAnimatingRef.current = false;
        if (!isBlackHoleSelected) {
          setShowBlackHolePanel(true);
        }
        setIsBlackHoleSelected(!isBlackHoleSelected);
      }
    );
  };

  const handleClosePanelAndResetCamera = () => {
    if (isAnimatingRef.current) return;
    handleBlackHoleClick();
    setShowBlackHolePanel(false);
  };

  const createSpiralGalaxy = (scene: Scene, config: GalaxyConfig) => {
    const galaxyRoot = MeshBuilder.CreateBox(config.name, { size: 1 }, scene);
    galaxyRoot.position = config.position;
    galaxyRoot.rotation = config.rotation;
    galaxyRoot.scaling = new Vector3(config.scale, config.scale * 0.1, config.scale);
    galaxyRoot.isVisible = false;

    const galaxySphere = MeshBuilder.CreateSphere(`${config.name}_sphere`, {
      diameter: 5,
      segments: 16
    }, scene);
    galaxySphere.parent = galaxyRoot;
    galaxySphere.isPickable = true;
    galaxySphere.visibility = 0;

    galaxySphere.actionManager = new ActionManager(scene);
    galaxySphere.actionManager.registerAction(
      new ExecuteCodeAction(
        ActionManager.OnPickTrigger,
        () => {
          if (!isAnimatingRef.current && cameraRef.current) {
            handleGalaxyClick(config.name, galaxyRoot.getAbsolutePosition());
          }
        }
      )
    );

    const createSpiralArm = (armIndex: number, galaxyCenter: Vector3) => {
      
      const particleCount = 2000;
      const system = new ParticleSystem(`arm${armIndex}`, particleCount, scene);
      system.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
      system.emitter = galaxyRoot;
      
      system.minSize = 0.15;
      system.maxSize = 0.25;
      system.minLifeTime = 8;
      system.maxLifeTime = 8;
      system.emitRate = particleCount / 8;
      system.blendMode = ParticleSystem.BLENDMODE_ADD;
      system.updateSpeed = 0.01;

      system.addColorGradient(0, config.colors.primary);
      system.addColorGradient(0.4, config.colors.secondary);
      system.addColorGradient(0.7, config.colors.tertiary);
      system.addColorGradient(1.0, config.colors.primary);

      const initialParticles: Array<{
        position: Vector3;
        angle: number;
        radius: number;
        baseY: number;
      }> = [];

      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 4 + (armIndex * Math.PI);
        const radiusBase = 2 + Math.random() * 8;
        const radius = radiusBase + Math.sin(angle * 2) * 0.5;
        const baseY = (Math.random() - 0.5) * 0.5;
        
        const pos = new Vector3(
          galaxyCenter.x + radius * Math.cos(angle),
          galaxyCenter.y + baseY,
          galaxyCenter.z + radius * Math.sin(angle)
        );

        initialParticles.push({
          position: pos,
          angle,
          radius,
          baseY
        });
      }

      system.startPositionFunction = (_worldMatrix: Matrix, position: Vector3) => {
        const particleIndex = Math.floor(Math.random() * initialParticles.length);
        const initialPos = initialParticles[particleIndex].position;
        position.copyFrom(initialPos);
      };

      let time = 0;
      system.updateFunction = (particles) => {
        time += 0.002;
        
        for (let i = 0; i < particles.length; i++) {
          const particle = particles[i];
          const particleIndex = i % initialParticles.length;
          const initialData = initialParticles[particleIndex];
          
          const rotationSpeed = 0.02 * (1 - initialData.radius / 10);
          initialData.angle += rotationSpeed;
          
          particle.position.x = galaxyCenter.x + initialData.radius * Math.cos(initialData.angle);
          particle.position.z = galaxyCenter.z + initialData.radius * Math.sin(initialData.angle);
          
          const inwardSpeed = 0.01;
          particle.position.scaleInPlace(1 - inwardSpeed);
          
          particle.position.y = galaxyCenter.y + initialData.baseY + Math.sin(time + initialData.radius) * 0.1;
        }
      };

      system.start();
      return system;
    };

    const arms = [];
    for (let i = 0; i < 2; i++) {
      arms.push(createSpiralArm(i, config.position));
    }
    particleSystemsRef.current.push(...arms);

    const coreSystem = new ParticleSystem("core", 500, scene);
    coreSystem.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
    coreSystem.emitter = galaxyRoot;
    coreSystem.minEmitBox = new Vector3(-0.5, -0.1, -0.5);
    coreSystem.maxEmitBox = new Vector3(0.5, 0.1, 0.5);
    
    coreSystem.addColorGradient(0, config.colors.core);
    coreSystem.addColorGradient(0.4, new Color4(config.colors.core.r * 1.2, config.colors.core.g * 1.2, config.colors.core.b * 1.2, 1));
    coreSystem.addColorGradient(0.7, config.colors.primary);
    coreSystem.addColorGradient(1.0, new Color4(config.colors.core.r * 0.5, config.colors.core.g * 0.5, config.colors.core.b * 0.5, 0));
    
    coreSystem.minSize = 0.2;
    coreSystem.maxSize = 0.4;
    coreSystem.minLifeTime = 0.5;
    coreSystem.maxLifeTime = 1.5;
    coreSystem.emitRate = 100;
    coreSystem.blendMode = ParticleSystem.BLENDMODE_ADD;
    coreSystem.gravity = new Vector3(0, 0, 0);
    coreSystem.direction1 = new Vector3(-1, 0, -1);
    coreSystem.direction2 = new Vector3(1, 0, 1);
    coreSystem.minAngularSpeed = 0;
    coreSystem.maxAngularSpeed = Math.PI;
    coreSystem.minEmitPower = 0.1;
    coreSystem.maxEmitPower = 0.3;
    coreSystem.updateSpeed = 0.01;
    
    coreSystem.start();
    particleSystemsRef.current.push(coreSystem);

    return galaxyRoot;
  };

  const handleGalaxyClick = (galaxyName: string, targetPosition: Vector3) => {
    if (!cameraRef.current || isAnimatingRef.current) return;

    isAnimatingRef.current = true;
    const isZoomingOut = selectedGalaxy === galaxyName;
    
    if (isZoomingOut) {
      setShowGalaxyPanel(false);
    } else {
      setSelectedGalaxy(galaxyName);
    }

    const camera = cameraRef.current;
    const startPosition = camera.position.clone();
    const startTarget = camera.target.clone();

    const zoomDistance = 30;
    const direction = targetPosition.subtract(camera.position).normalize();
    const newPosition = targetPosition.subtract(direction.scale(zoomDistance));
    
    const positionAnimation = new Animation(
      "cameraPosition",
      "position",
      30,
      Animation.ANIMATIONTYPE_VECTOR3,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const targetAnimation = new Animation(
      "cameraTarget",
      "target",
      30,
      Animation.ANIMATIONTYPE_VECTOR3,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const frames = {
      start: 0,
      end: 90
    };

    const ease = new CircleEase();
    ease.setEasingMode(EasingFunction.EASINGMODE_EASEINOUT);
    positionAnimation.setEasingFunction(ease);
    targetAnimation.setEasingFunction(ease);

    const finalPosition = isZoomingOut ? new Vector3(0, 40, -100) : newPosition;
    const finalTarget = isZoomingOut ? Vector3.Zero() : targetPosition;

    positionAnimation.setKeys([
      { frame: frames.start, value: startPosition },
      { frame: frames.end, value: finalPosition }
    ]);

    targetAnimation.setKeys([
      { frame: frames.start, value: startTarget },
      { frame: frames.end, value: finalTarget }
    ]);

    camera.animations = [positionAnimation, targetAnimation];
    sceneRef.current?.beginAnimation(
      camera,
      frames.start,
      frames.end,
      false,
      1,
      () => {
        isAnimatingRef.current = false;
        if (isZoomingOut) {
          setSelectedGalaxy(null);
        } else {
          setShowGalaxyPanel(true);
        }
      }
    );
  };

  const handleClosePanel = () => {
    if (!cameraRef.current || isAnimatingRef.current) return;

    isAnimatingRef.current = true;
    setShowGalaxyPanel(false);
    const camera = cameraRef.current;
    const startPosition = camera.position.clone();
    const startTarget = camera.target.clone();

    const positionAnimation = new Animation(
      "cameraPosition",
      "position",
      30,
      Animation.ANIMATIONTYPE_VECTOR3,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const targetAnimation = new Animation(
      "cameraTarget",
      "target",
      30,
      Animation.ANIMATIONTYPE_VECTOR3,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const frames = {
      start: 0,
      end: 90
    };

    const ease = new CircleEase();
    ease.setEasingMode(EasingFunction.EASINGMODE_EASEINOUT);
    positionAnimation.setEasingFunction(ease);
    targetAnimation.setEasingFunction(ease);

    positionAnimation.setKeys([
      { frame: frames.start, value: startPosition },
      { frame: frames.end, value: new Vector3(0, 40, -100) }
    ]);

    targetAnimation.setKeys([
      { frame: frames.start, value: startTarget },
      { frame: frames.end, value: Vector3.Zero() }
    ]);

    camera.animations = [positionAnimation, targetAnimation];
    sceneRef.current?.beginAnimation(
      camera,
      frames.start,
      frames.end,
      false,
      1,
      () => {
        isAnimatingRef.current = false;
        setSelectedGalaxy(null);
      }
    );
  };

  const selectedGalaxyConfig = selectedGalaxy ? galaxyConfigs.find(config => config.name === selectedGalaxy) : null;

  return (
    <div className="relative min-h-screen bg-[#1a0f0f] overflow-hidden">
      <AnimatePresence>
        {isLoading ? (
          <motion.div 
            className="absolute inset-0 z-[100] bg-[#1a0f0f] flex flex-col items-center justify-between px-4 py-8 sm:py-12 md:py-16"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            animate={isLoadingFadeOut ? { opacity: 0 } : { opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Top spacer */}
            <div className="flex-[0.8]" />
            
            {/* Main content */}
            <div className="flex flex-col items-center text-center">
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-4 text-3xl font-bold tracking-wider text-white sm:text-4xl md:text-5xl font-display"
              >
                UNIVERSE ROADMAP
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-8 text-base sm:text-lg text-orange-200/70"
              >
                Explore the future of Universe Solana
              </motion.p>
            </div>

            {/* Bottom section */}
            <div className="flex flex-col items-center justify-start flex-1 pt-12 sm:pt-16 md:pt-20">
              <AnimatePresence>
                {showStartButton && (
                  <motion.button
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ 
                      type: "spring", 
                      damping: 20,
                      stiffness: 80,
                      mass: 0.8,
                      delay: 0.15
                    }}
                    onClick={handleStart}
                    className="px-6 sm:px-8 py-2.5 sm:py-3 bg-orange-900/20 hover:bg-orange-900/30 
                             text-orange-200 border border-orange-900/30 rounded-lg 
                             font-display text-base sm:text-lg tracking-wider flex items-center gap-2 sm:gap-3 
                             transition-all duration-300 hover:scale-105 transform active:scale-95"
                  >
                    <span>EXPLORE</span>
                    <Rocket size={18} className="animate-pulse" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* System message */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ 
                delay: 1.8,
                duration: 0.6,
                ease: "easeOut"
              }}
              className="font-sans text-xs tracking-wider text-orange-200/50 sm:text-sm"
            >
              INITIALIZING ROADMAP...
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      
      <canvas
        ref={canvasRef}
        className="w-full h-screen select-none touch-none"
        style={{ touchAction: 'none', userSelect: 'none' }}
      />

      {selectedGalaxyConfig && showGalaxyPanel && (
        <GalaxyPhasePanel
          isOpen={true}
          onClose={handleClosePanel}
          phase={selectedGalaxyConfig.phase}
        />
      )}

      {showBlackHolePanel && (
        <BlackHolePanel
          isOpen={showBlackHolePanel}
          onClose={handleClosePanelAndResetCamera}
        />
      )}
    </div>
  );
};

export default RoadmapShowcase;