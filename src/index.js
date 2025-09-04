import * as THREE from 'three';
import SceneManager from './core/SceneManager.js';
import CarouselManager from './managers/CarouselManager.js';
import InteractionManager from './managers/InteractionManager.js';
import Particles from './components/Particles.js';

export default class CardCarousel {
    constructor(options) {
        this.canvas = options.canvas;
        this.projectData = options.projectData;
        this.options = options;
        this.particlesEnabled = options.particlesEnabled ?? true;

        this.sceneManager = new SceneManager(this.canvas);
        
        this.carousel = new CarouselManager(this.sceneManager, this.projectData, this.options);
        this.particles = new Particles(this.sceneManager.scene, this.particlesEnabled);
        this.interactionManager = new InteractionManager(this.sceneManager.camera, this.carousel, this.particles);
        
        this._animate();
    }
    
    _animate() {
        const clock = new THREE.Clock();
        const tick = () => {
            const elapsedTime = clock.getElapsedTime();
            
            this.carousel.update(elapsedTime);
            this.particles.update();
            this.sceneManager.render();
            
            window.requestAnimationFrame(tick);
        };
        tick();
    }
}
