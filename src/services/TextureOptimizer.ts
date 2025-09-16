import { Scene, BaseTexture, Texture } from '@babylonjs/core';

export class TextureOptimizer {
  private static instance: TextureOptimizer;
  private textureCache: Map<string, BaseTexture>;
  private loadingTextures: Map<string, Promise<BaseTexture>>;

  private constructor() {
    this.textureCache = new Map();
    this.loadingTextures = new Map();
  }

  static getInstance(): TextureOptimizer {
    if (!TextureOptimizer.instance) {
      TextureOptimizer.instance = new TextureOptimizer();
    }
    return TextureOptimizer.instance;
  }

  async loadTexture(
    scene: Scene,
    url: string,
    options: {
      size?: number;
      format?: number;
      mipmap?: boolean;
      compress?: boolean;
    } = {}
  ): Promise<BaseTexture> {
    const cacheKey = `${url}_${JSON.stringify(options)}`;

    // Return cached texture if available
    if (this.textureCache.has(cacheKey)) {
      return this.textureCache.get(cacheKey)!;
    }

    // Return existing loading promise if texture is being loaded
    if (this.loadingTextures.has(cacheKey)) {
      return this.loadingTextures.get(cacheKey)!;
    }

    // Create new loading promise
    const loadingPromise = new Promise<BaseTexture>((resolve) => {
      const texture = new Texture(url, scene, {
        noMipmap: !options.mipmap,
        samplingMode: options.format || Texture.BILINEAR_SAMPLINGMODE,
      });

      texture.onLoadObservable.add(() => {
        if (options.size && texture.getSize().width > options.size) {
          texture.scale(texture.getSize().width / options.size);
        }

        this.textureCache.set(cacheKey, texture);
        this.loadingTextures.delete(cacheKey);
        resolve(texture);
      });
    });

    this.loadingTextures.set(cacheKey, loadingPromise);
    return loadingPromise;
  }

  clearCache() {
    this.textureCache.forEach(texture => texture.dispose());
    this.textureCache.clear();
    this.loadingTextures.clear();
  }
}