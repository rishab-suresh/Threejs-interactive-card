import * as THREE from 'three';

export default class Particles {
    constructor(scene, isEnabled = true) {
        this.scene = scene;
        this.isEnabled = isEnabled;
        this._init();
    }

    _init() {
        this.count = 500;
        this.geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(this.count * 3);
        const velocities = new Float32Array(this.count * 3);
        const colors = new Float32Array(this.count * 3);
        this.lifespans = new Float32Array(this.count);

        for (let i = 0; i < this.count; i++) {
            positions.set([0, 0, 0], i * 3);
            velocities.set([0, 0, 0], i * 3);
            this.lifespans[i] = 0;
        }

        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        this.material = new THREE.PointsMaterial({
            size: 0.05,
            sizeAttenuation: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            vertexColors: true,
            opacity: 0
        });

        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);

        this.gravity = new THREE.Vector3(0, -0.002, 0);
    }

    trigger(point, color1, color2) {
        if (!this.isEnabled) return;

        this.points.position.copy(point);
        const velocityAttribute = this.geometry.attributes.velocity;
        const colorAttribute = this.geometry.attributes.color;
        
        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;
            const dir = new THREE.Vector3((Math.random() - 0.5), Math.random(), (Math.random() - 0.5)).normalize();
            const speed = Math.random() * 0.05 + 0.02;
            velocityAttribute.array[i3] = dir.x * speed;
            velocityAttribute.array[i3 + 1] = dir.y * speed;
            velocityAttribute.array[i3 + 2] = dir.z * speed;
            
            const mixedColor = new THREE.Color().copy(color1).lerp(color2, Math.random());
            colorAttribute.setXYZ(i, mixedColor.r, mixedColor.g, mixedColor.b);
            
            this.lifespans[i] = Math.random() * 2 + 1; // Lifespan of 1 to 3 seconds
        }
        
        velocityAttribute.needsUpdate = true;
        colorAttribute.needsUpdate = true;
        this.material.opacity = 1;
    }

    update() {
        if (this.material.opacity > 0) {
            const positionAttribute = this.geometry.attributes.position;
            const velocityAttribute = this.geometry.attributes.velocity;
            
            let aliveParticles = 0;
            
            for (let i = 0; i < this.count; i++) {
                if (this.lifespans[i] > 0) {
                    const i3 = i * 3;
                    
                    velocityAttribute.array[i3 + 1] += this.gravity.y; // Apply gravity

                    positionAttribute.array[i3] += velocityAttribute.array[i3];
                    positionAttribute.array[i3 + 1] += velocityAttribute.array[i3 + 1];
                    positionAttribute.array[i3 + 2] += velocityAttribute.array[i3 + 2];
                    
                    this.lifespans[i] -= 0.016; // Roughly 60fps
                    aliveParticles++;
                }
            }
            
            if (aliveParticles === 0) {
                this.material.opacity = 0;
            }
            
            positionAttribute.needsUpdate = true;
        }
    }
}
