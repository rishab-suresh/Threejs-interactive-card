import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import vertexShader from '../shaders/card/vertex.glsl?raw';
import fragmentShader from '../shaders/card/fragment.glsl?raw';

export default class Card {
    constructor(project, options = {}) {
        this.project = project;
        this.options = options;
        this.mesh = this._createMesh();
    }

    _createMesh() {
        const { texture, linkBounds } = this._createCardTexture(this.project);
        const cardGeometry = new RoundedBoxGeometry(1.5, 2, 0.05, 10, 0.05);

        const cardMaterial = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uTexture: { value: texture },
                uLavaColor1: { value: this.options.lavaLampColors[0] },
                uLavaColor2: { value: this.options.lavaLampColors[1] },
                uGlowColor: { value: this.options.borderGlowColor }
            },
            transparent: true
        });

        const card = new THREE.Mesh(cardGeometry, cardMaterial);
        card.userData.project = this.project;
        card.userData.linkBounds = linkBounds;
        return card;
    }

    _createCardTexture(project) {
        const canvas = document.createElement('canvas');
        canvas.width = 750;
        canvas.height = 1000;
        const context = canvas.getContext('2d');
        const colors = { text: '#FFFFFF', link: '#60A5FA', divider: '#4B5563' };
        const padding = 80;

        context.fillStyle = colors.text;
        context.font = 'bold 70px Poppins, sans-serif';
        context.textAlign = 'left';
        let title = project.title;
        const titleMaxWidth = canvas.width - padding * 2;
        if (context.measureText(title).width > titleMaxWidth) {
            while (context.measureText(title + '...').width > titleMaxWidth) {
                title = title.slice(0, -1);
            }
            title += '...';
        }
        context.fillText(title, padding, 150);

        context.font = '45px Poppins, sans-serif';
        this._wrapText(context, project.description, padding, 300, canvas.width - padding * 2, 60, 4);
        
        context.beginPath();
        context.moveTo(padding, canvas.height - 250);
        context.lineTo(canvas.width - padding, canvas.height - 250);
        context.strokeStyle = colors.divider;
        context.lineWidth = 2;
        context.stroke();
        
        context.fillStyle = colors.link;
        context.font = 'italic 45px Poppins, sans-serif';
        const linkText = project.link.includes('github.com') ? 'View on GitHub' : 'View Live Demo';
        const textMetrics = context.measureText(linkText);
        context.fillText(linkText, padding, canvas.height - 150);

        const linkBounds = {
            xMin: padding,
            xMax: padding + textMetrics.width,
            yMin: canvas.height - 150 - 45,
            yMax: canvas.height - 150 + 15
        };

        return { 
            texture: new THREE.CanvasTexture(canvas),
            linkBounds
        };
    }

    _wrapText(context, text, x, y, maxWidth, lineHeight, maxLines) {
        const words = text.split(' ');
        let line = '';
        let currentLine = 1;

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = context.measureText(testLine);
            const testWidth = metrics.width;

            if (testWidth > maxWidth && n > 0) {
                if (currentLine >= maxLines) {
                    let truncatedLine = line.slice(0, -1);
                    while (context.measureText(truncatedLine + '...').width > maxWidth) {
                        truncatedLine = truncatedLine.slice(0, -1);
                    }
                    context.fillText(truncatedLine + '...', x, y);
                    return;
                }
                context.fillText(line, x, y);
                line = words[n] + ' ';
                y += lineHeight;
                currentLine++;
            } else {
                line = testLine;
            }
        }
        if (currentLine <= maxLines) {
            context.fillText(line, x, y);
        }
    }

    update(time) {
        if (this.mesh.material.uniforms.uTime) {
            this.mesh.material.uniforms.uTime.value = time;
        }
    }
}
