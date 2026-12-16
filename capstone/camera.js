import { lookAt, inverse } from "./math.js";
import { hitsAnyPlatform } from "./physics.js";

// A class for handling moving the viewport
export class Camera {
    constructor(distance) {
        this.position = [0, 0, 0];
        this.distance = distance;
        this.baseDistance = distance;
        this.azimuth = 0;          // X rotation
        this.elevation = 0;        // Y rotation
        this.up = [0, 1, 0];
        this.cameraMatrix = new Float32Array(16);
        this.viewMatrix = new Float32Array(16);
    }

    // Updates camera view position, takes a calculated target position,
    // the playerInputs.camera object, and the platforms array
    update(targetPosition, inputs, platforms = []) {
        this.azimuth -= inputs.camera.mouseX * 0.005;
        this.elevation -= inputs.camera.mouseY * 0.0025;

        inputs.camera.mouseX = 0;
        inputs.camera.mouseY = 0;

        // Offset so the marble is rendered lower down
        const yOffset = 1.5;
        const positionOffset = [
            targetPosition[0],
            targetPosition[1] + yOffset,
            targetPosition[2]
        ];

        // Clamping so camera can't move over the top of the marble
        const maxPitch = 1.56; // Slightly less than 90 degrees
        this.elevation = Math.max(-maxPitch, Math.min(maxPitch, this.elevation));

        const cosElevation = Math.cos(this.elevation);
        const offsetX = this.distance * cosElevation * Math.sin(this.azimuth);
        const offsetY = this.distance * Math.sin(this.elevation);
        const offsetZ = this.distance * cosElevation * Math.cos(this.azimuth);

        // Calculates a non-clipping camera position 
        const steps = 100;
        let eye = positionOffset;

        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const testPos = [
                positionOffset[0] + offsetX * t,
                positionOffset[1] + offsetY * t,
                positionOffset[2] + offsetZ * t
            ];

            if (hitsAnyPlatform(testPos)) break;
            eye = testPos;
        }

        this.position = eye;
        const cameraMatrix = lookAt(eye, positionOffset, this.up);
        this.viewMatrix = inverse(cameraMatrix, cameraMatrix);
    }
}