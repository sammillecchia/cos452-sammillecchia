export let marbleTextures = {};
export let platformTexture;

// Helper for loading textures (taken from my week 5 experiment with textures)
function loadTexture(gl, url) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);

  const pixel = new Uint8Array([0, 0, 255, 255]);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixel);

  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = url;
  image.addEventListener("load", () => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  });

  return texture;
}

// Helper for uploading the generated textures
function createTexture(gl, width, height, data) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return texture;
}

// Referred to these articles on creating (procedural) textures
// https://webgl2fundamentals.org/webgl/lessons/webgl-3d-textures.html 
// https://webgl2fundamentals.org/webgl/lessons/webgl-data-textures.html
export function generateTextures(gl) {
  // Marble textures
  marbleTextures[0] = loadTexture(gl, "./Brick.jpg");

  const colorA = [10, 10, 200];
  const colorB = [20, 20, 100];

  const cols = 20;      // Number of squares around
  const rows = 10;      // Number of squares top to bottom
  const tileSize = 32;  // Number of pixels per tile/square

  const width = cols * tileSize;   
  const height = rows * tileSize; 
  const checkerboardArray = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const tileX = Math.floor(x / tileSize);
      const tileY = Math.floor(y / tileSize);
      const color = (tileX + tileY) % 2 === 1 ? colorB : colorA;

      const offset = (y * width + x) * 4;
      checkerboardArray[offset]     = color[0];
      checkerboardArray[offset + 1] = color[1];
      checkerboardArray[offset + 2] = color[2];
      checkerboardArray[offset + 3] = 255;
    }
  }

  marbleTextures[1] = createTexture(gl, width, height, checkerboardArray);

  marbleTextures[2] = loadTexture(gl, "./Sky.jpg");

  const color = new Uint8Array([40, 100, 255, 255]);
  marbleTextures[3] = createTexture(gl, 1, 1, color);

  // Platform texture (Black and white so I can tint them in the shader)
  const TILE_SIZE = 32;
  const tileArray = new Uint8Array(TILE_SIZE * TILE_SIZE * 4).fill(255);

  for (let i = 0; i < TILE_SIZE; i++) {
    for (const [x, y] of [[i, 0], [i, TILE_SIZE - 1], [0, i], [TILE_SIZE - 1, i]]) {
      const idx = (y * TILE_SIZE + x) * 4;
      tileArray[idx] = tileArray[idx + 1] = tileArray[idx + 2] = 0;
    }
  }

  platformTexture = createTexture(gl, TILE_SIZE, TILE_SIZE, tileArray);
}