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
  0, 1, 2, 0, 2, 3,    // front
  4, 5, 6, 4, 6, 7,    // back
  8, 9, 10, 8, 10, 11,   // top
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
  8, 11, 10, 8, 10, 9, // bottom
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
  constructor(visibility = true, x, y, z, width, height, depth, shape = "cube", rotX = 0, rotY = 0, speed = 0, range = 0, direction = [1, 0, 0]) {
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

    this.visible = visibility; 

    if (shape === "cube") {
      this.uvs = new Float32Array([
        0, 0, width, 0, width, height, 0, height, // front
        width, 0, width, height, 0, height, 0, 0, // back
        0, depth, 0, 0, width, 0, width, depth, // top
        0, depth, width, depth, width, 0, 0, 0, // bottom
        depth, 0, depth, height, 0, height, 0, 0, // right
        0, 0, depth, 0, depth, height, 0, height // left
      ]);
    }
    else if (shape === "wedge") {
      const slantLength = Math.hypot(height, depth);
      
      this.uvs = new Float32Array([
        0, 0, width, 0, width, slantLength, 0, slantLength, // top (slanted)
        0, 0, 0, height, width, height, width, 0,     // back 
        0, 0, width, 0, width, depth, 0, depth,       // bottom 
        0, 0, depth, 0, 0, height,                    // left 
        depth, 0, depth, height, 0, 0                 // right 
      ]);
    }

    // Rendering fields
    this.shininess = 16.0;
    this.specStrength = 0.2;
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
// NORMAL PLATFORM (visibility, xPos, yPos, zPos, width, height, depth, shape)
// ROTATED PLATFORM (visibility, xPos, yPos, zPos, width, height, depth, shape, rotX, rotY)
// MOVING PLATFORM (visibility, xPos, yPos, zPos, width, height, depth, shape, rotX, rotY, speed, range, direction[directionX, directionY, directionZ])
export const levelPlatforms = [
  new Platform(true, 0, 0, 0, 10, 1, 10, "cube"), // Floor

] 

function generatePlatforms(mode = 0) {
  switch (mode) {
    case 0: {
      // Inverted Pyramid Thing
      for (let i = 20; i > 0; i--) {
        const platformHeight = i * 5;
        const platformYOffset = platformHeight / 2 + 0.5; 
  
        levelPlatforms.push(new Platform(true, 0, platformYOffset, i * -10, i * 20 + 10, platformHeight, 10, "cube"));
        levelPlatforms.push(new Platform(true, 0, platformYOffset, i * 10, i * 20 + 10, platformHeight, 10, "cube"));
        levelPlatforms.push(new Platform(true, i * 10, platformYOffset, 0, 10, platformHeight, i * 20 - 10, "cube"));
        levelPlatforms.push(new Platform(true, i * -10, platformYOffset, 0, 10, platformHeight, i * 20 - 10, "cube"));
      }
      break;
    }

    case 1: {
      // Random Platformer
      for (let i = 20; i > 0; i--) {
        const platformHeight = 1;
        const platformYOffset = platformHeight / 2 - 0.5; 
        
        let rand = Math.floor(Math.random() * 40);
        let rand2 =  Math.floor(Math.random() * 20)
        let rand3 = Math.floor(Math.random() * 3) + 1;

        levelPlatforms.push(new Platform(true, rand - 20, platformYOffset + i * 5, i * -20, 10, platformHeight, 10, "cube", 0, 0, rand3, rand2, [1, 0, 0]));
      }
      break;
    }

    case 2: {
      // Stress test
      let bounds = 15;
      for (let i = -bounds; i < bounds; i++) {
        for (let j = -bounds; j < bounds; j++) {
          for (let k = -bounds; k < bounds; k++) {
            levelPlatforms.push(new Platform(true, i * 15, j * 15, k * 15, 10, 1, 10, "cube"));
          }
        }
      }
      break;
    } 

    case 3: {
      // Many objects
      levelPlatforms.push(new Platform(true, 0, 1, -15, 10, 2, 10, "cube"));
      levelPlatforms.push(new Platform(true, -14, 4, -15, 4, 8, 4, "cube"));
      levelPlatforms.push(new Platform(true, 14, 1, -15, 8, 2, 6, "wedge"));
      levelPlatforms.push(new Platform(true, 26, 1, -15, 6, 2, 12, "wedge"));
      levelPlatforms.push(new Platform(true, -26, 2, -15, 6, 5, 4, "wedge"));
      levelPlatforms.push(new Platform(true, -16, 1, -32, 10, 2, 10, "cube", 0, Math.PI / 4));
      levelPlatforms.push(new Platform(true, 0, 2, -32, 10, 1, 10, "cube", Math.PI / 9, 0));
      levelPlatforms.push(new Platform(true, 16, 2, -32, 10, 1, 10, "cube", Math.PI / 10, Math.PI / 4));
      levelPlatforms.push(new Platform(true, -30, 1.5, -32, 8, 3, 8, "wedge", 0, Math.PI / 2));
      levelPlatforms.push(new Platform(true, 30, 1.5, -32, 8, 3, 8, "wedge", 0, Math.PI));
      levelPlatforms.push(new Platform(true, -20, 4, -50, 10, 2, 10, "cube", 0, 0, 1.5, 6, [0, 1, 0]));
      levelPlatforms.push(new Platform(true, 0, 2, -50, 10, 2, 10, "cube", 0, 0, 1.2, 8, [1, 0, 0]));
      levelPlatforms.push(new Platform(true, 20, 2, -50, 10, 2, 10, "cube", 0, 0, 1.5, 8, [0, 0, 1]));
      levelPlatforms.push(new Platform(true, 36, 4, -50, 8, 2, 8, "cube", 0, 0, 1.0, 6, [1, 1, 1]));
      levelPlatforms.push(new Platform(true, -16, 5, -70, 10, 2, 10, "cube", 0, Math.PI / 4, 1.5, 6, [0, 1, 0]));
      levelPlatforms.push(new Platform(true, 0, 3, -70, 10, 1, 10, "cube", Math.PI / 10, 0, 1.2, 8, [1, 0, 0]));
      levelPlatforms.push(new Platform(true, 18, 2, -70, 8, 3, 8, "wedge", 0, Math.PI / 2, 1.0, 8, [1, 0, 1]));
      break;
    }
  }
}

generatePlatforms(3);

//TODO: Implement adding new platforms in real-time
// setTimeout(() => {
//   generatePlatforms();
// }, 2000);



  


