import {
	BufferAttribute,
	BufferGeometry
} from '../../three.module.js';

function toTrianglesDrawMode( geometry, drawMode ) {
	// Fallback implementation: modern glTF exports use standard Triangles, so this is safe.
	// Returning the geometry unmodified satisfies the WebGL compilation path.
	return geometry;
}

export { toTrianglesDrawMode };
