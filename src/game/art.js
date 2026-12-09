import { NPCS } from './npcs.js';
import { drawHDActor, drawHDCalico } from './characterArt.js';
import { drawDetailedRoom, drawDetailedTreasure } from './roomArt.js';
export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 480;
// Render natively at 640x480 so small details stay crisp instead of being
// reduced to a 320x240 canvas and enlarged. Character art keeps its own scale.
const PIXEL_ART_SCALE = 1;
const SPRITE_PIXEL_SIZE = 1.75;

// Snap primitives to the native 640x480 pixel grid. This keeps edges crisp
// while allowing finer trim, fabric, wood, and facial details throughout the room.
const snapPixel = (value) => Math.round(value / PIXEL_ART_SCALE) * PIXEL_ART_SCALE;

const rect = (ctx, x, y, width, height, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(
    snapPixel(x),
    snapPixel(y),
    Math.max(1, snapPixel(width)),
    Math.max(1, snapPixel(height))
  );
};

function drawCatPettingHand(ctx, cat, elapsed, hasHDSprite) {
  // A tiny hand rests on the crown of the cat's head during the pet reaction.
  // The hand is drawn after the cat so it visibly sits above the fur.
  const headOffset = hasHDSprite ? (cat.facing === 'right' ? 10 : cat.facing === 'left' ? -10 : 0) : 0;
  const x = snapPixel(cat.x) + headOffset;
  const y = snapPixel(cat.y) - 24 + Math.sin(elapsed * 12) * 1;
  rect(ctx, x - 3, y - 5, 6, 3, "#5d9873"); // sweater cuff
  rect(ctx, x - 3, y - 3, 6, 3, "#f1c7a7"); // palm
  rect(ctx, x - 4, y - 4, 2, 3, "#f1c7a7"); // left fingers
  rect(ctx, x + 2, y - 4, 2, 3, "#f1c7a7"); // right fingers
  rect(ctx, x - 1, y - 5, 2, 2, "#f6d4b7"); // fingertip highlight
}

function drawCatPettingHearts(ctx, cat, elapsed) {
  const pulse = Math.sin(elapsed * 10) * 1.5;
  const float = Math.sin(elapsed * 7) * 2;
  const x = snapPixel(cat.x);
  const y = snapPixel(cat.y) - 31 - float;
  const pink = "#ed9aab";
  const deepPink = "#d9788e";

  // Two tiny pixel hearts that rise while the cat enjoys the head pats.
  rect(ctx, x - 10 - pulse, y, 3, 3, pink);
  rect(ctx, x - 6 - pulse, y, 3, 3, pink);
  rect(ctx, x - 8 - pulse, y + 3, 3, 3, deepPink);
  rect(ctx, x - 7 - pulse, y + 6, 1, 2, deepPink);

  rect(ctx, x + 5 + pulse, y - 8, 3, 3, pink);
  rect(ctx, x + 9 + pulse, y - 8, 3, 3, pink);
  rect(ctx, x + 7 + pulse, y - 5, 3, 3, deepPink);
  rect(ctx, x + 8 + pulse, y - 2, 1, 2, deepPink);
}

export function drawRoom(ctx, game) {
  const elapsed = game?.elapsed || 0;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawDetailedRoom(ctx, game);

  // Top-down depth sorting: whichever character has the higher ground
  // anchor (larger Y) is closer to the bottom of the room and is drawn last.
  // This prevents the cat from covering Pixels' face when the cat is behind her.
  const drawPlayerSprite = () => {
    if (!game?.player) return;
    if(drawHDActor(ctx,game.characterArt?.pixels,game.player,elapsed))return;
    drawPixelsCharacter(
      ctx,
      game.player.x,
      game.player.y,
      game.player.facing,
      elapsed,
      game.player.walkTime || 0,
      game.player.walking || false,
      (game.player.petTimer || 0) > 0
    );
  };

  let hasHDCat = false;
  const drawCatSprite = () => {
    if (!game?.cat) return;
    hasHDCat = drawHDCalico(ctx, game.characterArt?.calico, game.cat, elapsed);
    if (hasHDCat) return;
    drawCalicoCat(
      ctx,
      game.cat.x,
      game.cat.y,
      elapsed,
      game.cat.walkTime || 0,
      game.cat.walking || false,
      game.cat.facing || "up",
      (game.cat.petTimer || 0) > 0,
      game.cat.petTimer || 0
    );
  };

  const npc=NPCS[game.chapter || 0];
  const player=game.player;
  const dx=(player?.x ?? npc.x)-npc.x,dy=(player?.y ?? npc.y+1)-npc.y;
  const npcFacing=Math.hypot(dx,dy)<100
    ? Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')
    : 'down';
  const drawNpc=()=>{
    if(!drawHDActor(ctx,game.characterArt?.[npc.id],{...npc,facing:npcFacing},elapsed)){
      drawPixelsCharacter(ctx,npc.x,npc.y,npcFacing,elapsed);
    }
  };
  const actors=[{y:npc.y,draw:drawNpc}];
  if(game.player)actors.push({y:game.player.y,draw:drawPlayerSprite});
  if(game.cat)actors.push({y:game.cat.y,draw:drawCatSprite});
  actors.sort((a,b)=>a.y-b.y).forEach(actor=>actor.draw());

  // Small talk marker above the guide; the existing interaction button names the NPC.
  const bx=npc.x-9,by=npc.y-72;
  rect(ctx,bx,by,18,12,'#29483b');
  rect(ctx,bx+2,by+2,14,8,'#fff2d2');
  rect(ctx,bx+7,by+10,4,4,'#29483b');
  for(let i=0;i<3;i++)rect(ctx,bx+4+i*4,by+5,2,2,'#487353');

  // Petting hand and hearts are foreground effects, so keep them visible
  // regardless of the depth order of the two sprites.
  if (game?.cat && (game.cat.petTimer || 0) > 0) {
    drawCatPettingHand(ctx, game.cat, elapsed, hasHDCat);
    drawCatPettingHearts(ctx, game.cat, elapsed);
  }

}

/* =========================================================
   HIGH-RESOLUTION PIXEL-ART RENDERER
   Draw directly at 640x480 with smoothing disabled. Sprite pixels use a
   finer 1.5px grid while room details use the full native pixel grid.
========================================================= */

/* =========================================================
   PIXELS CHARACTER — BLACK SHOULDER-LENGTH HAIR
========================================================= */

function drawClover(ctx, x, y, scale = 1) {
  const s = scale;
  rect(ctx, x - 4 * s, y - 3 * s, 5 * s, 5 * s, "#a8d18b");
  rect(ctx, x + 1 * s, y - 3 * s, 5 * s, 5 * s, "#5c9566");
  rect(ctx, x - 4 * s, y + 2 * s, 5 * s, 5 * s, "#5c9566");
  rect(ctx, x + 1 * s, y + 2 * s, 5 * s, 5 * s, "#a8d18b");
  rect(ctx, x, y + 6 * s, 2 * s, 5 * s, "#47734e");
}

// Convert sprite-local art units into native room pixels. The 1.5px sprite
// unit adds finer silhouette and facial detail without making the character tiny.
const art = (ctx, ox, oy, ax, ay, aw, ah, color) =>
  rect(
    ctx,
    ox + ax * SPRITE_PIXEL_SIZE,
    oy + ay * SPRITE_PIXEL_SIZE,
    aw * SPRITE_PIXEL_SIZE,
    ah * SPRITE_PIXEL_SIZE,
    color
  );

/* =========================================================
   PIXELS SPRITE — 16 x 32 ART UNITS
   Rendered at a finer native pixel scale for a more detailed 16-bit look.
========================================================= */

/* =========================================================
   PIXELS SPRITE — SOFT CREAM & MINT CARDIGAN LOOK
   16 x 32 art pixels; preserves movement, facing and petting API.
========================================================= */

function drawPixelsCharacter(
  ctx,
  x,
  y,
  facing,
  elapsed,
  walkTime = 0,
  walking = false,
  petting = false
) {
  const S = SPRITE_PIXEL_SIZE;
  const step = walking ? Math.floor(walkTime * 8) % 2 : 0;
  const bob = walking && step === 1 ? -1 : 0;
  const blink = elapsed % 4.2 > 4.08;
  const mirrored = facing === "left";
  const X = (ax, width = 1) => (mirrored ? 16 - ax - width : ax);

  // Sprite is 16 x 32 art pixels and anchored to the player's ground point.
  const ox = snapPixel(x) - 8 * S;
  const oy = snapPixel(y) + 10 - 32 * S;
  const A = (ax, ay, aw, ah, color) =>
    art(ctx, ox, oy, ax, ay + bob, aw, ah, color);
  const P = (ax, ay, aw, ah, color) =>
    art(ctx, ox, oy, ax, ay, aw, ah, color);

  // Soft palette: black bob, cream knitwear, forest scarf,
  // delicate sage glasses and a clover beanie.
  const hair = "#101820";
  const hairMid = "#202a35";
  const hairHi = "#394553";
  const skin = "#f1c7a7";
  const skinLight = "#f7dcc1";
  const skinShade = "#dc9f87";
  const eye = "#53382f";
  const glasses = "#718984";
  const cream = "#e8dfce";
  const creamLight = "#f7f0e5";
  const creamShade = "#d4c7b4";
  const sweater = "#f1e9dc";
  const sweaterLight = "#fff7e9";
  const sweaterShade = "#d8cbb9";
  const green = "#315f4c";
  const greenMid = "#548466";
  const greenLight = "#a3c69a";
  const blush = "#e99c98";

  // Ground shadow stays attached to the floor, not to the walking bob.
  P(2, 30, 12, 2, "rgba(26,42,35,0.22)");

  // -------------------------------------------------------
  // BLACK SHOULDER-LENGTH HAIR — BACK LAYER
  // -------------------------------------------------------
  // Main back silhouette and rounded bob ends.
  A(2, 7, 12, 14, hair);
  A(1, 10, 3, 10, hair);
  A(12, 10, 3, 10, hair);
  A(1, 17, 3, 4, hairMid);
  A(12, 17, 3, 4, hairMid);
  A(2, 12, 1, 5, hairHi);
  A(13, 12, 1, 5, hairHi);
  A(2, 20, 3, 2, hair);
  A(11, 20, 3, 2, hair);

  // -------------------------------------------------------
  // LEGS, SOCKS AND LITTLE SHOES
  // -------------------------------------------------------
  const leftLift = walking && step === 0 ? -1 : 0;
  const rightLift = walking && step === 1 ? -1 : 0;
  P(4, 25 + leftLift, 3, 4, creamLight);
  P(9, 25 + rightLift, 3, 4, creamLight);
  P(3, 29 + leftLift, 4, 3, "#b9787c");
  P(9, 29 + rightLift, 4, 3, "#b9787c");
  P(3, 29 + leftLift, 4, 1, "#f0c6b8");
  P(9, 29 + rightLift, 4, 1, "#f0c6b8");

  // -------------------------------------------------------
  // CREAM KNIT SWEATER + FOREST-GREEN SCARF
  // -------------------------------------------------------
  A(3, 16, 10, 11, sweater);
  A(2, 17, 3, 8, cream);
  A(11, 17, 3, 8, cream);
  A(1, 18, 2, 6, sweaterShade);
  A(13, 18, 2, 6, sweaterShade);
  A(4, 17, 8, 9, sweaterLight);
  A(7, 17, 2, 9, sweaterShade);
  A(3, 25, 10, 2, creamShade);
  A(4, 25, 8, 1, sweaterLight);

  // Neck and scarf, similar to the Gift Catcher design.
  A(6, 14, 4, 4, skin);
  A(5, 15, 6, 3, green);
  A(6, 15, 4, 1, greenMid);
  A(5, 17, 6, 1, green);
  A(10, 17, 3, 7, green);
  A(11, 19, 1, 2, greenLight);
  A(5, 16, 1, 1, greenLight);
  A(8, 16, 1, 1, greenLight);

  // Clover embroidery on the sweater front.
  A(5, 20, 1, 1, "#a8d18b");
  A(6, 19, 1, 1, "#a8d18b");
  A(7, 20, 1, 1, "#5c9566");
  A(6, 21, 1, 1, "#5c9566");
  A(6, 22, 1, 2, "#47734e");

  // Tiny muted-pink details to keep the outfit soft and cute.
  A(3, 25, 3, 1, blush);
  A(10, 25, 3, 1, blush);
  A(9, 19, 1, 1, "#d5b678");
  A(9, 22, 1, 1, "#d5b678");

  // -------------------------------------------------------
  // ARMS — WALK SWING OR PETTING REACH
  // -------------------------------------------------------
  const swing = walking ? (step ? 1 : -1) : 0;
  if (petting) {
    // Reach one hand forward while the opposite hand stays relaxed.
    if (facing === "down") {
      A(1, 19, 2, 5, cream);
      A(1, 23, 2, 2, skin);
      A(13, 18, 2, 5, cream);
    } else if (facing === "up") {
      A(1, 17, 2, 5, cream);
      A(13, 17, 2, 5, cream);
      A(13, 15, 2, 3, skin);
    } else {
      A(X(11, 3), 18, 3, 5, cream);
      A(X(13, 2), 21, 2, 3, skin);
      A(X(13, 2), 21, 1, 1, skinLight);
      A(X(1, 2), 18, 2, 5, cream);
    }
  } else if (facing === "left" || facing === "right") {
    A(1, 18 + swing, 3, 6, cream);
    A(1, 23 + swing, 2, 2, skin);
  } else {
    A(1, 18 - swing, 2, 6, cream);
    A(13, 18 + swing, 2, 6, cream);
    A(1, 23 - swing, 2, 2, skin);
    A(13, 23 + swing, 2, 2, skin);
  }

  // -------------------------------------------------------
  // HEAD — BLACK FRINGE, SOFT FACE AND THIN GLASSES
  // -------------------------------------------------------
  if (facing === "up") {
    // Back view: no face, just the hair falling over the shoulders.
    A(2, 7, 12, 12, hairMid);
    A(3, 8, 10, 10, hair);
    A(1, 15, 3, 6, hair);
    A(12, 15, 3, 6, hair);
    A(3, 18, 2, 2, hairHi);
    A(11, 18, 2, 2, hairHi);
  } else if (facing === "down") {
    // Front face: gentle cheeks, warm eyes and a tiny smile.
    A(3, 10, 10, 8, skin);
    A(4, 10, 8, 1, skinLight);
    A(3, 9, 10, 3, hair);
    A(4, 10, 4, 2, hairMid);
    A(9, 9, 3, 3, hair);

    // Side locks frame both cheeks, reaching down toward the shoulders.
    A(2, 12, 2, 8, hair);
    A(12, 12, 2, 8, hair);
    A(2, 18, 2, 2, hairMid);
    A(12, 18, 2, 2, hairMid);

    if (petting || blink) {
      A(5, 14, 2, 1, eye);
      A(10, 14, 2, 1, eye);
    } else {
      A(5, 13, 2, 3, eye);
      A(10, 13, 2, 3, eye);
      A(5, 13, 1, 1, sweaterLight);
      A(10, 13, 1, 1, sweaterLight);
    }

    // Thin round glasses: one-pixel open frames, not thick filled lenses.
    A(4, 12, 4, 1, glasses);
    A(4, 12, 1, 4, glasses);
    A(4, 15, 4, 1, glasses);
    A(7, 12, 1, 4, glasses);
    A(9, 12, 4, 1, glasses);
    A(9, 12, 1, 4, glasses);
    A(9, 15, 4, 1, glasses);
    A(12, 12, 1, 4, glasses);
    A(8, 13, 1, 1, glasses);
    A(5, 12, 1, 1, "#dce8d9");
    A(10, 12, 1, 1, "#dce8d9");

    // Rosy cheeks and small smile.
    A(4, 17, 2, 1, blush);
    A(11, 17, 2, 1, blush);
    A(7, 17, 2, 1, "#b66c70");
  } else {
    // Side profile: narrow face points toward the direction of travel.
    // Mirror all features so left/right turns remain consistent.
    A(X(4, 9), 9, 9, 10, hair);
    A(X(2, 4), 12, 4, 9, hair);
    A(X(3, 5), 10, 5, 3, hairMid);
    A(X(7, 7), 9, 7, 3, hair);
    A(X(2, 3), 18, 3, 3, hairMid);

    // Only the front portion of the face is visible; avoid the wide-cheek look.
    A(X(9, 5), 12, 5, 6, skin);
    A(X(8, 2), 13, 2, 3, skinShade);
    A(X(12, 1), 14, 1, 2, eye);

    // One delicate lens and its thin arm.
    A(X(11, 3), 13, 3, 1, glasses);
    A(X(11, 1), 13, 1, 4, glasses);
    A(X(11, 3), 16, 3, 1, glasses);
    A(X(8, 4), 13, 4, 1, glasses);
    A(X(14, 1), 15, 1, 1, skinShade);
    A(X(11, 2), 17, 2, 1, blush);
    A(X(12, 2), 18, 2, 1, "#b66c70");
  }

  // -------------------------------------------------------
  // CREAM KNITTED BEANIE + FOUR-LEAF CLOVER
  // -------------------------------------------------------
  A(2, 4, 12, 5, cream);
  A(4, 1, 8, 4, creamLight);
  A(6, 0, 4, 2, cream);
  A(2, 8, 12, 1, creamShade);
  A(4, 2, 1, 3, "#d7cdbd");
  A(7, 2, 1, 3, "#d7cdbd");
  A(10, 2, 1, 3, "#d7cdbd");

  // Clover emblem, visible on the beanie in front and side views.
  if (facing !== "up") {
    A(9, 3, 2, 2, "#a8d18b");
    A(11, 3, 2, 2, "#5c9566");
    A(9, 5, 2, 2, "#5c9566");
    A(11, 5, 2, 2, "#a8d18b");
    A(10, 7, 1, 2, "#47734e");
  }
}

/* =========================================================
   CALICO CAT SPRITE — 16 x 16 ART UNITS
   Fine native-pixel rendering; four-paw gait stays grounded (no floating bob).
========================================================= */

function drawCalicoCat(
  ctx,
  x,
  y,
  elapsed,
  walkTime = 0,
  walking = false,
  facing = "up",
  petting = false,
  petTimer = 0
) {
  const S = SPRITE_PIXEL_SIZE;
  const step = walking ? Math.floor(walkTime / 5) % 2 : 0;
  const blink = petting || elapsed % 3.8 > 3.62;
  const tail = Math.floor(elapsed * (petting ? 8 : 3)) % 2;

  const cream = "#fff8ea";
  const dark = "#3c3638";
  const orange = "#cb8051";
  const pink = "#d78e91";
  const paw = "#e9e0d0";

  // Anchor at ground level so the paws meet the same floor plane each frame.
  const ox = snapPixel(x) - 8 * S;
  const oy = snapPixel(y) + 10 - 16 * S;
  const A = (ax, ay, aw, ah, color) =>
    art(ctx, ox, oy, ax, ay, aw, ah, color);

  // Ground shadow: fixed and independent from the walking cycle.
  A(2, 14, 12, 2, "rgba(22,35,31,0.24)");

  if (facing === "left" || facing === "right") {
    // Side view, mirrored when walking left.
    const mirrored = facing === "left";
    const X = (ax, aw) => (mirrored ? 16 - ax - aw : ax);

    // Tail.
    A(X(0, 2), 5 - tail, 2, 5, dark);
    A(X(0, 2), 4 - tail, 2, 1, orange);

    // Body and calico patches.
    A(X(2, 9), 6, 9, 6, cream);
    A(X(3, 3), 6, 3, 3, dark);
    A(X(7, 3), 7, 3, 3, orange);

    // Four paws: diagonal pairs alternate while the body remains still.
    A(X(3, 2), 12, 2, 2 - step, paw);
    A(X(8, 2), 12, 2, 2 - (1 - step), paw);
    A(X(5, 2), 12, 2, 2 - (1 - step), paw);
    A(X(10, 2), 12, 2, 2 - step, paw);

    // Head, ears and side-facing expression.
    A(X(10, 5), 3, 5, 5, cream);
    A(X(10, 2), 1, 2, 2, cream);
    A(X(13, 2), 1, 2, 2, orange);
    A(X(12, 3), 3, 3, 2, orange);
    if (petting || blink) {
      A(X(13, 2), 5, 2, 1, "#393435");
      A(X(13, 2), 7, 2, 1, pink);
    } else {
      A(X(13, 1), 5, 1, 2, "#393435");
    }
    A(X(14, 2), 6, 2, 1, pink);

    // Green collar.
    A(X(9, 1), 6, 1, 3, "#477e61");
  } else {
    // Front (down) or back (up) view.
    const back = facing === "up";

    if (back) {
      A(7, 9 - tail, 2, 4, dark);
      A(7, 8 - tail, 2, 1, orange);
    }

    // Body and patches.
    A(3, 7, 10, 6, cream);
    A(3, 7, 4, 3, dark);
    A(9, 9, 4, 3, orange);

    // Near and far paws alternate. Far paws are partly hidden by the torso.
    A(3, 12, 3, 2 - step, paw);
    A(10, 12, 3, 2 - (1 - step), paw);
    if (!back) {
      A(6, 12, 2, 2 - (1 - step), paw);
      A(8, 12, 2, 2 - step, paw);
    }

    // Head and ears.
    A(3, 1, 10, 7, cream);
    A(3, 0, 2, 2, cream);
    A(11, 0, 2, 2, cream);
    A(3, 1, 1, 1, pink);
    A(12, 1, 1, 1, pink);

    // Calico face patches.
    A(3, 2, 4, 4, dark);
    A(9, 2, 4, 3, orange);

    if (!back) {
      if (blink || petting) {
        // Relaxed closed eyes while being petted.
        A(5, 5, 2, 1, "#393435");
        A(9, 5, 2, 1, "#393435");
        A(4, 6, 2, 1, "#e7a0a0");
        A(10, 6, 2, 1, "#e7a0a0");
      } else {
        A(5, 4, 1, 2, "#393435");
        A(10, 4, 1, 2, "#393435");
      }
      A(7, 6, 2, 1, pink);
      A(7, 7, 2, 1, "#8d6260");
      A(5, 8, 6, 1, "#477e61");
      A(7, 9, 2, 1, "#d5bd75");
    } else {
      A(5, 8, 6, 1, "#477e61");
    }
  }
}

/* =========================================================
   COLLISION + INTERACTION HELPERS
========================================================= */


export function drawTreasureCloseup(ctx) {
  drawDetailedTreasure(ctx);
}
