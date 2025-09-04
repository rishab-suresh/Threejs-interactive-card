import * as THREE from 'three';
import Card from '../components/Card.js';

export default class CarouselManager {
    constructor(sceneManager, projectData, options = {}) {
        this.sceneManager = sceneManager;
        this.projectData = projectData;
        this.options = options;
        
        this.radius = options.radius ?? 3;
        this.rotationSpeed = options.rotationSpeed ?? 0.2;
        this.isPaused = false;

        this.group = new THREE.Group();
        this.group.rotation.y = Math.random() * Math.PI * 2;
        this.sceneManager.add(this.group);
        this.sceneManager.camera.lookAt(this.group.position);
        
        this.cards = this._createCards();
    }

    _createCards() {
        return this.projectData.map((project, i) => {
            const cardOptions = {
                lavaLampColors: this.options.lavaLampColors ?? [new THREE.Color(0.1, 0.1, 0.4), new THREE.Color(0.8, 0.2, 0.5)],
                borderGlowColor: this.options.borderGlowColor ?? new THREE.Color(0.6, 0.7, 1.0)
            };
            const card = new Card(project, cardOptions);
            
            const angle = (i / this.projectData.length) * Math.PI * 2;
            const x = Math.sin(angle) * this.radius;
            const z = Math.cos(angle) * this.radius;

            card.mesh.position.set(x, 0, z);
            card.mesh.rotation.y = -angle;
            this.group.add(card.mesh);
            return card;
        });
    }

    getCardMeshes() {
        return this.cards.map(card => card.mesh);
    }
    
    getCardByMesh(mesh) {
        return this.cards.find(card => card.mesh === mesh);
    }
    
    pause() {
        this.isPaused = true;
    }
    
    resume() {
        this.isPaused = false;
    }

    update(time) {
        if (!this.isPaused) {
            this.group.rotation.y = time * this.rotationSpeed;
        }
        this.cards.forEach(card => card.update(time));
    }
}
