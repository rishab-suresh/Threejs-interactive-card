varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDirection;

uniform float uTime;
uniform sampler2D uTexture;
uniform vec3 uLavaColor1;
uniform vec3 uLavaColor2;
uniform vec3 uGlowColor;

// 2D Noise from https://www.shadertoy.com/view/MsfGzM
vec3 hash( vec3 p ) {
    p = vec3( dot(p,vec3(127.1,311.7, 74.7)),
              dot(p,vec3(269.5,183.3,246.1)),
              dot(p,vec3(113.5,271.9,124.6)));
    return -1.0 + 2.0*fract(sin(p)*43758.5453123);
}

float noise( in vec3 p ) {
    vec3 i = floor( p );
    vec3 f = fract( p );
    
    vec3 u = f*f*(3.0-2.0*f);
    
    return mix( mix( mix( dot( hash( i + vec3(0.0,0.0,0.0) ), f - vec3(0.0,0.0,0.0) ), 
                          dot( hash( i + vec3(1.0,0.0,0.0) ), f - vec3(1.0,0.0,0.0) ), u.x),
                     mix( dot( hash( i + vec3(0.0,1.0,0.0) ), f - vec3(0.0,1.0,0.0) ), 
                          dot( hash( i + vec3(1.0,1.0,0.0) ), f - vec3(1.0,1.0,0.0) ), u.x), u.y),
                mix( mix( dot( hash( i + vec3(0.0,0.0,1.0) ), f - vec3(0.0,0.0,1.0) ), 
                          dot( hash( i + vec3(1.0,0.0,1.0) ), f - vec3(1.0,0.0,1.0) ), u.x),
                     mix( dot( hash( i + vec3(0.0,1.0,1.0) ), f - vec3(0.0,1.0,1.0) ), 
                          dot( hash( i + vec3(1.0,1.0,1.0) ), f - vec3(1.0,1.0,1.0) ), u.x), u.y), u.z );
}

float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
        value += amplitude * noise(p);
        p *= 2.0;
        amplitude *= 0.5;
    }
    return value;
}

void main() {
    // Lava Lamp Effect
    vec2 uv = vUv * 2.0;
    float noise = fbm(vec3(uv.x, uv.y, uTime * 0.2));
    float normalizedNoise = (noise + 1.0) / 2.0; // Remap noise to 0.0 - 1.0 range

    vec3 lavaColor = mix(uLavaColor1, uLavaColor2, smoothstep(0.4, 0.6, normalizedNoise)); // Use normalized noise and a wider range

    // Text Texture
    vec4 texColor = texture2D(uTexture, vUv);
    
    // Combine lava and text
    vec3 finalColor = mix(lavaColor, texColor.rgb, texColor.a);
    
    // Fresnel Glow
    float fresnel = pow(1.0 - abs(dot(vNormal, vViewDirection)), 4.0);
    finalColor += fresnel * uGlowColor;

    gl_FragColor = vec4(finalColor, 1.0);
}
