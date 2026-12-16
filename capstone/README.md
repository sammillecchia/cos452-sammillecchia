# Marble Game

**Live Pages lINK:** `(https://sammillecchia.github.io/cos452-sammillecchia/capstone/)`

## Introduction
One of my favorite games of all time is Marble Blast Gold, a relatively simple 3D platformer where you roll a marble around a world of platforms (playable online [here](https://marbleblast.vaniverse.io/)). 
For my capstone, I wanted to try and combine Marble Blast Gold's movement and 3D graphics with some stylistic influences from the retro game Marble Madness.

I knew starting this project that building a 3D marble game was going to be quite complicated so I started early (Week 8) since I really wanted to apply what I learned in class on a game that I wanted to build. And I believe It turned out quite well,
although there are still so many things I want to improve and add.

## Controls
W/A/S/D: Roll the marble relative to the camera direction
Space: Jump
Mouse (Dragging): Rotate/Orbit the camera around the marble (Currently locks the cursor but can be changed with LOCK_CAMERA in index.html)
Arrow Keys: Another way to move the camera

## Files
index.html - WebGL setup and shaders, controls/event listeners and the main rendering loop
physics.js - Handling of the marble moving as well as collision checking. 
platform.js - An overly complicated Platform class that can be used to generate a bunch of different types of platforms 
icosphere.js - Icosphere and UV generation for that icosphere
camera.js - Helps manage updating the view matrix with a camera object
textures.js - Initialization of textures for the marble and platform
math.js - Matrix and vector math helper functions


