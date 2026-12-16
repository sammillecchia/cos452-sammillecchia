// JS port from a program by Andreas Kahler
// http://blog.andreaskahler.com/2009/06/creating-icosphere-mesh-in-code.html#:~:text=Icospheres%20are%20a%20type%20of%20geodesic%20dome.,parameter%20to%20the%20icosphere.%20Creating%20an%20Icosahedron.
// Creates an icosphere by starting with an icosahedron and iterating 
// subdivisions on each tri to get a better sphere approximation.

let geometry = [];
let middlePointIndexCache = new Map();
let index = 0;

export let calculatedFaces;
export let calculatedIndices;
export let calculatedUVs;


// Calculated from create(0)
export const icosahedronVertices = [
    [-0.5257311121191336, 0.85065080835204, 0],
    [0.5257311121191336, 0.85065080835204, 0],
    [-0.5257311121191336, -0.85065080835204, 0],
    [0.5257311121191336, -0.85065080835204, 0],
    [0, -0.5257311121191336, 0.85065080835204],
    [0,  0.5257311121191336, 0.85065080835204],
    [0, -0.5257311121191336, -0.85065080835204],
    [0,  0.5257311121191336, -0.85065080835204],
    [0.85065080835204, 0, -0.5257311121191336],
    [0.85065080835204, 0, 0.5257311121191336],
    [-0.85065080835204, 0, -0.5257311121191336],
    [-0.85065080835204, 0, 0.5257311121191336],
];

export const icosahedronFaces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
];

function addVertex(x, y, z) {
    const length = Math.sqrt(x * x + y * y + z * z);
    geometry.push([x / length, y / length, z / length]);
    return index++;
}

function getMiddlePoint(p1, p2) {
    const firstIsSmaller = p1 < p2;
    const smallerIndex = firstIsSmaller ? p1 : p2;
    const greaterIndex = firstIsSmaller ? p2 : p1;
    const key = `${greaterIndex}_${smallerIndex}`;

    if (middlePointIndexCache.has(key)) {
        return middlePointIndexCache.get(key);
    }

    const point1 = geometry[p1];
    const point2 = geometry[p2];
    const middle = [
        (point1[0] + point2[0]) / 2.0,
        (point1[1] + point2[1]) / 2.0,
        (point1[2] + point2[2]) / 2.0
    ];
    let i = addVertex(middle[0], middle[1], middle[2]);
    middlePointIndexCache.set(key, i);
    return middlePointIndexCache.get(key);
}


function create(recursionLevel) {
    let t = (1.0 + Math.sqrt(5.0)) / 2.0;

    //VERTICES
    addVertex(-1, t, 0);
    addVertex(1, t, 0);
    addVertex(-1, -t, 0);
    addVertex(1, -t, 0);

    addVertex(0, -1, t);
    addVertex(0, 1, t);
    addVertex(0, -1, -t);
    addVertex(0, 1, -t);

    addVertex(t, 0, -1);
    addVertex(t, 0, 1);
    addVertex(-t, 0, -1);
    addVertex(-t, 0, 1);

    //TRIANGLES
    let faces = icosahedronFaces;

    for (let i = 0; i < recursionLevel; i++) {
        const faces2 = [];
        faces.forEach(tri => {
            const a = getMiddlePoint(tri[0], tri[1]);
            const b = getMiddlePoint(tri[1], tri[2]);
            const c = getMiddlePoint(tri[2], tri[0]);

            faces2.push([tri[0], a, c]);
            faces2.push([tri[1], b, a]);
            faces2.push([tri[2], c, b]);
            faces2.push([a, b, c]);
        });
        faces = faces2;
    }

    flattenGeometryArray(geometry); 
    flattenFacesArray(faces);
    calculateUVs();
    fixUVSeam();
}

// Calculates an icospheres UVs 
// referenced from this article by Volodymyr Agafonkin (mourner) 
// https://observablehq.com/@mourner/uv-mapping-an-icosphere
function calculateUVs(indices) {
    const vertexCount = calculatedIndices.length / 3;
    const uvs = new Float32Array(vertexCount * 2);

    for (let i = 0; i < vertexCount; i++) {
        const x = calculatedIndices[i * 3];
        const y = calculatedIndices[i * 3 + 1];
        const z = calculatedIndices[i * 3 + 2];

        uvs[i * 2] = Math.atan2(z, x) / (2 * Math.PI) + 0.5;
        uvs[i * 2 + 1] = Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI + 0.5;
    }

    calculatedUVs = uvs;
}

function flattenGeometryArray(geometryArr) {
    const flatGeoArr = new Float32Array(geometryArr.length * 3);

    for (let i = 0; i < flatGeoArr.length; i++) {
        flatGeoArr[i] = geometryArr[Math.floor(i / 3)][i % 3];
    }

    //wow so cool that I learn about flat() AFTER i do this
    //return flatGeoArr = new Float32Array(geometryArr.flat());

    calculatedIndices = flatGeoArr;
    return flatGeoArr;
}

function flattenFacesArray(facesArr) {
    const flatFacesArr = new Uint16Array(facesArr.length * 3);

    for (let i = 0; i < flatFacesArr.length; i++) {
        flatFacesArr[i] = facesArr[Math.floor(i / 3)][i % 3];
    }

    calculatedFaces = flatFacesArr;
    return flatFacesArr;
}

// Fixes the seam caused by the way icosphere faces are generated
// Adapted from this algorithm by Volodymyr Agafonkin (mourner) to update
// Indices and Faces as well as UVs
// https://observablehq.com/@mourner/uv-mapping-an-icosphere
function fixUVSeam() {
    const fixedVertices = Array.from(calculatedIndices);
    const fixedFaces = Array.from(calculatedFaces);
    const fixedUV = Array.from(calculatedUVs);

    for (let i = 0; i < fixedFaces.length; i += 3) {
        const a = 2 * fixedFaces[i], b = 2 * fixedFaces[i + 1], c = 2 * fixedFaces[i + 2];
        const ay = fixedUV[a + 1], by = fixedUV[b + 1], cy = fixedUV[c + 1];
        let ax = fixedUV[a], bx = fixedUV[b], cx = fixedUV[c];

        if (bx - ax >= 0.5 && ay !== 1) bx -= 1;
        if (cx - bx > 0.5) cx -= 1;
        if (ax > 0.5 && ax - cx > 0.5 || ax === 1 && cy === 0) ax -= 1;
        if (bx > 0.5 && bx - ax > 0.5) bx -= 1;
        if (ay === 0 || ay === 1) ax = (bx + cx) / 2;
        if (by === 0 || by === 1) bx = (ax + cx) / 2;
        if (cy === 0 || cy === 1) cx = (ax + bx) / 2;

        const newUs = [ax, bx, cx];
        for (let j = 0; j < 3; j++) {
            const v = fixedFaces[i + j];
            if (newUs[j] !== fixedUV[2 * v]) {
                fixedFaces[i + j] = fixedVertices.length / 3;
                fixedVertices.push(fixedVertices[3 * v], fixedVertices[3 * v + 1], fixedVertices[3 * v + 2]);
                fixedUV.push(newUs[j], fixedUV[2 * v + 1]);
            }
        }
    }

    calculatedIndices = new Float32Array(fixedVertices);
    calculatedFaces = new Uint16Array(fixedFaces);
    calculatedUVs = new Float32Array(fixedUV);
}

// Set the level of detail here higher = more vertices
// Be warned that it exponentially increases the number of vertices 
// so even values as low as 5 can crash the browser.
create(3);