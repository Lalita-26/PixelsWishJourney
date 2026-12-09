const SHEETS = {
  christmasTree: new URL('./assets/rooms/christmas-tree.png', import.meta.url).href,
  calico: new URL('./assets/characters/calico.png', import.meta.url).href,
  pixels: new URL('./assets/characters/pixels.png', import.meta.url).href,
  holly: new URL('./assets/characters/holly.png', import.meta.url).href,
  mallow: new URL('./assets/characters/mallow.png', import.meta.url).href,
  fern: new URL('./assets/characters/fern.png', import.meta.url).href,
  stella: new URL('./assets/characters/stella.png', import.meta.url).href,
  emerald: new URL('./assets/characters/emerald.png', import.meta.url).href,
};

export const PORTRAITS = {
  pixels: new URL('./assets/portraits/pixels.png', import.meta.url).href,
  holly: new URL('./assets/portraits/holly.png', import.meta.url).href,
  mallow: new URL('./assets/portraits/mallow.png', import.meta.url).href,
  fern: new URL('./assets/portraits/fern.png', import.meta.url).href,
  stella: new URL('./assets/portraits/stella.png', import.meta.url).href,
  emerald: new URL('./assets/portraits/emerald.png', import.meta.url).href,
};

export function loadCharacterArt() {
  return Object.fromEntries(Object.entries(SHEETS).map(([id,src])=>{
    const image = new Image();
    image.src = src;
    return [id,image];
  }));
}

const ROWS = {down:0,left:1,right:2,up:3};
export function drawHDActor(ctx, image, actor, elapsed) {
  if(!image || !image.complete || !image.naturalWidth) return false;
  const row=ROWS[actor.facing] ?? 0;
  const blink=elapsed % 4.6 > 4.43;
  const frame=actor.petTimer > 0 ? 3 : actor.walking ? [1,0,2,0][Math.floor((actor.walkTime||0)*10)%4] : blink ? 3 : 0;
  // Feet anchor is unchanged; 48 x 64 detail is rendered one-to-one on the original canvas.
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,frame*48,row*64,48,64,Math.round(actor.x)-24,Math.round(actor.y)-56,48,64);
  return true;
}

// Calico sheet: six 40x32 frames per direction (idle, steps, blink, tail, pet).
export function drawHDCalico(ctx, image, cat, elapsed) {
  if (!image || !image.complete || !image.naturalWidth) return false;
  const row = ROWS[cat.facing] ?? 0;
  const idlePhase = elapsed % 4.6;
  const frame = cat.petTimer > 0 ? 5
    : cat.walking ? [1, 0, 2, 0][Math.floor((cat.walkTime || 0) / 2) % 4]
    : idlePhase > 4.38 ? 3
    : Math.floor(elapsed * 2) % 2 ? 4 : 0;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, frame * 40, row * 32, 40, 32,
    Math.round(cat.x) - 20, Math.round(cat.y) - 25, 40, 32);
  return true;
}
