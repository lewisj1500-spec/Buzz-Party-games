// What the people of the studio are made of. One material draws a whole person; every point says what it is (alpha of its colour, KIND in tools/blender/base_tailor.py): 1 skin, 2 hair, 3 eye, 4 wool, 5 satin, 6 cotton, 7 knit, 0 anything else.
// Skin lets a little light through, so that shadows on it have a warm, soft edge; hair shines in bands across its strands; eyes are wet and lie in the shadow of the lid; cloth has folds (one picture for everybody) and a weave.
import * as T from '../vendor/three.js';
import { patient } from '../../shared/fetch.js';

let folds = null, twill = null;
/** a small piece of twill that repeats: which way its threads lean, and how each one took the dye */
function weave() {
  if (twill) return twill; const N = 128, d = new Uint8Array(N * N * 4), h = new Float32Array(N * N), shade = [], S = Math.sin, P = Math.PI * 2; let r = 7; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 64; i++) shade.push(R());
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = ((x + y) % 16) / 16, n = Math.floor((x + y) / 16) % 8, along = S((x - y) / 128 * P * 4 + n * 2.4); h[y * N + x] = Math.pow(S(k * Math.PI), 0.7) * (0.75 + 0.25 * along) + 0.12 * R(); d[(y * N + x) * 4 + 2] = 128 + 46 * (shade[n] - 0.5) + 34 * (shade[8 + ((n * 5 + Math.floor((x - y + N) / 32)) % 48)] - 0.5) + 22 * (R() - 0.5); }
  const at = (x, y) => h[((y + N) % N) * N + ((x + N) % N)]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; d[i] = 128 + 96 * (at(x - 1, y) - at(x + 1, y)); d[i + 1] = 128 + 96 * (at(x, y - 1) - at(x, y + 1)); d[i + 3] = 255; }
  twill = new T.DataTexture(d, N, N); twill.wrapS = twill.wrapT = T.RepeatWrapping; twill.magFilter = T.LinearFilter; twill.minFilter = T.LinearMipmapLinearFilter; twill.generateMipmaps = true; twill.anisotropy = 4; twill.needsUpdate = true; twill.userData.shared = true; return twill;
}
/** the folds of a worn suit, made by tools/blender/people_cloth.py. Flat until the picture is there */
function creases() {
  if (folds) return folds; folds = new T.Texture(); folds.channel = 1; folds.repeat.set(2, 2); folds.flipY = false; folds.anisotropy = 4; folds.userData.shared = true;
  const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 4, 4); folds.image = c; folds.needsUpdate = true; patient(() => new T.ImageLoader().loadAsync('assets/models/people-cloth.jpg')).then((i) => { folds.dispose(); folds.image = i; folds.needsUpdate = true; }, () => {}); return folds;
}

const PARS = `
float gKind = 0.0, gLid = 1.0, gShine = 1.0; vec3 gStrand = vec3( 0.0, 1.0, 0.0 ), gUp = vec3( 0.0, 1.0, 0.0 );
bool is( float k ) { return abs( gKind - k ) < 0.5; }
/** a shadow falling on skin: light has crept in under its edge, red furthest */
vec3 shade( float s, float nl ) { if ( ! is( 1.0 ) ) return vec3( s ); s = max( s, 0.85 * smoothstep( 0.16, - 0.06, nl ) ); return pow( vec3( s ), vec3( 0.76, 1.0, 1.06 ) ); }
`;
const LIGHT = `
float lobe( vec3 t, vec3 h, float e ) { float d = dot( t, h ); return smoothstep( - 1.0, 0.0, d ) * pow( max( 0.0, 1.0 - d * d ), e * 0.5 ); }
void RE_Direct_People( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float nl = dot( geometryNormal, directLight.direction ), up = saturate( nl ); vec3 l = directLight.color;
	if ( is( 1.0 ) ) {
		vec3 w = vec3( 0.26, 0.15, 0.11 ), k = saturate( ( nl + w ) / ( 1.0 + w ) );
		reflectedLight.directDiffuse += 0.86 * k * k * ( 1.0 + 0.4 * w ) * l * BRDF_Lambert( material.diffuseColor );
		reflectedLight.directSpecular += up * l * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	} else if ( is( 2.0 ) ) {
		vec3 h = normalize( directLight.direction + geometryViewDir ), c = material.diffuseColor; float soft = saturate( ( nl + 0.3 ) / 1.3 ), j = ( c.g - 0.3 ) * 0.25;
		reflectedLight.directDiffuse += 0.72 * soft * l * BRDF_Lambert( c );
		reflectedLight.directSpecular += gShine * soft * l * ( 0.034 * lobe( normalize( gStrand + geometryNormal * ( 0.10 + j ) ), h, 90.0 ) + ( c * 0.18 + 0.006 ) * lobe( normalize( gStrand - geometryNormal * ( 0.16 - j ) ), h, 16.0 ) );
	} else if ( is( 3.0 ) ) {
		reflectedLight.directDiffuse += saturate( nl * 0.7 + 0.3 ) * l * BRDF_Lambert( material.diffuseColor );
	} else {
		RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
		if ( is( 4.0 ) || is( 7.0 ) ) reflectedLight.directDiffuse += l * ( material.diffuseColor * 0.10 + 0.004 ) * saturate( nl * 0.6 + 0.4 ) * pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), 2.5 );
	}
}
#undef RE_Direct
#define RE_Direct RE_Direct_People
`;
let begin = '';
/** the material of a person, as it came with the file, dressed for the stage. Again after clone() */
export function dress(m, low) {
  const own = !low && !!m.normalMap && m.normalMap !== folds; // a file may bring the folds of its very own clothes (tools/blender/base_wear.py)
  m.vertexColors = true; if (low) m.normalMap = null; else { if (!own) m.normalMap = creases(); m.normalScale.set(1, 1); } begin = begin || T.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\([^;]*\)) : 1\.0;/g, 'if ( directLight.visible && receiveShadow ) directLight.color *= shade( $1, dot( geometryNormal, directLight.direction ) );');
  m.onBeforeCompile = (s) => {
    s.uniforms.uWeave = { value: low ? null : weave() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStrand;').replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
	{ vec3 n = normal; float w = 1.0 / max( 1.0 + n.y, 0.02 ), a = color.b * 6.2831853; vec3 q = cos( a ) * vec3( 1.0 - n.x * n.x * w, - n.x, - n.x * n.z * w ) + sin( a ) * vec3( - n.x * n.z * w, - n.z, 1.0 - n.z * n.z * w );
	#ifdef USE_SKINNING
	q = mat3( skinMatrix ) * q;
	#endif
	vStrand = normalMatrix * q; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vStrand;\n${low ? '' : 'uniform sampler2D uWeave;'}\n${PARS}`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${LIGHT}`)
      .replace('#include <color_fragment>', 'gKind = floor( vColor.a * 255.0 / 32.0 + 0.5 ); bool combed = is( 2.0 ) && vColor.a > 0.27; diffuseColor.rgb *= combed ? vColor.rgg : vColor.rgb; if ( is( 1.0 ) ) diffuseColor.rgb = mix( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) * vec3( 1.06, 0.98, 0.97 ), diffuseColor.rgb, 0.74 ); gUp = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;')
      .replace('#include <normal_fragment_maps>', `
	{ vec3 a = dFdx( vViewPosition ), b = dFdy( vViewPosition ); float c = dFdx( vMapUv.x ), d = dFdy( vMapUv.x ); vec3 t = a * d - b * c;
	float blue = 0.0; // of a whole patch, not of one point: the pictures are JPEGs, their noise is as strong as the mark, and every speck of it was a dark dash in fair hair
	#ifdef USE_ROUGHNESSMAP
	#if __VERSION__ >= 300
	blue = textureLod( roughnessMap, vRoughnessMapUv, 3.4 ).b;
	#else
	blue = texture2D( roughnessMap, vRoughnessMapUv, 4.0 ).b;
	#endif
	if ( combed && blue <= 0.05 ) gShine = 1.0 - 15.0 * max( 0.0, blue - 0.008 ); // a little blue: hair that shines less
	if ( is( 2.0 ) && blue > 0.05 ) { float e = dFdx( vMapUv.y ), f = dFdy( vMapUv.y ), w = 0.5 * atan( ( texelRoughness.b - 0.55 ) / 0.45, texelRoughness.r * 2.0 - 1.0 ); t = ( a * f - b * e ) * sin( w ) - t * cos( w ); gShine = clamp( 1.0 + 4.0 * ( 0.42 - texelRoughness.g ), 0.5, 2.0 ); }
	#endif
	float n = dot( t, t ); if ( is( 2.0 ) ) { if ( combed && blue <= 0.05 ) t = vStrand; n = dot( t, t ); gStrand = n > 1e-14 ? normalize( t - normal * dot( t, normal ) ) : gUp; metalnessFactor = combed && blue <= 0.05 ? 0.6 * smoothstep( 0.0128, 0.0160, blue ) : 0.0; } }
	${low ? '' : `#ifdef USE_NORMALMAP_TANGENTSPACE
	{ vec3 f = texture2D( normalMap, vNormalMapUv ).xyz, w = texture2D( uWeave, vNormalMapUv * ${own ? '30.0' : '38.0'} ).xyz; float k = is( 4.0 ) ? 0.42 : is( 5.0 ) ? 0.05 : is( 6.0 ) ? 0.20 : is( 7.0 ) ? 0.15 : - 1.0;
	${own ? 'f = f * 2.0 - 1.0; k = max( k, 0.0 ); normal = normalize( tbn * vec3( f.xy / max( f.z, 0.3 ) + ( w.xy * 2.0 - 1.0 ) * k, 1.0 ) ); diffuseColor.rgb *= 1.0 + ( w.z - 0.5 ) * k * 1.4; k = - 1.0;' : ''}
	if ( k > 0.0 ) { vec2 q = ( f.xy * 2.0 - 1.0 ) * 1.0 + ( w.xy * 2.0 - 1.0 ) * k; normal = normalize( tbn * vec3( q, 1.0 ) ); diffuseColor.rgb *= ( 0.5 + f.z ) * ( 1.0 + ( w.z - 0.5 ) * k * 1.4 ); } }
	#endif`}
	if ( is( 3.0 ) ) { float u = dot( normal, gUp ); gLid = smoothstep( 0.60, 0.20, u ); diffuseColor.rgb *= mix( vec3( 0.34, 0.27, 0.27 ), vec3( 1.0 ), gLid ) * ( 1.0 - 0.45 * pow( 1.0 - saturate( normal.z ), 1.6 ) ); roughnessFactor = 0.07; }
	else if ( is( 2.0 ) ) { roughnessFactor = max( roughnessFactor, 0.72 ); }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n	if ( is( 2.0 ) ) material.specularColor *= 0.45; else if ( is( 1.0 ) ) material.specularColor *= 0.75; else if ( is( 5.0 ) ) material.specularColor *= 0.55; else if ( is( 4.0 ) || is( 7.0 ) ) material.specularColor *= 0.5;')
      .replace('#include <lights_fragment_begin>', begin)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n	if ( is( 1.0 ) ) { float o = smoothstep( 0.06, 0.45, vColor.g ); reflectedLight.directSpecular *= o; reflectedLight.indirectSpecular *= o; }\n	if ( is( 3.0 ) ) { reflectedLight.indirectSpecular = reflectedLight.indirectSpecular * 0.3 * gLid + 1.6 * smoothstep( 0.975, 0.987, dot( geometryNormal, vec3( 0.300, 0.330, 0.895 ) ) ); reflectedLight.indirectDiffuse += material.diffuseColor * 0.5 * smoothstep( 0.93, 0.995, dot( geometryNormal, vec3( - 0.33, - 0.30, 0.895 ) ) ); }');
  };
  m.customProgramCacheKey = () => 'people' + (low ? 'low' : own ? 'own' : ''); m.needsUpdate = true; return m;
}
