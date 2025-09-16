import { useEffect, useRef, useState } from 'react';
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
  PointLight,
  GlowLayer,
  Color4,
  LinesMesh,
  EasingFunction,
  CircleEase,
  ParticleSystem,
  Texture,
  AnimationGroup,
  Scalar,
  TrailMesh,
  SceneLoader,
  AbstractMesh,
  TransformNode,
  Observer
} from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import { PLANET_EVOLUTION } from '../types/PlanetModel';

// Dimensioni fisse per ogni livello di pianeta
const PLANET_FIXED_SIZES: { [key: number]: number } = {
  1: 0.0009,  // Earth
  2: 0.2,     // Moon
  3: 0.0006,  // Mercury
  4: 0.0007,  // Venus
  5: 0.0009,  // Mars
  6: 0.3,   // Jupiter
  7: 0.0015,  // Saturn
  8: 0.0006,  // Uranus
  9: 0.3,  // Neptune
  10: 0.05  // Sun
};

interface SolarSystemProps {
  planets: Array<{
    id: string;
    name: string;
    position: number;
    size: number;
    level: number;
  }>;
}

const SolarSystem = ({ planets }: SolarSystemProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const orbitMeshesRef = useRef<LinesMesh[]>([]);
  const planetsRef = useRef<{ [key: string]: AbstractMesh }>({});
  const previousPlanetsRef = useRef<typeof planets>([]);
  const animatingPlanetsRef = useRef<Set<string>>(new Set());
  const [orbitsCreated, setOrbitsCreated] = useState(false);
  
  // Riferimenti per gli effetti particellari attivi
  const activeParticleSystemsRef = useRef<{ [key: string]: ParticleSystem }>({});
  const activeGlowLayersRef = useRef<{ [key: string]: GlowLayer }>({});
  
  // Riferimento per tenere traccia degli observer
  const observersRef = useRef<Record<string, Observer<Scene>>>({});

  const calculateQuadraticBezierPoint = (p0: Vector3, p1: Vector3, p2: Vector3, t: number): Vector3 => {
    const mt = 1 - t;
    return new Vector3(
      mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
      mt * mt * p0.z + 2 * mt * t * p1.z + t * t * p2.z
    );
  };

  const getRandomColor = () => {
    const colors = [
      new Color4(0.8, 0.8, 1, 1), // Blue
      new Color4(1, 1, 1, 1),     // White
      new Color4(1, 0.2, 0.2, 1), // Red
      new Color4(1, 0.5, 0, 1),   // Orange
      new Color4(0.8, 0.2, 1, 1)  // Purple
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const isPathTooCloseToCenter = (points: Vector3[]): boolean => {
    const centerThreshold = 15; // Increased safe zone around center
    return points.some(point => {
      const distanceFromCenter = Vector3.Distance(Vector3.Zero(), point);
      return distanceFromCenter < centerThreshold;
    });
  };

  const createShootingStar = (scene: Scene) => {
    // All shooting stars are now in the background
    const startRadius = 120 + Math.random() * 40; // 120-160 units from center
    const endRadius = 100 + Math.random() * 30;   // 100-130 units from center
    
    // Random angles for start position
    const startTheta = Math.random() * Math.PI * 2;
    const startPhi = Math.random() * Math.PI;
    
    // Random angles for end position, ensuring more varied paths
    const endTheta = (startTheta + Math.PI + (Math.random() - 0.5) * Math.PI) % (Math.PI * 2);
    const endPhi = Math.random() * Math.PI;

    const startPos = new Vector3(
      startRadius * Math.sin(startPhi) * Math.cos(startTheta),
      startRadius * Math.sin(startPhi) * Math.sin(startTheta),
      startRadius * Math.cos(startPhi)
    );

    const endPos = new Vector3(
      endRadius * Math.sin(endPhi) * Math.cos(endTheta),
      endRadius * Math.sin(endPhi) * Math.sin(endTheta),
      endRadius * Math.cos(endPhi)
    );

    // Generate control point for curved path
    const midPoint = Vector3.Center(startPos, endPos);
    const offset = new Vector3(
      (Math.random() - 0.5) * 60,
      (Math.random() - 0.5) * 60,
      (Math.random() - 0.5) * 60
    );
    const controlPoint = midPoint.add(offset);

    // Generate path points
    const points: Vector3[] = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      const pos = calculateQuadraticBezierPoint(startPos, controlPoint, endPos, t);
      points.push(pos);
    }

    // Check if path comes too close to center
    if (isPathTooCloseToCenter(points)) {
      return false; // Skip this shooting star
    }

    const comet = MeshBuilder.CreateSphere("comet", { diameter: 0.1 }, scene);
    
    const cometMaterial = new StandardMaterial("cometMaterial", scene);
    const starColor = getRandomColor();
    cometMaterial.emissiveColor = new Color3(
      starColor.r,
      starColor.g,
      starColor.b
    );
    cometMaterial.alpha = 0.8;
    comet.material = cometMaterial;

    const trail = new TrailMesh("trail", comet, scene, 0.05, 30, true);
    const trailMaterial = new StandardMaterial("trailMat", scene);
    trailMaterial.emissiveColor = new Color3(
      starColor.r,
      starColor.g,
      starColor.b
    );
    trailMaterial.alpha = 0.6;
    trail.material = trailMaterial;

    let pathIndex = 0;

    const particleSystem = new ParticleSystem("cometParticles", 100, scene);
    particleSystem.particleTexture = new Texture("/effects/flare.png", scene);
    particleSystem.emitter = comet;
    particleSystem.minEmitBox = new Vector3(-0.1, -0.1, -0.1);
    particleSystem.maxEmitBox = new Vector3(0.1, 0.1, 0.1);
    particleSystem.color1 = starColor;
    particleSystem.color2 = new Color4(
      starColor.r * 0.5,
      starColor.g * 0.5,
      starColor.b * 0.5,
      1
    );
    particleSystem.colorDead = new Color4(
      starColor.r * 0.2,
      starColor.g * 0.2,
      starColor.b * 0.2,
      0
    );
    particleSystem.minSize = 0.1;
    particleSystem.maxSize = 0.3;
    particleSystem.minLifeTime = 0.3;
    particleSystem.maxLifeTime = 0.7;
    particleSystem.emitRate = 50;
    particleSystem.blendMode = ParticleSystem.BLENDMODE_ONEONE;
    particleSystem.gravity = new Vector3(0, 0, 0);
    particleSystem.direction1 = new Vector3(-1, -1, -1);
    particleSystem.direction2 = new Vector3(1, 1, 1);
    particleSystem.minAngularSpeed = 0;
    particleSystem.maxAngularSpeed = Math.PI;
    particleSystem.minEmitPower = 0.5;
    particleSystem.maxEmitPower = 1;
    particleSystem.updateSpeed = 0.01;
    particleSystem.start();

    const speed = 1 + Math.random() * 0.5;
    const observerId = scene.onBeforeRenderObservable.add(() => {
      if (pathIndex < points.length - 1) {
        comet.position = points[Math.floor(pathIndex)];
        pathIndex += speed;
      } else {
        particleSystem.stop();
        setTimeout(() => {
          scene.onBeforeRenderObservable.remove(observerId);
          
          comet.dispose();
          trail.dispose();
          particleSystem.dispose();
        }, 1000);
      }
    });

    return true;
  };

  const startShootingStarSystem = (scene: Scene) => {
    const createRandomShootingStar = () => {
      // Only 2.5% chance of double shooting stars now
      const shouldCreateDouble = Math.random() < 0.025;
      const count = shouldCreateDouble ? 2 : 1;
      
      let successfulCreations = 0;
      const attemptCreation = (retries = 0) => {
        if (retries < 3 && successfulCreations < count) {
          if (createShootingStar(scene)) {
            successfulCreations++;
            if (successfulCreations < count) {
              setTimeout(() => attemptCreation(0), 1000);
            }
          } else {
            setTimeout(() => attemptCreation(retries + 1), 100);
          }
        }
      };

      attemptCreation();

      // Much longer delays between events (60-180 seconds now)
      const delay = 60000 + Math.random() * 120000;
      setTimeout(() => createRandomShootingStar(), delay);
    };

    // Longer initial delay (20-60 seconds)
    setTimeout(() => createRandomShootingStar(), 20000 + Math.random() * 40000);
  };

  // Funzione per pulire gli effetti particellari
  const cleanupParticleEffect = (key: string) => {
    if (activeParticleSystemsRef.current[key]) {
      activeParticleSystemsRef.current[key].stop();
      activeParticleSystemsRef.current[key].dispose();
      delete activeParticleSystemsRef.current[key];
    }
    
    // Pulisci anche i sistemi correlati
    Object.keys(activeParticleSystemsRef.current).forEach(systemKey => {
      if (systemKey.includes(key)) {
        activeParticleSystemsRef.current[systemKey].stop();
        activeParticleSystemsRef.current[systemKey].dispose();
        delete activeParticleSystemsRef.current[systemKey];
      }
    });
    
    // Pulisci il glow layer associato
    if (activeGlowLayersRef.current[key]) {
      activeGlowLayersRef.current[key].dispose();
      delete activeGlowLayersRef.current[key];
    }
  };

  // Funzione per creare l'effetto di creazione del pianeta
  const createPlanetCreationEffect = (planet: AbstractMesh, planetId: string) => {
    if (!sceneRef.current) return;
    
    const scene = sceneRef.current;
    
    console.log(`Creating creation effect for planet ${planetId}`);
    
    // Pulisci eventuali effetti esistenti
    cleanupParticleEffect(`creation_${planetId}`);
    
    // Crea il sistema di particelle principale
    const creationParticles = new ParticleSystem(`creation_${planetId}`, 3000, scene);
    creationParticles.particleTexture = new Texture("/effects/flare.png", scene);
    creationParticles.emitter = planet;
    creationParticles.minEmitBox = new Vector3(-0.8, -0.8, -0.8);
    creationParticles.maxEmitBox = new Vector3(0.8, 0.8, 0.8);
    
    // Colori rosso/arancione per la creazione
    creationParticles.color1 = new Color4(1.0, 0.4, 0.1, 0.8);
    creationParticles.color2 = new Color4(1.0, 0.6, 0.2, 0.8);
    creationParticles.colorDead = new Color4(0.8, 0.3, 0.1, 0);
    
    creationParticles.minSize = 0.08;
    creationParticles.maxSize = 0.2;
    creationParticles.minLifeTime = 0.8;
    creationParticles.maxLifeTime = 1.5;
    creationParticles.emitRate = 2000;
    creationParticles.blendMode = ParticleSystem.BLENDMODE_ONEONE;
    creationParticles.gravity = new Vector3(0, 0, 0);
    creationParticles.direction1 = new Vector3(-3, -3, -3);
    creationParticles.direction2 = new Vector3(3, 3, 3);
    creationParticles.minAngularSpeed = 0;
    creationParticles.maxAngularSpeed = Math.PI;
    creationParticles.minEmitPower = 1;
    creationParticles.maxEmitPower = 3;
    creationParticles.updateSpeed = 0.01;
    
    // Aggiungi gradienti di dimensione per un effetto più dinamico
    creationParticles.addSizeGradient(0, 0.08);
    creationParticles.addSizeGradient(0.3, 0.2);
    creationParticles.addSizeGradient(0.7, 0.15);
    creationParticles.addSizeGradient(1.0, 0);
    
    // Aggiungi gradienti di colore per un effetto più dinamico
    creationParticles.addColorGradient(0, new Color4(1.0, 0.4, 0.1, 0));
    creationParticles.addColorGradient(0.2, new Color4(1.0, 0.4, 0.1, 0.8));
    creationParticles.addColorGradient(0.7, new Color4(1.0, 0.6, 0.2, 0.6));
    creationParticles.addColorGradient(1.0, new Color4(0.8, 0.3, 0.1, 0));
    
    // Crea un secondo sistema di particelle per l'effetto di scintille
    const sparkParticles = new ParticleSystem(`creation_spark_${planetId}`, 1000, scene);
    sparkParticles.particleTexture = new Texture("/effects/flare.png", scene);
    sparkParticles.emitter = planet;
    sparkParticles.minEmitBox = new Vector3(-0.6, -0.6, -0.6);
    sparkParticles.maxEmitBox = new Vector3(0.6, 0.6, 0.6);
    
    sparkParticles.color1 = new Color4(1.0, 0.8, 0.3, 0.8);
    sparkParticles.color2 = new Color4(1.0, 0.6, 0.2, 0.8);
    sparkParticles.colorDead = new Color4(0.8, 0.4, 0.1, 0);
    
    sparkParticles.minSize = 0.03;
    sparkParticles.maxSize = 0.08;
    sparkParticles.minLifeTime = 0.3;
    sparkParticles.maxLifeTime = 0.6;
    sparkParticles.emitRate = 500;
    sparkParticles.blendMode = ParticleSystem.BLENDMODE_ONEONE;
    sparkParticles.gravity = new Vector3(0, 0, 0);
    sparkParticles.direction1 = new Vector3(-2, -2, -2);
    sparkParticles.direction2 = new Vector3(2, 2, 2);
    sparkParticles.minAngularSpeed = 0;
    sparkParticles.maxAngularSpeed = Math.PI * 2;
    sparkParticles.minEmitPower = 1;
    sparkParticles.maxEmitPower = 2.5;
    sparkParticles.updateSpeed = 0.005;
    
    // Avvia i sistemi di particelle
    creationParticles.start();
    sparkParticles.start();
    
    // Salva i riferimenti
    activeParticleSystemsRef.current[`creation_${planetId}`] = creationParticles;
    activeParticleSystemsRef.current[`creation_spark_${planetId}`] = sparkParticles;
    
    // Crea un glow layer temporaneo
    const glowLayer = new GlowLayer(`creationGlow_${planetId}`, scene);
    glowLayer.intensity = 1.0;
    glowLayer.blurKernelSize = 32;
    glowLayer.customEmissiveColorSelector = (mesh) => {
      if (mesh === planet) {
        return new Color3(1.0, 0.4, 0.1);
      }
      return null;
    };
    
    activeGlowLayersRef.current[`creation_${planetId}`] = glowLayer;
    
    // Ferma le particelle di creazione dopo un po'
    setTimeout(() => {
      let alpha = 1;
      const fadeInterval = setInterval(() => {
        alpha = Scalar.Lerp(alpha, 0, 0.05);
        
        if (activeParticleSystemsRef.current[`creation_${planetId}`]) {
          activeParticleSystemsRef.current[`creation_${planetId}`].emitRate = 2000 * alpha;
        }
        if (activeParticleSystemsRef.current[`creation_spark_${planetId}`]) {
          activeParticleSystemsRef.current[`creation_spark_${planetId}`].emitRate = 500 * alpha;
        }
        if (activeGlowLayersRef.current[`creation_${planetId}`]) {
          activeGlowLayersRef.current[`creation_${planetId}`].intensity = alpha;
        }
        
        if (alpha < 0.01) {
          clearInterval(fadeInterval);
          
          // Ferma i sistemi di particelle
          if (activeParticleSystemsRef.current[`creation_${planetId}`]) {
            activeParticleSystemsRef.current[`creation_${planetId}`].stop();
          }
          if (activeParticleSystemsRef.current[`creation_spark_${planetId}`]) {
            activeParticleSystemsRef.current[`creation_spark_${planetId}`].stop();
          }
          
          // Pulisci tutto dopo un breve ritardo
          setTimeout(() => {
            cleanupParticleEffect(`creation_${planetId}`);
          }, 500);
        }
      }, 16);
    }, 2000);
  };

  // Funzione per pulire gli effetti di evoluzione
  const cleanupEvolutionEffect = (planetId: string) => {
    // Pulisci il sistema di particelle
    if (activeParticleSystemsRef.current[planetId]) {
      activeParticleSystemsRef.current[planetId].stop();
      activeParticleSystemsRef.current[planetId].dispose();
      delete activeParticleSystemsRef.current[planetId];
    }
    
    // Pulisci anche i sistemi correlati
    Object.keys(activeParticleSystemsRef.current).forEach(systemKey => {
      if (systemKey.includes(planetId)) {
        activeParticleSystemsRef.current[systemKey].stop();
        activeParticleSystemsRef.current[systemKey].dispose();
        delete activeParticleSystemsRef.current[systemKey];
      }
    });
    
    // Pulisci il glow layer associato
    if (activeGlowLayersRef.current[planetId]) {
      activeGlowLayersRef.current[planetId].dispose();
      delete activeGlowLayersRef.current[planetId];
    }
    
    // Rimuovi l'observer associato se esiste
    if (observersRef.current[`evolution_${planetId}`] !== undefined && sceneRef.current) {
      sceneRef.current.onBeforeRenderObservable.remove(observersRef.current[`evolution_${planetId}`]);
      delete observersRef.current[`evolution_${planetId}`];
    }
  };

  // Funzione migliorata per creare l'effetto di evoluzione
  const createEvolutionEffect = (planet: AbstractMesh, planetId: string) => {
    if (!sceneRef.current) return;

    const scene = sceneRef.current;
    
    console.log(`Creating evolution effect for planet ${planetId}`);
    
    // Pulisci eventuali effetti esistenti
    cleanupEvolutionEffect(planetId);
    
    // Salva le animazioni originali
    const originalAnimations = [...planet.animations];
    
    // Crea il gruppo di animazione
    const evolutionGroup = new AnimationGroup(`evolutionGroup_${planetId}`, scene);

    // Sistema di particelle principale (esplosione)
    const explosionParticles = new ParticleSystem(`evolution_${planetId}`, 5000, scene);
    explosionParticles.particleTexture = new Texture("/effects/flare.png", scene);
    explosionParticles.emitter = planet;
    explosionParticles.minEmitBox = new Vector3(-1.0, -1.0, -1.0);
    explosionParticles.maxEmitBox = new Vector3(1.0, 1.0, 1.0);
    
    // Colori blu/azzurro per l'evoluzione (compound)
    explosionParticles.color1 = new Color4(0.2, 0.5, 1.0, 0.8);
    explosionParticles.color2 = new Color4(0.1, 0.3, 0.8, 0.8);
    explosionParticles.colorDead = new Color4(0, 0.1, 0.3, 0);
    
    explosionParticles.minSize = 0.1;
    explosionParticles.maxSize = 0.3;
    explosionParticles.minLifeTime = 0.8;
    explosionParticles.maxLifeTime = 1.5;
    explosionParticles.emitRate = 3000;
    explosionParticles.blendMode = ParticleSystem.BLENDMODE_ONEONE;
    explosionParticles.gravity = new Vector3(0, 0, 0);
    explosionParticles.direction1 = new Vector3(-4, -4, -4);
    explosionParticles.direction2 = new Vector3(4, 4, 4);
    explosionParticles.minAngularSpeed = 0;
    explosionParticles.maxAngularSpeed = Math.PI;
    explosionParticles.minEmitPower = 2;
    explosionParticles.maxEmitPower = 5;
    explosionParticles.updateSpeed = 0.01;

    explosionParticles.addSizeGradient(0, 0.1);
    explosionParticles.addSizeGradient(0.3, 0.3);
    explosionParticles.addSizeGradient(0.7, 0.2);
    explosionParticles.addSizeGradient(1.0, 0);

    explosionParticles.addColorGradient(0, new Color4(0.2, 0.5, 1.0, 0));
    explosionParticles.addColorGradient(0.2, new Color4(0.2, 0.5, 1.0, 1.0));
    explosionParticles.addColorGradient(0.7, new Color4(0.1, 0.3, 0.8, 0.8));
    explosionParticles.addColorGradient(1.0, new Color4(0, 0.1, 0.3, 0));

    explosionParticles.addRampGradient(0.0, Color3.White());
    explosionParticles.addRampGradient(0.5, new Color3(0.2, 0.5, 1.0));
    explosionParticles.addRampGradient(1.0, new Color3(0, 0.1, 0.3));
    explosionParticles.useRampGradients = true;
    
    // Sistema di particelle per l'onda di espansione
    const waveParticles = new ParticleSystem(`evolution_wave_${planetId}`, 1000, scene);
    waveParticles.particleTexture = new Texture("/effects/flare.png", scene);
    waveParticles.emitter = planet;
    waveParticles.minEmitBox = new Vector3(-0.2, -0.2, -0.2);
    waveParticles.maxEmitBox = new Vector3(0.2, 0.2, 0.2);
    
    waveParticles.color1 = new Color4(0.5, 0.8, 1.0, 0.8);
    waveParticles.color2 = new Color4(0.3, 0.6, 0.9, 0.8);
    waveParticles.colorDead = new Color4(0.1, 0.3, 0.6, 0);
    
    waveParticles.minSize = 0.05;
    waveParticles.maxSize = 0.15;
    waveParticles.minLifeTime = 0.5;
    waveParticles.maxLifeTime = 1.0;
    waveParticles.emitRate = 1000;
    waveParticles.blendMode = ParticleSystem.BLENDMODE_ONEONE;
    waveParticles.gravity = new Vector3(0, 0, 0);
    waveParticles.direction1 = new Vector3(-1, -1, -1);
    waveParticles.direction2 = new Vector3(1, 1, 1);
    waveParticles.minAngularSpeed = 0;
    waveParticles.maxAngularSpeed = Math.PI;
    waveParticles.minEmitPower = 1;
    waveParticles.maxEmitPower = 3;
    waveParticles.updateSpeed = 0.01;
    
    // Animazione di scala per il pianeta
    const scaleAnimation = new Animation(
      "scale",
      "scaling",
      60,
      Animation.ANIMATIONTYPE_VECTOR3,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );
    
    const currentScale = planet.scaling.clone();
    const scaleKeys = [];
    scaleKeys.push({
      frame: 0,
      value: currentScale
    });
    scaleKeys.push({
      frame: 15,
      value: currentScale.multiply(new Vector3(1.5, 1.5, 1.5))
    });
    scaleKeys.push({
      frame: 30,
      value: currentScale
    });
    
    scaleAnimation.setKeys(scaleKeys);
    evolutionGroup.addTargetedAnimation(scaleAnimation, planet);
    
    // Crea un glow layer
    const glowLayer = new GlowLayer(`evolutionGlow_${planetId}`, scene);
    glowLayer.intensity = 0;
    glowLayer.blurKernelSize = 64;
    glowLayer.customEmissiveColorSelector = (mesh) => {
      if (mesh === planet) {
        return new Color3(0.2, 0.5, 1.0);
      }
      return null;
    };

    const glowAnimation = new Animation(
      "glow",
      "intensity",
      60,
      Animation.ANIMATIONTYPE_FLOAT,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );

    const glowKeys = [];
    glowKeys.push({ frame: 0, value: 0 });
    glowKeys.push({ frame: 15, value: 1.5 });
    glowKeys.push({ frame: 30, value: 0 });

    glowAnimation.setKeys(glowKeys);
    evolutionGroup.addTargetedAnimation(glowAnimation, glowLayer);

    // Salva i riferimenti
    activeParticleSystemsRef.current[`evolution_${planetId}`] = explosionParticles;
    activeParticleSystemsRef.current[`evolution_wave_${planetId}`] = waveParticles;
    activeGlowLayersRef.current[`evolution_${planetId}`] = glowLayer;

    // Avvia gli effetti
    explosionParticles.start();
    waveParticles.start();
    evolutionGroup.play(false);

    // Crea un'esplosione visiva
    const createExplosion = () => {
      const explosionMesh = MeshBuilder.CreateSphere(`explosion_${planetId}`, { diameter: 0.1 }, scene);
      explosionMesh.position = planet.position.clone();
      explosionMesh.isVisible = false;
      
      const explosionAnimation = new Animation(
        "explosionScale",
        "scaling",
        60,
        Animation.ANIMATIONTYPE_VECTOR3,
        Animation.ANIMATIONLOOPMODE_CONSTANT
      );
      
      const explosionKeys = [];
      explosionKeys.push({
        frame: 0,
        value: new Vector3(1, 1, 1)
      });
      explosionKeys.push({
        frame: 10,
        value: new Vector3(10, 10, 10)
      });
      
      explosionAnimation.setKeys(explosionKeys);
      explosionMesh.animations = [explosionAnimation];
      
      const explosionPS = new ParticleSystem(`explosion_burst_${planetId}`, 500, scene);
      explosionPS.particleTexture = new Texture("/effects/flare.png", scene);
      explosionPS.emitter = explosionMesh;
      explosionPS.minEmitBox = new Vector3(-0.1, -0.1, -0.1);
      explosionPS.maxEmitBox = new Vector3(0.1, 0.1, 0.1);
      
      explosionPS.color1 = new Color4(1, 1, 1, 1);
      explosionPS.color2 = new Color4(0.5, 0.8, 1.0, 1);
      explosionPS.colorDead = new Color4(0.2, 0.5, 1.0, 0);
      
      explosionPS.minSize = 0.1;
      explosionPS.maxSize = 0.5;
      explosionPS.minLifeTime = 0.3;
      explosionPS.maxLifeTime = 0.5;
      explosionPS.emitRate = 500;
      explosionPS.blendMode = ParticleSystem.BLENDMODE_ONEONE;
      explosionPS.gravity = new Vector3(0, 0, 0);
      explosionPS.direction1 = new Vector3(-5, -5, -5);
      explosionPS.direction2 = new Vector3(5, 5, 5);
      explosionPS.minAngularSpeed = 0;
      explosionPS.maxAngularSpeed = Math.PI * 2;
      explosionPS.minEmitPower = 5;
      explosionPS.maxEmitPower = 10;
      explosionPS.updateSpeed = 0.01;
      
      explosionPS.start();
      
      scene.beginAnimation(explosionMesh, 0, 10, false, 1, () => {
        setTimeout(() => {
          explosionPS.stop();
          setTimeout(() => {
            explosionMesh.dispose();
            explosionPS.dispose();
          }, 500);
        }, 100);
      });
    };
    
    // Crea l'esplosione iniziale
    createExplosion();

    let fadeOutStarted = false;
    const observerId = scene.onBeforeRenderObservable.add(() => {
      if (!fadeOutStarted && evolutionGroup.isPlaying === false) {
        fadeOutStarted = true;
        let alpha = 1;
        
        // Ripristina le animazioni originali
        planet.animations = originalAnimations;
        
        // Se c'era un'animazione di rotazione, riavviala
        const rotationAnim = originalAnimations.find(a => a.name === "rotation");
        if (rotationAnim) {
          scene.beginAnimation(planet, 0, 360, true, 1);
        }
        
        const fadeInterval = setInterval(() => {
          alpha = Scalar.Lerp(alpha, 0, 0.05);
          
          if (activeParticleSystemsRef.current[`evolution_${planetId}`]) {
            activeParticleSystemsRef.current[`evolution_${planetId}`].emitRate = 3000 * alpha;
          }
          if (activeParticleSystemsRef.current[`evolution_wave_${planetId}`]) {
            activeParticleSystemsRef.current[`evolution_wave_${planetId}`].emitRate = 1000 * alpha;
          }
          
          if (alpha < 0.01) {
            clearInterval(fadeInterval);
            
            // Ferma i sistemi di particelle
            if (activeParticleSystemsRef.current[`evolution_${planetId}`]) {
              activeParticleSystemsRef.current[`evolution_${planetId}`].stop();
            }
            if (activeParticleSystemsRef.current[`evolution_wave_${planetId}`]) {
              activeParticleSystemsRef.current[`evolution_wave_${planetId}`].stop();
            }
            
            // Pulisci tutto dopo un breve ritardo
            setTimeout(() => {
              // Rimuovi l'observer
              scene.onBeforeRenderObservable.remove(observerId);
              delete observersRef.current[`evolution_${planetId}`];
              
              // Pulisci l'effetto
              cleanupEvolutionEffect(planetId);
              evolutionGroup.dispose();
            }, 500);
          }
        }, 16);
      }
    });
    
    // Salva il riferimento all'observer
    observersRef.current[`evolution_${planetId}`] = observerId;
  };

  useEffect(() => {
    if (!canvasRef.current) return;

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

    const camera = new ArcRotateCamera(
      "camera",
      0,
      Math.PI / 2.5,
      20,
      Vector3.Zero(),
      scene
    );
    camera.attachControl(canvasRef.current, true);
    camera.lowerRadiusLimit = 10;
    camera.upperRadiusLimit = 30;
    camera.lowerBetaLimit = Math.PI / 3;
    camera.upperBetaLimit = Math.PI / 2.2;
    camera.wheelPrecision = 50;
    camera.pinchPrecision = 50;
    camera.useFramingBehavior = true;

    const hemisphericLight = new HemisphericLight(
      "light",
      new Vector3(0, 1, 0),
      scene
    );
    hemisphericLight.intensity = 0.2;
    hemisphericLight.groundColor = new Color3(0.2, 0.2, 0.3);

    const sunLight = new PointLight("sunLight", Vector3.Zero(), scene);
    sunLight.intensity = 3;

    const createStars = () => {
      for (let layer = 0; layer < 2; layer++) {
        const isNearLayer = layer === 0;
        const starCount = isNearLayer ? 2000 : 1500;
        const baseSize = isNearLayer ? 0.035 : 0.025;
        const distanceRange = isNearLayer ? [40, 60] : [60, 80];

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

          const distance = distanceRange[0] + Math.random() * (distanceRange[1] - distanceRange[0]);
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          
          star.position = new Vector3(
            distance * Math.sin(phi) * Math.cos(theta),
            distance * Math.sin(phi) * Math.sin(theta),
            distance * Math.cos(phi)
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

    createStars();
    startShootingStarSystem(scene);

    const handleSystemCreation = () => {
      createOrbitalPaths();
      setOrbitsCreated(true);
    };

    const handlePlanetEvolution = (event: CustomEvent) => {
      const { planetId } = event.detail;
      const planet = planetsRef.current[planetId];
      if (planet) {
        createEvolutionEffect(planet, planetId);
      }
    };

    const handlePlanetModelUpdate = (event: CustomEvent) => {
      const { planetId, newLevel } = event.detail;
      console.log(`Model update event received for planet ${planetId} to level ${newLevel}`);
      
      setTimeout(() => {
        if (planetsRef.current[planetId]) {
          updatePlanetModel(planetId, newLevel);
        } else {
          console.error(`Planet ${planetId} not found for model update`);
        }
      }, 100);
    };

    window.addEventListener('createSystem', handleSystemCreation);
    window.addEventListener('planetEvolution', handlePlanetEvolution as EventListener);
    window.addEventListener('planetModelUpdate', handlePlanetModelUpdate as EventListener);

    engine.runRenderLoop(() => {
      scene.render();
    });

    let resizeTimeout: number;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        engine.resize();
      }, 100);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      // Pulisci tutti gli effetti particellari attivi
      Object.keys(activeParticleSystemsRef.current).forEach(key => {
        const particleSystem = activeParticleSystemsRef.current[key];
        if (particleSystem) {
          particleSystem.stop();
          particleSystem.dispose();
        }
      });
      activeParticleSystemsRef.current = {};
      
      // Pulisci tutti i glow layer attivi
      Object.keys(activeGlowLayersRef.current).forEach(key => {
        const glowLayer = activeGlowLayersRef.current[key];
        if (glowLayer) {
          glowLayer.dispose();
        }
      });
      activeGlowLayersRef.current = {};
      
      // Pulisci tutti gli observer
      Object.values(observersRef.current).forEach(observerId => {
        if (scene.onBeforeRenderObservable) {
          scene.onBeforeRenderObservable.remove(observerId);
        }
      });
      observersRef.current = {};
      
      engine.dispose();
      window.removeEventListener('createSystem', handleSystemCreation);
      window.removeEventListener('planetEvolution', handlePlanetEvolution as EventListener);
      window.removeEventListener('planetModelUpdate', handlePlanetModelUpdate as EventListener);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !orbitsCreated) return;

    const newPlanets = planets.filter(
      planet => !previousPlanetsRef.current.find(p => p.id === planet.id)
    );

    newPlanets.forEach(planet => {
      if (!animatingPlanetsRef.current.has(planet.id)) {
        createPlanetWithAnimation(planet);
      }
    });

    previousPlanetsRef.current = planets;
  }, [planets, orbitsCreated]);

  const createPlanetWithAnimation = async (planetData: { id: string; name: string; position: number; size: number; level: number }) => {
    if (!sceneRef.current) return;

    if (animatingPlanetsRef.current.has(planetData.id)) {
      return;
    }
    animatingPlanetsRef.current.add(planetData.id);

    const scene = sceneRef.current;
    const isFirstPlanet = planetData.position === 1;
    
    const baseRadius = 2;
    const radiusIncrement = 1.5;
    const orbitRadius = isFirstPlanet ? 0 : baseRadius + ((planetData.position - 2) * radiusIncrement);

    const randomAngle = Math.random() * Math.PI * 2;

    try {
      // Crea un nodo per l'orbita
      const orbitNode = new TransformNode(`orbitNode_${planetData.id}`, scene);
      orbitNode.position = Vector3.Zero();
      
      // Crea un nodo per il pianeta
      const planetNode = new TransformNode(`planetNode_${planetData.id}`, scene);
      planetNode.parent = orbitNode;
      planetNode.position = new Vector3(orbitRadius, 10, 0);
      
      // Ruota il nodo dell'orbita per posizionare il pianeta all'angolo casuale
      orbitNode.rotation = new Vector3(0, randomAngle, 0);
      
      try {
        // Carica il modello 3D del pianeta
        const planetModel = PLANET_EVOLUTION[planetData.level - 1];
        const modelPath = `/models/${planetModel.name.toLowerCase()}/`;
        
        console.log(`Loading planet model from: ${modelPath}planet.glb`);
        
        const result = await SceneLoader.ImportMeshAsync(
          "",
          modelPath,
          "planet.glb",
          scene
        );
        
        const planetMesh = result.meshes[0];
        planetMesh.name = `planet_mesh_${planetData.id}`;
        planetMesh.parent = planetNode;
        
        // Assicurati che il materiale sia visibile
        planetMesh.getChildMeshes().forEach((mesh, index) => {
          mesh.name = `planet_child_${planetData.id}_${index}`;
          
          if (mesh.material && mesh.material instanceof StandardMaterial) {
            const stdMat = mesh.material as StandardMaterial;
            stdMat.alpha = 1;
            // Aggiungi emissività per garantire che il modello sia sempre visibile
            stdMat.emissiveColor = new Color3(0.2, 0.2, 0.2);
            stdMat.specularColor = new Color3(0.5, 0.5, 0.5);
          }
        });
        
        const fixedSize = PLANET_FIXED_SIZES[planetData.level] || 0.0009;
        console.log(`Using fixed size: ${fixedSize} for level ${planetData.level}`);
        
        planetMesh.scaling.setAll(0);
        
        // Verifica se il modello è visibile dopo il caricamento
        setTimeout(() => {
          if (planetMesh.getBoundingInfo().boundingSphere.radius < 0.001) {
            console.log("Modello non visibile, applicazione materiale di fallback");
            const fallbackMaterial = new StandardMaterial(`fallbackMat_${planetData.id}`, scene);
            fallbackMaterial.diffuseColor = new Color3(0.8, 0.8, 0.8);
            fallbackMaterial.emissiveColor = new Color3(0.2, 0.2, 0.2);
            planetMesh.material = fallbackMaterial;
          }
        }, 1000);
        
        const scaleAnim = new Animation(
          "scale",
          "scaling",
          60,
          Animation.ANIMATIONTYPE_VECTOR3,
          Animation.ANIMATIONLOOPMODE_CONSTANT
        );
        
        const scaleKeys = [];
        scaleKeys.push({
          frame: 0,
          value: new Vector3(0, 0, 0)
        });
        scaleKeys.push({
          frame: 30,
          value: new Vector3(fixedSize, fixedSize, fixedSize)
        });
        
        scaleAnim.setKeys(scaleKeys);
        
        // Crea l'animazione di rotazione
        const rotationAnim = new Animation(
          "rotation",
          "rotation.y",
          60,
          Animation.ANIMATIONTYPE_FLOAT,
          Animation.ANIMATIONLOOPMODE_CYCLE
        );
        
        const rotationKeys = [];
        const rotationFrames = 360;
        for (let frame = 0; frame <= rotationFrames; frame += 10) {
          const angle = (frame / rotationFrames) * Math.PI * 2;
          rotationKeys.push({
            frame: frame,
            value: angle
          });
        }
        rotationAnim.setKeys(rotationKeys);
        
        const levitationAnim = new Animation(
          "levitation",
          "position.y",
          60,
          Animation.ANIMATIONTYPE_FLOAT,
          Animation.ANIMATIONLOOPMODE_CYCLE
        );
        
        const levitationKeys = [];
        const levitationFrames = 180;
        const levitationAmplitude = 0.05;
        
        for (let frame = 0; frame <= levitationFrames; frame += 5) {
          const progress = frame / levitationFrames;
          levitationKeys.push({
            frame: frame,
            value: levitationAmplitude * Math.sin(progress * Math.PI * 2)
          });
        }
        levitationAnim.setKeys(levitationKeys);
        
        const orbitAnim = new Animation(
          "orbit",
          "rotation.y",
          30,
          Animation.ANIMATIONTYPE_FLOAT,
          Animation.ANIMATIONLOOPMODE_CYCLE
        );
        
        const orbitKeys = [];
        const orbitFrames = 600;
        for (let frame = 0; frame <= orbitFrames; frame += 10) {
          const angle = (frame / orbitFrames) * Math.PI * 2;
          orbitKeys.push({
            frame: frame,
            value: angle
          });
        }
        orbitAnim.setKeys(orbitKeys);
        
        // Avvia le animazioni
        planetMesh.animations = [scaleAnim];
        
        // Crea l'effetto particellare per la creazione del pianeta
        createPlanetCreationEffect(planetMesh, planetData.id);
        
        scene.beginAnimation(planetMesh, 0, 30, false, 1, () => {
          // Dopo l'animazione di scala, avvia la rotazione
          planetMesh.animations = [rotationAnim];
          planetNode.animations = [levitationAnim];
          orbitNode.animations = [orbitAnim];
          
          scene.beginAnimation(planetMesh, 0, rotationFrames, true, 1);
          scene.beginAnimation(planetNode, 0, levitationFrames, true, 0.5);
          scene.beginAnimation(orbitNode, 0, orbitFrames, true, 0.2);
          
          const dropAnim = new Animation(
            "drop",
            "position.y",
            60,
            Animation.ANIMATIONTYPE_FLOAT,
            Animation.ANIMATIONLOOPMODE_CONSTANT
          );
          
          const dropKeys = [];
          dropKeys.push({
            frame: 0,
            value: 10
          });
          dropKeys.push({
            frame: 60,
            value: 0
          });
          
          const easingFunction = new CircleEase();
          easingFunction.setEasingMode(EasingFunction.EASINGMODE_EASEOUT);
          dropAnim.setEasingFunction(easingFunction);
          
          dropAnim.setKeys(dropKeys);
          planetNode.animations = [dropAnim];
          scene.beginAnimation(planetNode, 0, 60, false, 1, () => {
            planetNode.animations = [levitationAnim];
            scene.beginAnimation(planetNode, 0, levitationFrames, true, 0.5);
            
            animatingPlanetsRef.current.delete(planetData.id);
          });
        });
        
        planetsRef.current[planetData.id] = planetMesh;
        
      } catch (error) {
        console.error("Error loading planet model:", error);
        createFallbackPlanet(scene, planetNode, orbitNode, planetData);
      }
    } catch (error) {
      console.error("Error in createPlanetWithAnimation:", error);
      animatingPlanetsRef.current.delete(planetData.id);
    }
  };

  const createFallbackPlanet = (scene: Scene, planetNode: TransformNode, orbitNode: TransformNode, planetData: { id: string; level: number }) => {
    console.log(`Creating fallback planet for level ${planetData.level}`);
    
    const fixedSize = PLANET_FIXED_SIZES[planetData.level] || 0.0009;
    
    const fallbackMesh = MeshBuilder.CreateSphere(`fallbackPlanet_${planetData.id}`, { 
      diameter: 1,
      segments: 32
    }, scene);
    fallbackMesh.parent = planetNode;
    
    const material = new StandardMaterial(`fallbackMaterial_${planetData.id}`, scene);
    
    switch(planetData.level) {
      case 1: // Earth
        material.diffuseColor = new Color3(0.2, 0.4, 0.8);
        break;
      case 2: // Moon
        material.diffuseColor = new Color3(0.8, 0.8, 0.8);
        break;
      case 3: // Mercury
        material.diffuseColor = new Color3(0.8, 0.6, 0.2);
        break;
      case 4: // Venus
        material.diffuseColor = new Color3(0.9, 0.7, 0.3);
        break;
      case 5: // Mars
        material.diffuseColor = new Color3(0.8, 0.2, 0.2);
        break;
      case 6: // Jupiter
        material.diffuseColor = new Color3(0.8, 0.7, 0.5);
        break;
      case 7: // Saturn
        material.diffuseColor = new Color3(0.9, 0.8, 0.6);
        break;
      case 8: // Uranus
        material.diffuseColor = new Color3(0.5, 0.8, 0.9);
        break;
      case 9: // Neptune
        material.diffuseColor = new Color3(0.2, 0.4, 0.8);
        break;
      case 10: // Sun
        material.diffuseColor = new Color3(1.0, 0.8, 0.0);
        material.emissiveColor = new Color3(1.0, 0.6, 0.0);
        break;
      default:
        material.diffuseColor = new Color3(0.5, 0.5, 0.5);
    }
    
    // Aggiungi emissività per garantire che il modello sia sempre visibile
    material.emissiveColor = new Color3(0.2, 0.2, 0.2);
    material.specularColor = new Color3(0.5, 0.5, 0.5);
    
    fallbackMesh.material = material;
    fallbackMesh.scaling.setAll(0);
    
    const scaleAnim = new Animation(
      "scale",
      "scaling",
      60,
      Animation.ANIMATIONTYPE_VECTOR3,
      Animation.ANIMATIONLOOPMODE_CONSTANT
    );
    
    const scaleKeys = [];
    scaleKeys.push({
      frame: 0,
      value: new Vector3(0, 0, 0)
    });
    scaleKeys.push({
      frame: 30,
      value: new Vector3(fixedSize, fixedSize, fixedSize)
    });
    
    scaleAnim.setKeys(scaleKeys);
    
    // Crea l'animazione di rotazione
    const rotationAnim = new Animation(
      "rotation",
      "rotation.y",
      60,
      Animation.ANIMATIONTYPE_FLOAT,
      Animation.ANIMATIONLOOPMODE_CYCLE
    );
    
    const rotationKeys = [];
    const rotationFrames = 360;
    for (let frame = 0; frame <= rotationFrames; frame += 10) {
      const angle = (frame / rotationFrames) * Math.PI * 2;
      rotationKeys.push({
        frame: frame,
        value: angle
      });
    }
    rotationAnim.setKeys(rotationKeys);
    
    const levitationAnim = new Animation(
      "levitation",
      "position.y",
      60,
      Animation.ANIMATIONTYPE_FLOAT,
      Animation.ANIMATIONLOOPMODE_CYCLE
    );
    
    const levitationKeys = [];
    const levitationFrames = 180;
    const levitationAmplitude = 0.05;
    
    for (let frame = 0; frame <= levitationFrames; frame += 5) {
      const progress = frame / levitationFrames;
      levitationKeys.push({
        frame: frame,
        value: levitationAmplitude * Math.sin(progress * Math.PI * 2)
      });
    }
    levitationAnim.setKeys(levitationKeys);
    
    const orbitAnim = new Animation(
      "orbit",
      "rotation.y",
      30,
      Animation.ANIMATIONTYPE_FLOAT,
      Animation.ANIMATIONLOOPMODE_CYCLE
    );
    
    const orbitKeys = [];
    const orbitFrames = 600;
    for (let frame = 0; frame <= orbitFrames; frame += 10) {
      const angle = (frame / orbitFrames) * Math.PI * 2;
      orbitKeys.push({
        frame: frame,
        value: angle
      });
    }
    orbitAnim.setKeys(orbitKeys);
    
    // Avvia le animazioni
    fallbackMesh.animations = [scaleAnim];
    
    // Crea l'effetto particellare per la creazione del pianeta
    createPlanetCreationEffect(fallbackMesh, planetData.id);
    
    scene.beginAnimation(fallbackMesh, 0, 30, false, 1, () => {
      // Dopo l'animazione di scala, avvia la rotazione
      fallbackMesh.animations = [rotationAnim];
      planetNode.animations = [levitationAnim];
      orbitNode.animations = [orbitAnim];
      
      scene.beginAnimation(fallbackMesh, 0, rotationFrames, true, 1);
      scene.beginAnimation(planetNode, 0, levitationFrames, true, 0.5);
      scene.beginAnimation(orbitNode, 0, orbitFrames, true, 0.2);
      
      const dropAnim = new Animation(
        "drop",
        "position.y",
        60,
        Animation.ANIMATIONTYPE_FLOAT,
        Animation.ANIMATIONLOOPMODE_CONSTANT
      );
      
      const dropKeys = [];
      dropKeys.push({
        frame: 0,
        value: 10
      });
      dropKeys.push({
        frame: 60,
        value: 0
      });
      
      const easingFunction = new CircleEase();
      easingFunction.setEasingMode(EasingFunction.EASINGMODE_EASEOUT);
      dropAnim.setEasingFunction(easingFunction);
      
      dropAnim.setKeys(dropKeys);
      planetNode.animations = [dropAnim];
      scene.beginAnimation(planetNode, 0, 60, false, 1, () => {
        planetNode.animations = [levitationAnim];
        scene.beginAnimation(planetNode, 0, levitationFrames, true, 0.5);
        
        animatingPlanetsRef.current.delete(planetData.id);
      });
    });
    
    planetsRef.current[planetData.id] = fallbackMesh;
  };

  const updatePlanetModel = async (planetId: string, newLevel: number) => {
    if (!sceneRef.current || !planetsRef.current[planetId]) {
      console.error(`Cannot update model: scene or planet ${planetId} not found`);
      return;
    }

    console.log(`Updating planet model for ${planetId} to level ${newLevel}`);

    try {
      const scene = sceneRef.current;
      const oldPlanetMesh = planetsRef.current[planetId];
      
      const planetNode = oldPlanetMesh.parent as TransformNode;
      const orbitNode = planetNode?.parent as TransformNode;
      
      if (!planetNode || !orbitNode) {
        console.error(`Cannot find planet node or orbit node for planet ${planetId}`);
        return;
      }
      
      const oldPosition = oldPlanetMesh.position.clone();
      const animations = {
        rotation: oldPlanetMesh.animations.find(a => a.name === "rotation"),
        levitation: planetNode.animations.find(a => a.name === "levitation"),
        orbit: orbitNode.animations.find(a => a.name === "orbit")
      };
      
      if (newLevel < 1 || newLevel > 10) {
        console.error(`Invalid level: ${newLevel}`);
        return;
      }
      
      const planetModel = PLANET_EVOLUTION[newLevel - 1];
      const modelPath = `/models/${planetModel.name.toLowerCase()}/`;

      console.log(`Loading new model from: ${modelPath}planet.glb`);

      try {
        console.log(`Attempting to load model from: ${modelPath}planet.glb`);
        
        const result = await SceneLoader.ImportMeshAsync(
          "",
          modelPath,
          "planet.glb",
          scene
        );
        
        console.log(`Model loaded successfully: ${result.meshes.length} meshes`);
        
        const newPlanetMesh = result.meshes[0];
        newPlanetMesh.name = `planet_mesh_${planetId}_level_${newLevel}`;
        newPlanetMesh.parent = planetNode;
        newPlanetMesh.position = oldPosition;
        newPlanetMesh.scaling.setAll(0);
        
        // Assicurati che il materiale sia visibile
        if (newPlanetMesh.material && newPlanetMesh.material instanceof StandardMaterial) {
          const stdMat = newPlanetMesh.material as StandardMaterial;
          stdMat.alpha = 1;
          // Aggiungi emissività per garantire che il modello sia sempre visibile
          stdMat.emissiveColor = new Color3(0.2, 0.2, 0.2);
          stdMat.specularColor = new Color3(0.5, 0.5, 0.5);
        }
        
        // Applica lo stesso trattamento ai mesh figli
        newPlanetMesh.getChildMeshes().forEach((mesh, index) => {
          mesh.name = `planet_child_${planetId}_level_${newLevel}_${index}`;
          
          if (mesh.material && mesh.material instanceof StandardMaterial) {
            const stdMat = mesh.material as StandardMaterial;
            stdMat.alpha = 1;
            // Aggiungi emissività per garantire che il modello sia sempre visibile
            stdMat.emissiveColor = new Color3(0.2, 0.2, 0.2);
            stdMat.specularColor = new Color3(0.5, 0.5, 0.5);
          }
        });
        
        // Verifica se il modello è visibile dopo il caricamento
        setTimeout(() => {
          if (newPlanetMesh.getBoundingInfo().boundingSphere.radius < 0.001) {
            console.log("Modello non visibile, applicazione materiale di fallback");
            const fallbackMaterial = new StandardMaterial(`fallbackMat_${planetId}_level_${newLevel}`, scene);
            fallbackMaterial.diffuseColor = new Color3(0.8, 0.8, 0.8);
            fallbackMaterial.emissiveColor = new Color3(0.2, 0.2, 0.2);
            newPlanetMesh.material = fallbackMaterial;
          }
        }, 1000);
        
        const fixedSize = PLANET_FIXED_SIZES[newLevel] || 0.0009;
        
        const scaleAnim = new Animation(
          "scale",
          "scaling",
          60,
          Animation.ANIMATIONTYPE_VECTOR3,
          Animation.ANIMATIONLOOPMODE_CONSTANT
        );
        
        const scaleKeys = [];
        scaleKeys.push({
          frame: 0,
          value: new Vector3(0, 0, 0)
        });
        scaleKeys.push({
          frame: 30,
          value: new Vector3(fixedSize, fixedSize, fixedSize)
        });
        
        scaleAnim.setKeys(scaleKeys);
        
        newPlanetMesh.animations = [scaleAnim];
        scene.beginAnimation(newPlanetMesh, 0, 30, false, 1, () => {
          oldPlanetMesh.dispose(false, true);
          
          if (animations.rotation) {
            // Crea l'animazione di rotazione
            const rotationAnim = new Animation(
              "rotation",
              "rotation.y",
              60,
              Animation.ANIMATIONTYPE_FLOAT,
              Animation.ANIMATIONLOOPMODE_CYCLE
            );
            
            const rotationKeys = [];
            const rotationFrames = 360;
            for (let frame = 0; frame <= rotationFrames; frame += 10) {
              const angle = (frame / rotationFrames) * Math.PI * 2;
              rotationKeys.push({
                frame: frame,
                value: angle
              });
            }
            rotationAnim.setKeys(rotationKeys);
            
            newPlanetMesh.animations = [rotationAnim];
            scene.beginAnimation(newPlanetMesh, 0, rotationFrames, true, 1);
          }
          
          // Aggiorna il riferimento al pianeta
          planetsRef.current[planetId] = newPlanetMesh;
          
          // Crea l'effetto di evoluzione
          createEvolutionEffect(newPlanetMesh, planetId);
        });
        
      } catch (error) {
        console.error(`Error loading new model: ${error}`);
        
        // Crea un pianeta di fallback
        const fallbackMesh = MeshBuilder.CreateSphere(`fallbackPlanet_${planetId}_level_${newLevel}`, { 
          diameter: 1,
          segments: 32
        }, scene);
        fallbackMesh.parent = planetNode;
        fallbackMesh.position = oldPosition;
        
        const material = new StandardMaterial(`fallbackMaterial_${planetId}_level_${newLevel}`, scene);
        
        switch(newLevel) {
          case 1: // Earth
            material.diffuseColor = new Color3(0.2, 0.4, 0.8);
            break;
          case 2: // Moon
            material.diffuseColor = new Color3(0.8, 0.8, 0.8);
            break;
          case 3: // Mercury
            material.diffuseColor = new Color3(0.8, 0.6, 0.2);
            break;
          case 4: // Venus
            material.diffuseColor = new Color3(0.9, 0.7, 0.3);
            break;
          case 5: // Mars
            material.diffuseColor = new Color3(0.8, 0.2, 0.2);
            break;
          case 6: // Jupiter
            material.diffuseColor = new Color3(0.8, 0.7, 0.5);
            break;
          case 7: // Saturn
            material.diffuseColor = new Color3(0.9, 0.8, 0.6);
            break;
          case 8: // Uranus
            material.diffuseColor = new Color3(0.5, 0.8, 0.9);
            break;
          case 9: // Neptune
            material.diffuseColor = new Color3(0.2, 0.4, 0.8);
            break;
          case 10: // Sun
            material.diffuseColor = new Color3(1.0, 0.8, 0.0);
            material.emissiveColor = new Color3(1.0, 0.6, 0.0);
            break;
          default:
            material.diffuseColor = new Color3(0.5, 0.5, 0.5);
        }
        
        // Aggiungi emissività per garantire che il modello sia sempre visibile
        material.emissiveColor = new Color3(0.2, 0.2, 0.2);
        material.specularColor = new Color3(0.5, 0.5, 0.5);
        
        fallbackMesh.material = material;
        fallbackMesh.scaling.setAll(0);
        const fixedSize = PLANET_FIXED_SIZES[newLevel] || 0.0009;

        
        const scaleAnim = new Animation(
          "scale",
          "scaling",
          60,
          Animation.ANIMATIONTYPE_VECTOR3,
          Animation.ANIMATIONLOOPMODE_CONSTANT
        );
        
        const scaleKeys = [];
        scaleKeys.push({
          frame: 0,
          value: new Vector3(0, 0, 0)
        });
        scaleKeys.push({
          frame: 30,
          value: new Vector3(fixedSize, fixedSize, fixedSize)
        });
        
        scaleAnim.setKeys(scaleKeys);
        
        fallbackMesh.animations = [scaleAnim];
        scene.beginAnimation(fallbackMesh, 0, 30, false, 1, () => {
          oldPlanetMesh.dispose(false, true);
          
          if (animations.rotation) {
            // Crea l'animazione di rotazione
            const rotationAnim = new Animation(
              "rotation",
              "rotation.y",
              60,
              Animation.ANIMATIONTYPE_FLOAT,
              Animation.ANIMATIONLOOPMODE_CYCLE
            );
            
            const rotationKeys = [];
            const rotationFrames = 360;
            for (let frame = 0; frame <= rotationFrames; frame += 10) {
              const angle = (frame / rotationFrames) * Math.PI * 2;
              rotationKeys.push({
                frame: frame,
                value: angle
              });
            }
            rotationAnim.setKeys(rotationKeys);
            
            fallbackMesh.animations = [rotationAnim];
            scene.beginAnimation(fallbackMesh, 0, rotationFrames, true, 1);
          }
          
          // Aggiorna il riferimento al pianeta
          planetsRef.current[planetId] = fallbackMesh;
          
          // Crea l'effetto di evoluzione
          createEvolutionEffect(fallbackMesh, planetId);
        });
      }
      
    } catch (error) {
      console.error(`Error in updatePlanetModel: ${error}`);
    }
  };

  const createOrbitalPaths = () => {
    if (!sceneRef.current) return;
    
    orbitMeshesRef.current.forEach(mesh => mesh.dispose());
    orbitMeshesRef.current = [];

    const numberOfOrbits = 9;
    const baseRadius = 2;
    const radiusIncrement = 1.5;
    const segmentsPerOrbit = 180;

    for (let i = 0; i < numberOfOrbits; i++) {
      const radius = baseRadius + (i * radiusIncrement);
      const points: Vector3[] = [];
      
      for (let j = 0; j <= segmentsPerOrbit; j++) {
        const angle = (j * Math.PI * 2) / segmentsPerOrbit;
        points.push(new Vector3(
          radius * Math.cos(angle),
          0,
          radius * Math.sin(angle)
        ));
      }

      const orbit = MeshBuilder.CreateLines(`orbit${i}`, {
        points,
        updatable: false
      }, sceneRef.current);

      orbit.color = new Color3(0.2, 0.4, 0.8);
      orbit.alpha = 0;

      const alphaAnimation = new Animation(
        `orbitAlpha${i}`,
        "alpha",
        30,
        Animation.ANIMATIONTYPE_FLOAT,
        Animation.ANIMATIONLOOPMODE_CONSTANT
      );

      const alphaKeys = [];
      alphaKeys.push({
        frame: 0,
        value: 0
      });
      alphaKeys.push({
        frame: 30,
        value: 0.3
      });

      alphaAnimation.setKeys(alphaKeys);

      const delay = i * 100;
      setTimeout(() => {
        orbit.animations = [alphaAnimation];
        sceneRef.current?.beginAnimation(orbit, 0, 30, false);
      }, delay);

      orbitMeshesRef.current.push(orbit);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ touchAction: 'none' }}
    />
  );
};

export default SolarSystem;
