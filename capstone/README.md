# Marble Game

**Live pages link:** [https://sammillecchia.github.io/cos452-sammillecchia/capstone/](https://sammillecchia.github.io/cos452-sammillecchia/capstone/)

## Introduction
One of my favorite games of all time is Marble Blast Gold, a relatively simple 3D platformer where you roll a marble around a world of platforms (playable online [here](https://marbleblast.vaniverse.io/)). For my capstone, I wanted to try and combine Marble Blast Gold's movement and 3D graphics with some stylistic influences from the retro game Marble Madness.

I knew starting this project that building a 3D marble game was going to be quite complicated so I started early (Week 8) since I really wanted to apply what I learned in class on a game that I wanted to build. And I believe It turned out quite well, although there are still so many things I want to improve and add.

## Controls
* W/A/S/D: Roll the marble relative to the camera direction
* Space: Jump
* Mouse (Dragging): Rotate/Orbit the camera around the marble (Currently locks the cursor but can be changed with LOCK_CAMERA in index.html)
* Arrow Keys: Another way to move the camera

## Files
* index.html - WebGL setup and shaders, controls/event listeners and the main rendering loop
* physics.js - Handling of the marble moving as well as collision checking. 
* platform.js - An overly complicated Platform class that can be used to generate a bunch of different types of platforms 
* icosphere.js - Icosphere and UV generation for that icosphere
* camera.js - Helps manage updating the view matrix with a camera object
* textures.js - Initialization of textures for the marble and platform
* math.js - Matrix and vector math helper functions

## Techniques Used
* VAOs and VBOs, created helper functions to easily create resusable vertex buffer and array objects
* Indexed Drawing, to remove duplicate vertices on both my marble and platform meshes
* 3D Matrix transformations, used the provided class helper functions as well as referencing code from twgl for more complex transformations
* Blinn-phong point lighting, ambient, diffuse, and specular highlights from a 3D point light which allows for custom shininess and specular strength per platform.
* Delta-Time & User Interaction , Frame-rate independent physics and animation and movement controls using delta time 

## Future Improvements
* Marble texutures - Right now while I figured out how to correctly map UVs to the icosphere without seams I havent actually figured out how to make a good mapping of textures to it, although I have read a couple articles on it
* Platform Updates - Update platforms so that they can act as triggers for events, like beating a level/a goal, or changing the players velocity
* HTML/CSS Overlays - I would want to add these for some extra polish, such as building the gameplay instructions into the game as well as for things like a game timer 
* Virtual Cursor - I really tried to allow the cursor to lock on the canvas only on a click so it would be free to move around outside of the rotation, but I couldn't find a workaround for doing this without having to draw a custom cursor
* Skybox - Right now the background is just the clear color, which is fine, but it would be nice to have some sort of interesting background using techniques described in this article: [WebGL2Fundamentals skybox guide](https://webgl2fundamentals.org/webgl/lessons/webgl-skybox.html).
* New Platform Type(s) - In marble madness there are these cool spiky textures that have a point higher than the other two, but It would require a whole new UV mapping and Indices which would take a while
* Improved shadows - While I got the blinn-phong lighting working I have been looking into ambient occlusion algorithms like SSAO to have much better lighting, although this seems like quite a project in itself
* Glass Marble - Add a texture (Also update the shaders) to allow the marble texture to be see through (Similar to what the marble madness texture is like)
* Real-ish Reflections - Using Cubemaps to render a seperate view and rendering it to a platform (or the marbles, although this would be probably really hard especially with the translation)
* Stellation Meshes - When researching about the icosphere I found out about these things called the Stellations of the Icosahedron, and they are these incredibly beautiful shapes created by extending the faces of the icosahedron I would really love to generate these textures and add them as sort of collectables/gems (in marble blast gold) to add more interesting gameplay


### Things I Want to Improve for Platforms Specifically (Since there are so many things)
* New Shapes (Points/Spikes)
* Extended bottom face on wedges 
* Have platforms extend infinitely far down (probably more of a rendering thing)
* Triggers (Like a goal)
* Dynamic loading/Chunking (Allow platforms to be loaded during execution as well as adding a better way of storing them so Im not having to do some calculations on every single platform)
* Lighting, It would be nice if I could allow platforms to be some sort of light source, although this would also be a really big update to the shaders
* Transparency/Opacity

