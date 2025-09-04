import * as THREE from 'three';
import gsap from 'gsap';

export default class InteractionManager {
    constructor(camera, carousel, particles) {
        this.camera = camera;
        this.carousel = carousel;
        this.particles = particles;

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        this.focusedCard = null;
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.originalCardTransforms = {};
        
        this._setupEventListeners();
    }

    _setupEventListeners() {
        window.addEventListener('click', this._onClick.bind(this));
        window.addEventListener('mousedown', this._onMouseDown.bind(this));
        window.addEventListener('mousemove', this._onMouseMove.bind(this));
        window.addEventListener('mouseup', this._onMouseUp.bind(this));
    }

    _onClick(event) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        if (this.focusedCard && !this.isDragging) {
            const intersects = this.raycaster.intersectObject(this.focusedCard.mesh);
            if (intersects.length > 0) {
                const intersect = intersects[0];
                const uv = intersect.uv;
                const card = intersect.object;
                const { linkBounds } = card.userData;
                const xPx = uv.x * 750;
                const yPx = (1 - uv.y) * 1000;

                if (xPx > linkBounds.xMin && xPx < linkBounds.xMax && yPx > linkBounds.yMin && yPx < linkBounds.yMax) {
                    window.open(card.userData.project.link, '_blank');
                    return;
                }
            }
            if (intersects.length === 0) this._unfocusCard();
        } else if (!this.focusedCard) {
            const intersects = this.raycaster.intersectObjects(this.carousel.getCardMeshes());
            if (intersects.length > 0) {
                const card = this.carousel.getCardByMesh(intersects[0].object);
                const colors = card.mesh.material.uniforms;
                this.particles.trigger(intersects[0].point, colors.uLavaColor1.value, colors.uLavaColor2.value);
                this._focusOnCard(card);
            }
        }
    }

    _onMouseDown(event) {
        if (this.focusedCard) {
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObject(this.focusedCard.mesh);
            if (intersects.length > 0) {
                this.isDragging = true;
                this.previousMousePosition.x = event.clientX;
                this.previousMousePosition.y = event.clientY;
            }
        }
    }

    _onMouseMove(event) {
        if (this.isDragging && this.focusedCard) {
            const deltaX = event.clientX - this.previousMousePosition.x;
            const deltaY = event.clientY - this.previousMousePosition.y;
            this.focusedCard.mesh.rotation.y += deltaX * 0.01;
            this.focusedCard.mesh.rotation.x += deltaY * 0.01;
            this.previousMousePosition.x = event.clientX;
            this.previousMousePosition.y = event.clientY;
        }
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;
    }

    _onMouseUp() {
        this.isDragging = false;
    }

    _focusOnCard(cardToFocus) {
        if (this.focusedCard) return;
        this.focusedCard = cardToFocus;
        this.carousel.pause();

        this.originalCardTransforms[cardToFocus.mesh.uuid] = {
            position: cardToFocus.mesh.position.clone(),
            rotation: cardToFocus.mesh.rotation.clone(),
        };

        const startPosition = cardToFocus.mesh.getWorldPosition(new THREE.Vector3());
        this.carousel.group.remove(cardToFocus.mesh);
        this.carousel.sceneManager.add(cardToFocus.mesh);
        cardToFocus.mesh.position.copy(startPosition);

        gsap.to(cardToFocus.mesh.position, { x: 0, y: 1.5, z: 4.5, duration: 1, ease: 'power3.inOut' });
        gsap.to(cardToFocus.mesh.rotation, { x: 0, y: 0, z: 0, duration: 1, ease: 'power3.inOut' });
        
        this.carousel.cards.forEach(card => {
            if (card !== cardToFocus) {
                gsap.to(card.mesh.material, { opacity: 0.2, duration: 1 });
            }
        });
    }

    _unfocusCard() {
        if (!this.focusedCard) return;
        const cardToUnfocus = this.focusedCard;
        const originalTransforms = this.originalCardTransforms[cardToUnfocus.mesh.uuid];
        const targetPosition = originalTransforms.position.clone().applyMatrix4(this.carousel.group.matrixWorld);

        gsap.to(cardToUnfocus.mesh.position, {
            x: targetPosition.x,
            y: targetPosition.y,
            z: targetPosition.z,
            duration: 1,
            ease: 'power3.inOut',
            onComplete: () => {
                this.carousel.sceneManager.remove(cardToUnfocus.mesh);
                this.carousel.group.add(cardToUnfocus.mesh);
                cardToUnfocus.mesh.position.copy(originalTransforms.position);
                cardToUnfocus.mesh.rotation.copy(originalTransforms.rotation);
                delete this.originalCardTransforms[cardToUnfocus.mesh.uuid];
                this.focusedCard = null;
                this.carousel.resume();
            }
        });
        
        const targetRotation = new THREE.Euler().copy(originalTransforms.rotation);
        targetRotation.y += this.carousel.group.rotation.y;
        
        gsap.to(cardToUnfocus.mesh.rotation, {
            x: targetRotation.x,
            y: targetRotation.y,
            z: targetRotation.z,
            duration: 1,
            ease: 'power3.inOut',
        });
        
        this.carousel.cards.forEach(card => {
            if (card !== cardToUnfocus) {
                gsap.to(card.mesh.material, { opacity: 1, duration: 1 });
            }
        });
    }
}
