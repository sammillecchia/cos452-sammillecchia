//File for handling platform objects, the blocks that make up the world
import { translation, scaling, multiply, rotationX, rotationY, normalize } from "./math.js";

// Cube
export const cubeVertices = new Float32Array([
  -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
  -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5, -0.5,
  -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5,
  -0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5, 0.5,
  0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5,
  -0.5, -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5
]);

export const cubeIndices = new Uint16Array([
  0, 1, 2, 0, 2, 3,         // front
  4, 5, 6, 4, 6, 7,         // back
  8, 9, 10, 8, 10, 11,      // top
  12, 13, 14, 12, 14, 15,   // bottom
  16, 17, 18, 16, 18, 19,   // right
  20, 21, 22, 20, 22, 23    // left
]);

export const cubeNormals = new Float32Array([
   0,  0,  1,   0,  0,  1,   0,  0,  1,   0,  0,  1, // front 
   0,  0, -1,   0,  0, -1,   0,  0, -1,   0,  0, -1, // back 
   0,  1,  0,   0,  1,  0,   0,  1,  0,   0,  1,  0, // top
   0, -1,  0,   0, -1,  0,   0, -1,  0,   0, -1,  0, // bottom 
   1,  0,  0,   1,  0,  0,   1,  0,  0,   1,  0,  0, // right 
  -1,  0,  0,  -1,  0,  0,  -1,  0,  0,  -1,  0,  0  // left 
]);

//Wedge
export const wedgeVertices = new Float32Array([
  -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, -0.5, -0.5, 0.5, -0.5,
  -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5, -0.5,
  -0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5, 0.5,
  -0.5, -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, -0.5,
  0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5, 0.5
]);

export const wedgeIndices = new Uint16Array([
  0, 1, 2, 0, 2, 3,    // top
  4, 6, 7, 4, 5, 6,    // back 
  8, 9, 10, 8, 10, 11, // bottom 
  12, 13, 14,          // left 
  15, 16, 17           // right 
]);

const s = Math.SQRT1_2; 
export const wedgeNormals = new Float32Array([
   0,  s,  s,   0,  s,  s,   0,  s,  s,   0,  s,  s, // top 
   0,  0, -1,   0,  0, -1,   0,  0, -1,   0,  0, -1, // back 
   0, -1,  0,   0, -1,  0,   0, -1,  0,   0, -1,  0, // bottom 
  -1,  0,  0,  -1,  0,  0,  -1,  0,  0,              // left 
   1,  0,  0,   1,  0,  0,   1,  0,  0               // right
]);

// Class for creating platform objects that are placed in the world
export class Platform {
  constructor(
    x, y, z,
    width, height, depth,
    {
      shape = "cube",
      visible = true,
      rotX = 0,
      rotY = 0,
      speed = 0,
      range = 0,
      direction = [1, 0, 0],
      shininess = 16.0,
      specStrength = 0.2,
      topColor = [0.70, 0.78, 0.85], 
      sideColor = [0.45, 0.52, 0.60]
    } = {}
  ) {
    this.position = [x, y, z];
    this.scale = [width, height, depth];
    this.cullRange = Math.hypot(width/2, height/2, depth/2) + 2.0; // Used to not calculate collisions for far away platforms
    this.shape = shape;

    this.rotation = [rotX, rotY]; 
    this.cosX = rotX !== 0 ? Math.cos(rotX) : 1;
    this.sinX = rotX !== 0 ? Math.sin(rotX) : 0;
    this.cosY = rotY !== 0 ? Math.cos(rotY) : 1;
    this.sinY = rotY !== 0 ? Math.sin(rotY) : 0;

    this.startPos = [x, y, z];
    this.speed = speed;
    this.range = range;
    this.deltaPosition = [0, 0, 0];
    this.direction = normalize(direction); 

    this.visible = visible; 

    const tileSize = 2.0;
    const uW = width / tileSize;
    const uD = depth / tileSize;

    if (shape === "cube") {
      this.uvs = new Float32Array([
        0,  0.5, uW, 0.5, uW, 0.5, 0,  0.5, // front  
        uW, 0.5, uW, 0.5, 0,  0.5, 0,  0.5, // back   
        0,  uD,  0,  0,   uW, 0,   uW, uD,  // top    
        0,  uD,  uW, uD,  uW, 0,   0,  0,   // bottom
        uD, 0.5, uD, 0.5, 0,  0.5, 0,  0.5, // right  
        0,  0.5, uD, 0.5, uD, 0.5, 0,  0.5  // left   
      ]);
    }
    else if (shape === "wedge") {
      this.uvs = new Float32Array([
        0,  0,   uW, 0,   uW, uD,  0,  uD,  // top 
        0,  0.5, 0,  0.5, uW, 0.5, uW, 0.5, // back  
        0,  0,   uW, 0,   uW, uD,  0,  uD,  // bottom 
        0,  0.5, uD, 0.5, 0,  0.5,          // left  
        uD, 0.5, uD, 0.5, 0,  0.5           // right 
      ]);
    }

    // Rendering fields
    this.shininess = shininess;
    this.specStrength = specStrength;
    this.topColor = topColor; // RGB Vec3s
    this.sideColor = sideColor;
  }

  update(timeElapsed) {
    if (this.speed === 0) return;

    const lastX = this.position[0];
    const lastY = this.position[1];
    const lastZ = this.position[2];

    const offset = Math.sin(timeElapsed * this.speed) * this.range;
    this.position[0] = this.startPos[0] + this.direction[0] * offset;
    this.position[1] = this.startPos[1] + this.direction[1] * offset;
    this.position[2] = this.startPos[2] + this.direction[2] * offset;

    this.deltaPosition[0] = this.position[0] - lastX;
    this.deltaPosition[1] = this.position[1] - lastY;
    this.deltaPosition[2] = this.position[2] - lastZ;
  }

  getMatrix() {
    const T = translation(this.position[0], this.position[1], this.position[2]);
    const S = scaling(this.scale[0], this.scale[1], this.scale[2]);
    let M = S;
    
    if (this.rotation[0] !== 0) M = multiply(rotationX(this.rotation[0]), M);
    if (this.rotation[1] !== 0) M = multiply(rotationY(this.rotation[1]), M);
    
    return multiply(T, M);
  }
}

// Array of platform objects in the world
// NORMAL PLATFORM (x, y, z, width, height, depth)
// COLORED PLATFORM (x, y, z, width, height, depth, { topColor: [r, g, b], sideColor: [r, g, b] })
// ROTATED PLATFORM (x, y, z, width, height, depth, { rotX, rotY })
// MOVING PLATFORM (x, y, z, width, height, depth, { speed, range, direction: [dx, dy, dz] })
export const levelPlatforms = [
  new Platform(0, 0, 0, 10, 1, 10), // Floor
];

function generatePlatforms(mode = 0) {
  switch (mode) {
    case 0: {
      // Inverted Pyramid Thing
      for (let i = 20; i > 0; i--) {
        const platformHeight = i * 5;
        const platformYOffset = platformHeight / 2 + 0.5;

        levelPlatforms.push(new Platform(0, platformYOffset, i * -10, i * 20 + 10, platformHeight, 10));
        levelPlatforms.push(new Platform(0, platformYOffset, i * 10, i * 20 + 10, platformHeight, 10));
        levelPlatforms.push(new Platform(i * 10, platformYOffset, 0, 10, platformHeight, i * 20 - 10));
        levelPlatforms.push(new Platform(i * -10, platformYOffset, 0, 10, platformHeight, i * 20 - 10));
      }
      break;
    }

    case 1: {
      // Random Platformer
      for (let i = 20; i > 0; i--) {
        const platformHeight = 1;
        const platformYOffset = platformHeight / 2 - 0.5;

        let rand = Math.floor(Math.random() * 40);
        let rand2 = Math.floor(Math.random() * 20);
        let rand3 = Math.floor(Math.random() * 3) + 1;

        levelPlatforms.push(new Platform(rand - 20, platformYOffset + i * 5, i * -20, 10, platformHeight, 10, {
          speed: rand3,
          range: rand2,
          direction: [1, 0, 0],
        }));
      }
      break;
    }

    case 2: {
      // Stress test
      let bounds = 15;
      for (let i = -bounds; i < bounds; i++) {
        for (let j = -bounds; j < bounds; j++) {
          for (let k = -bounds; k < bounds; k++) {
            levelPlatforms.push(new Platform(i * 15, j * 15, k * 15, 10, 1, 10));
          }
        }
      }
      break;
    }

    case 3: {
      levelPlatforms.push(new Platform(0, 1, -15, 10, 2, 10, { topColor: [1.0, 0.0, 0.0], sideColor: [0.6, 0.0, 0.0], shininess: 16, specStrength: 0.2 }));
      levelPlatforms.push(new Platform(-14, 4, -15, 4, 8, 4, { topColor: [0.0, 1.0, 0.0], sideColor: [0.0, 0.6, 0.0], shininess: 32, specStrength: 0.4 }));
      levelPlatforms.push(new Platform(14, 1, -15, 8, 2, 6, { shape: "wedge", topColor: [0.0, 0.0, 1.0], sideColor: [0.0, 0.0, 0.6], shininess: 24, specStrength: 0.3 }));
      levelPlatforms.push(new Platform(26, 1, -15, 6, 2, 12, { shape: "wedge", topColor: [0.0, 1.0, 1.0], sideColor: [0.0, 0.6, 0.6], shininess: 48, specStrength: 0.5 }));
      levelPlatforms.push(new Platform(-26, 2, -15, 6, 5, 4, { shape: "wedge", topColor: [1.0, 1.0, 0.0], sideColor: [0.6, 0.6, 0.0], shininess: 12, specStrength: 0.2 }));
      levelPlatforms.push(new Platform(-16, 1, -32, 10, 2, 10, { rotY: Math.PI / 4, topColor: [1.0, 0.0, 1.0], sideColor: [0.6, 0.0, 0.6], shininess: 64, specStrength: 0.6 }));
      levelPlatforms.push(new Platform(0, 2, -32, 10, 1, 10, { rotX: Math.PI / 9, topColor: [1.0, 0.3, 0.3], sideColor: [0.6, 0.15, 0.15], shininess: 20, specStrength: 0.3 }));
      levelPlatforms.push(new Platform(16, 2, -32, 10, 1, 10, { rotX: Math.PI / 10, rotY: Math.PI / 4, topColor: [0.3, 1.0, 0.3], sideColor: [0.15, 0.6, 0.15], shininess: 40, specStrength: 0.4 }));
      levelPlatforms.push(new Platform(-30, 1.5, -32, 8, 3, 8, { shape: "wedge", rotY: Math.PI / 2, topColor: [0.3, 0.3, 1.0], sideColor: [0.15, 0.15, 0.6], shininess: 16, specStrength: 0.2 }));
      levelPlatforms.push(new Platform(30, 1.5, -32, 8, 3, 8, { shape: "wedge", rotY: Math.PI, topColor: [0.3, 1.0, 1.0], sideColor: [0.15, 0.6, 0.6], shininess: 56, specStrength: 0.5 }));
      levelPlatforms.push(new Platform(-20, 4, -50, 10, 2, 10, { speed: 1.5, range: 6, direction: [0, 1, 0], topColor: [1.0, 1.0, 0.3], sideColor: [0.6, 0.6, 0.15], shininess: 24, specStrength: 0.3 }));
      levelPlatforms.push(new Platform(0, 2, -50, 10, 2, 10, { speed: 1.2, range: 8, direction: [1, 0, 0], topColor: [1.0, 0.3, 1.0], sideColor: [0.6, 0.15, 0.6], shininess: 32, specStrength: 0.4 }));
      levelPlatforms.push(new Platform(20, 2, -50, 10, 2, 10, { speed: 1.5, range: 8, direction: [0, 0, 1], topColor: [1.0, 0.0, 0.0], sideColor: [0.6, 0.0, 0.0], shininess: 48, specStrength: 0.5 }));
      levelPlatforms.push(new Platform(36, 4, -50, 8, 2, 8, { speed: 1.0, range: 6, direction: [1, 1, 1], topColor: [0.0, 1.0, 0.0], sideColor: [0.0, 0.6, 0.0], shininess: 12, specStrength: 0.2 }));
      levelPlatforms.push(new Platform(-16, 5, -70, 10, 2, 10, { rotY: Math.PI / 4, speed: 1.5, range: 6, direction: [0, 1, 0], topColor: [0.0, 0.0, 1.0], sideColor: [0.0, 0.0, 0.6], shininess: 64, specStrength: 0.6 }));
      levelPlatforms.push(new Platform(0, 3, -70, 10, 1, 10, { rotX: Math.PI / 10, speed: 1.2, range: 8, direction: [1, 0, 0], topColor: [0.0, 1.0, 1.0], sideColor: [0.0, 0.6, 0.6], shininess: 20, specStrength: 0.3 }));
      levelPlatforms.push(new Platform(18, 2, -70, 8, 3, 8, { shape: "wedge", rotY: Math.PI / 2, speed: 1.0, range: 8, direction: [1, 0, 1], topColor: [1.0, 1.0, 0.0], sideColor: [0.6, 0.6, 0.0], shininess: 36, specStrength: 0.4 }));
      break;
    }

    case 4: {
      // Slopes
      levelPlatforms.push(new Platform(0, -19.5, -10, 40, 40, 40)); 

      const heights = [2, 4, 6, 8, 12]; 
      const rampWidth = 4;
      const rampDepth = 8;
      const spacing = 6;
      const startX = -((heights.length - 1) * spacing) / 2;

      heights.forEach((h, i) => {
        const x = startX + i * spacing;
        levelPlatforms.push(new Platform(x, 0.5 + h / 2, -12, rampWidth, h, rampDepth, { shape: "wedge" }));
      });
      break;
    }
  }
}

generatePlatforms(3);

//TODO: Implement adding new platforms in real-time
// setTimeout(() => {
//   generatePlatforms();
// }, 2000);



  


