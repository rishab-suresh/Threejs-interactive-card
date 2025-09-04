# 3D Interactive Card Carousel

A highly interactive, 3D card carousel component built with Three.js. This component is designed to showcase projects dynamically, fetching data from the GitHub API and presenting it with a fluid, engaging user interface.

## Features

- **3D Carousel**: Displays cards in a smooth, rotating 3D carousel.
- **Dynamic Data**: Fetches and displays your latest projects directly from the GitHub API.
- **Interactive Focus Mode**: Click a card to bring it into focus. Click off to return it to the carousel.
- **Draggable Rotation**: When a card is focused, click and drag to inspect it from all angles.
- **Generative Background**: Features a dynamic, "lava lamp" style animated background rendered with custom shaders.
- **Clickable Links**: Links on the cards are clickable, opening the project URL in a new tab.

## Installation

This component is not yet published to npm. To use it in your own project, you can clone this repository and copy the built files from the `dist` folder, or link the package locally.

First, ensure you have the required peer dependencies in your project:
```bash
npm install three gsap
```

## How to Use

After including the library, you can import and instantiate the carousel. It requires a canvas element and your project data.

```javascript
import CardCarousel from 'threejs-interactive-card'; // Adjust the import path
import './dist/style.css'; // Include the CSS if you build from source

// 1. Get the canvas element from your HTML
const canvas = document.querySelector('canvas#my-canvas');

// 2. Define your project data or fetch it from an API
// The component expects an array of objects with title, description, and link.
const myProjects = [
  {
    title: 'My Awesome Project',
    description: 'A description of this fantastic project.',
    link: 'https://example.com'
  },
  // ... more projects
];

// 3. Create a new instance of the carousel with custom options
new CardCarousel({
  canvas: canvas,
  projectData: myProjects,
  // --- Optional Customization ---
  particlesEnabled: true, // or false to disable
  // radius: 4,
  // rotationSpeed: 0.1,
  // lavaLampColors: [new THREE.Color('#ff0000'), new THREE.Color('#0000ff')],
  // borderGlowColor: new THREE.Color('#00ff00')
});
```

### HTML Setup

You'll need a canvas element in your HTML file for the component to render on.

```html
<canvas class="webgl" id="my-canvas"></canvas>
```

And some basic CSS to make it full-screen:
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.webgl {
  position: fixed;
  top: 0;
  left: 0;
  outline: none;
}
```

## Customization Options

You can pass the following options to the `CardCarousel` constructor:

| Prop              | Type                                      | Default                                                      | Description                               |
| ----------------- | ----------------------------------------- | ------------------------------------------------------------ | ----------------------------------------- |
| `canvas`          | `HTMLCanvasElement`                       | **Required**                                                 | The canvas element for rendering.         |
| `projectData`     | `Array<Object>`                           | **Required**                                                 | Array of project objects.                 |
| `particlesEnabled`| `Boolean`                                 | `true`                                                       | Enable or disable the click particle effect. |
| `radius`          | `Number`                                  | `3`                                                          | The radius of the card carousel.          |
| `rotationSpeed`   | `Number`                                  | `0.2`                                                        | The speed of the carousel's rotation.     |
| `lavaLampColors`  | `Array<THREE.Color>`                      | `[blue, pink]`                                               | The two main colors for the lava effect.  |
| `borderGlowColor` | `THREE.Color`                             | `light blue`                                                 | The color of the fresnel border glow.     |

## Building From Source

To build the library yourself:
1. Clone this repository.
2. Install dependencies: `npm install`
3. Run the build command: `npm run build`

The distributable files will be generated in the `dist` folder.
