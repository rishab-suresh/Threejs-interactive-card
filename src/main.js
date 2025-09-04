import './style.css';
import CardCarousel from './index.js';
import * as THREE from 'three';

const GITHUB_USERNAME = 'rishab-suresh';

async function main() {
    const canvas = document.querySelector('canvas.webgl');

    try {
        await document.fonts.ready;

        const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=5`);
        if (!response.ok) throw new Error(`GitHub API Error: ${response.status}`);
        const repos = await response.json();

        const projectData = repos.map(repo => ({
            title: repo.name.replaceAll('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
            description: repo.description || 'No description provided for this project.',
            link: repo.homepage || repo.html_url
        }));
        
        // --- Customization Options can be passed here ---
        const options = {
            canvas,
            projectData,
            particlesEnabled: true, // Set to false to disable particles
            // radius: 4,
            // rotationSpeed: 0.1,
            // lavaLampColors: [new THREE.Color('#ff0000'), new THREE.Color('#0000ff')],
            // borderGlowColor: new THREE.Color('#00ff00')
        };

        new CardCarousel(options);

    } catch (error) {
        console.error('Failed to fetch projects from GitHub:', error);
    }
}

main();
