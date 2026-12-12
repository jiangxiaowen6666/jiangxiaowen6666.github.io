// Each finish returns its linear-light reflectance and the local coverage of the foil.
vec4 pearlFoil(vec2 p, vec2 tilt) {
  // Warped layers of nacre catch light in soft pools as the surface turns.
  vec2 toCursor = p - pearlCursor * vec2(1.0, foilAspect);
  float nearPointer = exp(-2.8 * dot(toCursor, toCursor));
  vec2 flow = vec2(sin(pearlTime * 1.12 + 1.4 * p.y), cos(pearlTime * 0.94 + 1.8 * p.x));
  vec2 drift = p + tilt * 0.19;
  drift += pearlHover * ((0.5 - pearlCursor) * vec2(0.55, 0.65) + flow * (0.095 + 0.085 * nearPointer));
  vec2 fold = drift + 0.17 * sin(drift.yx * vec2(5.6, 7.3) + vec2(1.4, 0.3));
  float layer = sin(fold.x * 6.3 + fold.y * 3.7) + 0.56 * cos(fold.y * 6.9 - fold.x * 2.6);
  vec3 sheen = mix(vec3(0.23, 0.75, 0.86), vec3(0.70, 0.42, 0.94),
                   smoothstep(-1.2, 0.55, layer));
  sheen = mix(sheen, vec3(1.04, 0.66, 0.65), smoothstep(0.45, 1.43, layer));
  float lustre = 0.47 + 0.46 * smoothstep(-0.65, 1.0, cos(layer * 2.7 + fold.y * 3.0));
  lustre = mix(lustre, 1.0, pearlHover * (0.16 + nearPointer * 0.35));
  return vec4(sheen, lustre);
}

vec4 frostFoil(vec2 p, vec2 tilt) {
  // A stretched grain gives these small silver chips direction. An oblique cut
  // within each chip reveals a second plane with a different reflection.
  vec2 cut = vec2(14.0 * p.x + 7.5 * p.y, 29.0 * p.y - 13.0 * p.x);
  vec3 chip = foilShard(cut);
  float orientation = 6.2831853 * chip.x;
  vec2 axis = vec2(cos(orientation), sin(orientation));
  float cleavage = fract(dot(cut, 0.55 * axis) + chip.y * 2.6);
  float plane = smoothstep(0.42, 0.49, cleavage);
  float reflected = dot(tilt, axis) + plane * 0.46;
  float flash = 0.5 + 0.5 * cos(reflected * 4.0 + chip.y * 6.2831853);
  vec3 silver = mix(vec3(0.61, 0.70, 0.80), vec3(0.99, 1.02, 1.05), 0.62 * flash + 0.32 * plane);
  vec3 spectrum = 0.5 + 0.5 * cos(6.2831853 * (0.52 + chip.y * 0.64 + reflected * 0.23 + vec3(0.04, 0.37, 0.70)));
  float iridescence = smoothstep(0.37, 0.89, flash) * smoothstep(0.14, 0.70, chip.x);
  vec3 colour = mix(silver, 0.12 + spectrum * 0.97, iridescence);
  float glint = (1.0 - smoothstep(0.025, 0.11, chip.z)) * smoothstep(0.46, 0.96, flash);
  return vec4(mix(colour, vec3(1.09), glint), 0.85);
}

vec4 rippleFoil(vec2 p, vec2 tilt) {
  // Off-card origins, uneven crest spacing and thinning ends give each arc
  // its own curve. Tilting the card moves the light across these fragments.
  vec2 drift = tilt * vec2(0.065, 0.055);
  vec2 low = (p - vec2(-0.12, 0.08) - drift) * vec2(1.12, 0.93);
  vec2 high = (p - vec2(0.94, foilAspect + 0.14) + drift) * vec2(0.88, 1.16);
  vec2 originToPixel = dot(low, low) < dot(high, high) ? low : high;
  float radius = length(originToPixel);
  float bearing = atan(originToPixel.y, originToPixel.x);
  float bend = 0.044 * sin(3.0 * bearing + radius * 9.0) + 0.020 * sin(6.0 * bearing - radius * 7.0);
  float wave = (radius + bend) * 7.3 + dot(tilt, vec2(0.48, -0.31));
  float crest = floor(wave);
  float ridge = abs(fract(wave) - (0.50 + 0.16 * sin(2.4 * crest)));
  float exposure = sin(3.0 * bearing + 2.1 * crest + tilt.x) + 0.55 * cos(6.0 * bearing - 1.17 * crest);
  float segment = smoothstep(-0.63, 0.32, exposure);
  float arc = 1.0 - smoothstep(0.016, 0.22, ridge / (0.42 + 0.73 * segment));
  vec3 sheen = mix(vec3(0.14, 0.70, 0.87), vec3(0.68, 0.32, 0.89),
                   0.5 + 0.5 * sin(2.7 * wave + 2.0 * bearing));
  return vec4(sheen, arc * segment * (1.0 - smoothstep(0.48, 0.85, radius)));
}
