// Every pixel of FARMYARD BREAKOUT, drawn on one canvas: the dusk sky, the
// farmyard, the kitchen, the turkey, the farmer and his lantern, the oven,
// the carving knife, the HUD, and the title and end screens. Nothing here
// loads a file; every shape is drawn from the palette in config.js.

import { FIELD, PALETTE, FONT, OVEN, KNIFE, STAGE } from './config.js';
import { isHidden, ovenIsHot, distanceFeet } from './world.js';
import { turkeyDrawHeight } from './turkey.js';
import { FARMER_CHASE, FARMER_SUSPICIOUS } from './farmer.js';
import { cornBobY } from './level.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ESCAPED = 'escaped';
export const SCREEN_CAUGHT = 'caught';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, radiusX, radiusY, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, value, x, y, size, colour, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = colour;
  ctx.fillText(value, x, y);
}

function drawSky(ctx, cameraX, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(0.45, PALETTE.skyMid);
  gradient.addColorStop(0.75, PALETTE.skyLow);
  gradient.addColorStop(1, '#3a1f33');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // The low sun, half-sunk behind the hills.
  const sunX = FIELD.width * 0.72 - cameraX * 0.05;
  const sunY = 470;
  ctx.fillStyle = PALETTE.sunCore;
  ellipse(ctx, sunX, sunY, 66, 66);
  ctx.fillStyle = PALETTE.sun;
  ellipse(ctx, sunX, sunY, 88, 88);
  ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
  ellipse(ctx, sunX, sunY, 130, 130);

  // Early stars high up, and slow dusk clouds.
  ctx.fillStyle = 'rgba(255, 243, 217, 0.85)';
  for (let index = 0; index < 26; index += 1) {
    const starX = ((index * 173 + 40) % 1280) - cameraX * 0.03;
    const starY = (index * 97) % 190 + 14;
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.8 + index));
    ctx.globalAlpha = twinkle * 0.9;
    ctx.fillRect(starX, starY, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(58, 31, 51, 0.55)';
  for (let index = 0; index < 4; index += 1) {
    const cloudX = (((index * 420 + time * 6) % 1600) - 160) - cameraX * 0.08;
    ellipse(ctx, cloudX, 120 + index * 46, 120, 22);
    ellipse(ctx, cloudX + 70, 128 + index * 46, 90, 18);
  }

  // Two ridges of hills, parallaxed against the camera.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= FIELD.width; x += 80) {
    ctx.lineTo(x, 540 - Math.sin((x + cameraX * 0.3) * 0.006) * 34);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  for (let x = 0; x <= FIELD.width; x += 80) {
    ctx.lineTo(x, 596 - Math.sin((x + cameraX * 0.6) * 0.008) * 22);
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, cameraX) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = PALETTE.dirt;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 26);
  // A worn dirt path the turkey runs along.
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(0, FIELD.groundY + 30, FIELD.width, 12);
  ctx.fillStyle = PALETTE.grass;
  const firstTuft = Math.floor(cameraX / 34) * 34;
  for (let x = firstTuft; x < cameraX + FIELD.width + 34; x += 34) {
    const sway = Math.sin(x * 0.05) * 3;
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY);
    ctx.lineTo(x + 5 + sway, FIELD.groundY - 14);
    ctx.lineTo(x + 10, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKitchenFloor(ctx, cameraX) {
  // Checkered floor, drawn in world space so it scrolls with the room.
  const firstTile = Math.floor(cameraX / 64) * 64;
  for (let x = firstTile; x < cameraX + FIELD.width + 64; x += 64) {
    for (let y = FIELD.groundY; y < FIELD.height; y += 36) {
      ctx.fillStyle = (Math.floor(x / 64) + Math.floor(y / 36)) % 2 === 0 ? PALETTE.kitchenFloor : PALETTE.kitchenTile;
      ctx.fillRect(x, y, 64, 36);
    }
  }
}

function drawBarn(ctx, cameraX) {
  const barnX = 180 - cameraX * 0.12;
  const barnY = FIELD.groundY - 190;
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(barnX, barnY, 220, 190);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(barnX - 14, barnY);
  ctx.lineTo(barnX + 110, barnY - 70);
  ctx.lineTo(barnX + 234, barnY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.barnTrim;
  ctx.fillRect(barnX + 84, barnY + 84, 52, 106);
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(barnX + 108, barnY + 84, 4, 106);
  ctx.fillStyle = '#ffe6a3';
  ctx.fillRect(barnX + 30, barnY + 30, 40, 40);
  ctx.fillRect(barnX + 150, barnY + 30, 40, 40);
  ctx.strokeStyle = PALETTE.barnTrim;
  ctx.lineWidth = 4;
  ctx.strokeRect(barnX + 30, barnY + 30, 40, 40);
  ctx.strokeRect(barnX + 150, barnY + 30, 40, 40);
}

function drawFence(ctx, fence) {
  ctx.fillStyle = PALETTE.fenceDark;
  ctx.fillRect(fence.x - 3, FIELD.groundY - fence.height - 4, 8, fence.height + 4);
  ctx.fillRect(fence.x + fence.width - 5, FIELD.groundY - fence.height - 4, 8, fence.height + 4);
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(fence.x - 6, FIELD.groundY - fence.height + 6, fence.width + 12, 9);
  ctx.fillRect(fence.x - 6, FIELD.groundY - fence.height + 24, fence.width + 12, 9);
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath();
  ctx.moveTo(fence.x + fence.width / 2, FIELD.groundY - fence.height - 16);
  ctx.lineTo(fence.x + fence.width / 2 + 12, FIELD.groundY - fence.height - 4);
  ctx.lineTo(fence.x + fence.width / 2 - 12, FIELD.groundY - fence.height - 4);
  ctx.closePath();
  ctx.fill();
}

function drawHideout(ctx, hideout, time) {
  if (hideout.style === 'crate') {
    ctx.fillStyle = '#7a5a34';
    ctx.fillRect(hideout.x, FIELD.groundY - hideout.height, hideout.width, hideout.height);
    ctx.strokeStyle = '#5a3f22';
    ctx.lineWidth = 4;
    ctx.strokeRect(hideout.x + 4, FIELD.groundY - hideout.height + 4, hideout.width - 8, hideout.height - 8);
    ctx.beginPath();
    ctx.moveTo(hideout.x + 4, FIELD.groundY - hideout.height + 4);
    ctx.lineTo(hideout.x + hideout.width - 4, FIELD.groundY - 4);
    ctx.moveTo(hideout.x + hideout.width - 4, FIELD.groundY - hideout.height + 4);
    ctx.lineTo(hideout.x + 4, FIELD.groundY - 4);
    ctx.stroke();
    ctx.fillStyle = '#e8d9b0';
    text(ctx, 'FLOUR', hideout.x + hideout.width / 2, FIELD.groundY - hideout.height / 2 + 6, 15, '#e8d9b0', 'center', 800);
    return;
  }
  // A hay bale: a golden cylinder with bands, big enough to crouch behind.
  const centreY = FIELD.groundY - hideout.height / 2;
  ctx.fillStyle = PALETTE.bale;
  ellipse(ctx, hideout.x + hideout.width / 2, centreY, hideout.width / 2, hideout.height / 2);
  ctx.strokeStyle = PALETTE.baleBand;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(hideout.x + hideout.width / 2, centreY, hideout.width / 2 - 8, hideout.height / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(hideout.x + hideout.width / 2, centreY, hideout.width / 2 - 22, hideout.height / 2 - 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.baleDark;
  for (let index = 0; index < 7; index += 1) {
    const angle = (index / 7) * Math.PI * 2 + time * 0.05;
    const strawX = hideout.x + hideout.width / 2 + Math.cos(angle) * (hideout.width / 2 - 6);
    const strawY = centreY + Math.sin(angle) * (hideout.height / 2 - 6);
    ctx.fillRect(strawX - 1, strawY - 4, 2, 8);
  }
}

function drawCorn(ctx, corn, time) {
  const bobY = cornBobY(corn, time);
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(corn.x - 12, bobY + 12);
  ctx.lineTo(corn.x, bobY - 12);
  ctx.lineTo(corn.x + 12, bobY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cornCob;
  ellipse(ctx, corn.x, bobY, 10, 15);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(corn.x - 6, bobY - 8, 3, 16);
  ctx.fillRect(corn.x + 3, bobY - 8, 3, 16);
}

function drawDecoration(ctx, decoration, time) {
  if (decoration.kind === 'grass') {
    ctx.strokeStyle = PALETTE.grassTip;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(decoration.x, FIELD.groundY);
    ctx.lineTo(decoration.x + 4 * decoration.size, FIELD.groundY - 18 * decoration.size);
    ctx.moveTo(decoration.x + 8, FIELD.groundY);
    ctx.lineTo(decoration.x + 10 * decoration.size, FIELD.groundY - 14 * decoration.size);
    ctx.stroke();
  } else if (decoration.kind === 'stalk') {
    ctx.strokeStyle = PALETTE.cornStalk;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(decoration.x, FIELD.groundY);
    ctx.lineTo(decoration.x, FIELD.groundY - 90 * decoration.size);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cornCob;
    ellipse(ctx, decoration.x + 8, FIELD.groundY - 62 * decoration.size, 7, 12, 0.4);
  } else if (decoration.kind === 'flower') {
    ctx.fillStyle = '#e2703a';
    ellipse(ctx, decoration.x, FIELD.groundY - 20, 6, 6);
    ctx.fillStyle = '#ffe6a3';
    ellipse(ctx, decoration.x, FIELD.groundY - 20, 2.5, 2.5);
  } else if (decoration.kind === 'firefly') {
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.6 + decoration.phase));
    ctx.globalAlpha = glow;
    ctx.fillStyle = '#ffe680';
    ellipse(ctx, decoration.x, decoration.y, 3, 3);
    ctx.globalAlpha = glow * 0.3;
    ellipse(ctx, decoration.x, decoration.y, 8, 8);
    ctx.globalAlpha = 1;
  } else if (decoration.kind === 'plate') {
    ctx.fillStyle = '#e8e2d2';
    ellipse(ctx, decoration.x, FIELD.groundY - 8, 22 * decoration.size, 7);
    ctx.fillStyle = '#c94f43';
    ellipse(ctx, decoration.x, FIELD.groundY - 10, 12 * decoration.size, 4);
  } else if (decoration.kind === 'jar') {
    ctx.fillStyle = '#7ba23f';
    roundRect(ctx, decoration.x - 10, FIELD.groundY - 34 * decoration.size, 20, 34 * decoration.size, 6);
    ctx.fill();
    ctx.fillStyle = '#5a7a2f';
    ctx.fillRect(decoration.x - 10, FIELD.groundY - 34 * decoration.size, 20, 8);
  } else if (decoration.kind === 'pan') {
    ctx.fillStyle = '#3a3f4a';
    ellipse(ctx, decoration.x, FIELD.groundY - 6, 20 * decoration.size, 6);
    ctx.fillRect(decoration.x + 16, FIELD.groundY - 10, 26, 5);
  }
}

function drawKitchenInterior(ctx, cameraX, time) {
  // Warm walls and a checkered floor replace the dusk sky indoors.
  ctx.fillStyle = PALETTE.kitchenWall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  for (let y = 60; y < FIELD.groundY; y += 86) ctx.fillRect(0, y, FIELD.width, 4);
  // A window onto the dusk outside, and a clock that says dinner time.
  const windowX = 240 - cameraX * 0.05;
  ctx.fillStyle = '#2b1d4e';
  roundRect(ctx, windowX, 90, 150, 130, 8);
  ctx.fill();
  ctx.fillStyle = '#e2703a';
  ctx.fillRect(windowX + 8, 158, 134, 54);
  ctx.strokeStyle = '#e8d9b0';
  ctx.lineWidth = 5;
  ctx.strokeRect(windowX, 90, 150, 130);
  ctx.beginPath();
  ctx.moveTo(windowX + 75, 90);
  ctx.lineTo(windowX + 75, 220);
  ctx.moveTo(windowX, 155);
  ctx.lineTo(windowX + 150, 155);
  ctx.stroke();
  ctx.fillStyle = '#fff3d9';
  ellipse(ctx, 1080 - cameraX * 0.05, 130, 34, 34);
  ctx.fillStyle = '#2b1d4e';
  text(ctx, '6:00', 1080 - cameraX * 0.05, 139, 20, '#2b1d4e', 'center', 800);
  // The Thanksgiving table, dressed and waiting, at the back of the room.
  const tableX = 780;
  ctx.fillStyle = PALETTE.tablecloth;
  ctx.fillRect(tableX, FIELD.groundY - 118, 420, 26);
  ctx.fillStyle = PALETTE.table;
  ctx.fillRect(tableX + 8, FIELD.groundY - 92, 14, 92);
  ctx.fillRect(tableX + 398, FIELD.groundY - 92, 14, 92);
  ctx.fillStyle = '#e8e2d2';
  for (let index = 0; index < 3; index += 1) ellipse(ctx, tableX + 80 + index * 130, FIELD.groundY - 122, 26, 8);
  ctx.fillStyle = '#c96a2e';
  ellipse(ctx, tableX + 210, FIELD.groundY - 126, 34, 12);
}

function drawOven(ctx, oven, hot, time) {
  const ovenTop = FIELD.groundY - oven.height;
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, oven.x, ovenTop, oven.width, oven.height, 10);
  ctx.fill();
  ctx.fillStyle = '#4a5060';
  ctx.fillRect(oven.x + 10, ovenTop + 10, oven.width - 20, 26);
  // Four hob rings.
  ctx.fillStyle = '#22252d';
  for (let index = 0; index < 4; index += 1) {
    ellipse(ctx, oven.x + 34 + index * 44, ovenTop + 23, 14, 6);
  }
  // The door: cold dark glass, or glowing orange while it is hot.
  const doorX = oven.x + 18;
  const doorY = ovenTop + 52;
  const doorWidth = oven.width - 36;
  const doorHeight = oven.height - 72;
  ctx.fillStyle = hot ? PALETTE.ovenGlow : PALETTE.ovenDoor;
  roundRect(ctx, doorX, doorY, doorWidth, doorHeight, 8);
  ctx.fill();
  if (hot) {
    const flicker = 0.75 + 0.25 * Math.sin(time * 11);
    ctx.globalAlpha = flicker;
    ctx.fillStyle = PALETTE.ovenHot;
    roundRect(ctx, doorX + 12, doorY + 12, doorWidth - 24, doorHeight - 24, 6);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Heat shimmer rising off the door.
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.7)';
    ctx.lineWidth = 3;
    for (let index = 0; index < 3; index += 1) {
      const waveX = doorX + 30 + index * 50;
      ctx.beginPath();
      ctx.moveTo(waveX, doorY - 6);
      ctx.quadraticCurveTo(waveX + 8, doorY - 22, waveX, doorY - 34);
      ctx.stroke();
    }
    text(ctx, 'HOT!', oven.x + oven.width / 2, ovenTop - 12, 22, PALETTE.ovenHot, 'center', 900);
  }
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(doorX + 20, doorY + doorHeight - 14, doorWidth - 40, 6);
}

function drawKnife(ctx, knife, angle, time) {
  const tipX = knife.pivotX + Math.sin(angle) * knife.length;
  const tipY = knife.pivotY + Math.cos(angle) * knife.length;
  // The hook and the rope it hangs from.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(knife.pivotX, 0);
  ctx.lineTo(knife.pivotX, knife.pivotY);
  ctx.stroke();
  ctx.fillStyle = '#c9ced6';
  ellipse(ctx, knife.pivotX, knife.pivotY, 9, 9);
  // The blade: a long tapered shape from the handle at the pivot to the tip.
  const handleLength = 62;
  const handleX = knife.pivotX + Math.sin(angle) * handleLength;
  const handleY = knife.pivotY + Math.cos(angle) * handleLength;
  const perpendicular = angle + Math.PI / 2;
  const halfWidth = 16;
  const px = Math.cos(perpendicular) * halfWidth;
  const py = Math.sin(perpendicular) * halfWidth;
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(handleX + px, handleY + py);
  ctx.lineTo(tipX + px * 0.25, tipY + py * 0.25);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(tipX - px * 0.25, tipY - py * 0.25);
  ctx.lineTo(handleX - px, handleY - py);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d8590';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.knifeEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(handleX + px * 0.6, handleY + py * 0.6);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  // The wooden handle, gripped at the pivot end, with a brass guard.
  const handleDirectionX = Math.sin(angle);
  const handleDirectionY = Math.cos(angle);
  const handlePerpX = Math.cos(perpendicular);
  const handlePerpY = Math.sin(perpendicular);
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.beginPath();
  ctx.moveTo(knife.pivotX + handlePerpX * 12, knife.pivotY + handlePerpY * 12);
  ctx.lineTo(handleX + handlePerpX * 12, handleY + handlePerpY * 12);
  ctx.lineTo(handleX - handlePerpX * 12, handleY - handlePerpY * 12);
  ctx.lineTo(knife.pivotX - handlePerpX * 12, knife.pivotY - handlePerpY * 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.moveTo(handleX + handlePerpX * 18, handleY + handlePerpY * 18);
  ctx.lineTo(handleX + handleDirectionX * 10 + handlePerpX * 18, handleY + handleDirectionY * 10 + handlePerpY * 18);
  ctx.lineTo(handleX + handleDirectionX * 10 - handlePerpX * 18, handleY + handleDirectionY * 10 - handlePerpY * 18);
  ctx.lineTo(handleX - handlePerpX * 18, handleY - handlePerpY * 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ellipse(ctx, knife.pivotX + handleDirectionX * 22, knife.pivotY + handleDirectionY * 22, 3, 3);
  ellipse(ctx, knife.pivotX + handleDirectionX * 44, knife.pivotY + handleDirectionY * 44, 3, 3);
  // A glint that travels down the blade as it swings.
  const glint = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.globalAlpha = 0.35 + 0.4 * glint;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(handleX + (tipX - handleX) * 0.4, handleY + (tipY - handleY) * 0.4);
  ctx.lineTo(handleX + (tipX - handleX) * 0.62, handleY + (tipY - handleY) * 0.62);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawDoor(ctx, doorX, label, time) {
  const doorY = FIELD.groundY - 190;
  const glow = 0.7 + 0.3 * Math.sin(time * 2);
  ctx.globalAlpha = glow * 0.5;
  ctx.fillStyle = PALETTE.doorGlow;
  ctx.beginPath();
  ctx.moveTo(doorX - 30, FIELD.groundY);
  ctx.lineTo(doorX + 110, FIELD.groundY);
  ctx.lineTo(doorX + 150, FIELD.groundY + 60);
  ctx.lineTo(doorX - 70, FIELD.groundY + 60);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#3a2418';
  roundRect(ctx, doorX - 8, doorY - 8, 116, 198, 8);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, doorX, doorY, 100, 190, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.doorGlow;
  ctx.fillRect(doorX + 14, doorY + 16, 72, 60);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(doorX + 14, doorY + 96, 72, 78);
  ctx.fillStyle = '#c9a24a';
  ellipse(ctx, doorX + 84, doorY + 100, 6, 6);
  text(ctx, label, doorX + 50, doorY - 16, 17, PALETTE.text, 'center', 800);
  text(ctx, 'RUN TO THE DOOR!', doorX + 50, doorY - 38, 13, PALETTE.muted, 'center', 700);
}

function drawTurkey(ctx, turkey, time, chasing) {
  const height = turkeyDrawHeight(turkey);
  const bodyX = turkey.x + turkey.width / 2;
  const bodyY = turkey.y + height - 22;
  const direction = turkey.facing;
  const blink = turkey.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.45;
  ctx.save();
  ctx.translate(bodyX, bodyY);
  ctx.scale(direction, 1);
  const legSwing = turkey.moving && turkey.onGround ? Math.sin(turkey.runCycle) * 10 : 0;
  const crouch = turkey.crouching ? 0.72 : 1;
  // The fanned tail, the turkey's pride.
  ctx.save();
  ctx.translate(-20, -6 * crouch);
  for (let index = 0; index < 5; index += 1) {
    const angle = -0.9 + index * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.turkeyTail[index % PALETTE.turkeyTail.length];
    ellipse(ctx, -16, 0, 9, 26);
    ctx.fillStyle = '#ffe6a3';
    ellipse(ctx, -16, -14, 4, 8);
    ctx.restore();
  }
  ctx.restore();
  // Legs, stepping while it runs.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, 14 * crouch);
  ctx.lineTo(-6 + legSwing, 24);
  ctx.moveTo(6, 14 * crouch);
  ctx.lineTo(6 - legSwing, 24);
  ctx.stroke();
  // The body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, 0, 26, 20 * crouch);
  ctx.fillStyle = PALETTE.turkeyDark;
  ellipse(ctx, -4, 4, 20, 14 * crouch);
  // A wing, tucked while it runs, flapping while it jumps or flees.
  const flap = !turkey.onGround || chasing ? Math.sin(time * 18) * 8 : 0;
  ctx.fillStyle = '#8a5a30';
  ctx.save();
  ctx.translate(-2, -4);
  ctx.rotate(-0.5 - flap * 0.05);
  ellipse(ctx, 0, 0, 15, 8);
  ctx.restore();
  // The head, the beak, the wattle.
  const headX = 22;
  const headY = -22 * crouch - 4;
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, headX, headY, 11, 12);
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 2);
  ctx.lineTo(headX + 20, headY + 2);
  ctx.lineTo(headX + 8, headY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ellipse(ctx, headX + 10, headY + 10, 4, 7);
  ctx.fillStyle = '#1b1f2a';
  ellipse(ctx, headX + 4, headY - 4, 2.4, 2.4);
  ctx.restore();
  if (blink) ctx.globalAlpha = 1;
}

function drawFarmer(ctx, farmer, time) {
  const bodyX = farmer.x + farmer.width / 2;
  const bodyY = farmer.y + farmer.height;
  const direction = farmer.facing;
  const chasing = farmer.state === FARMER_CHASE;
  const suspicious = farmer.state === FARMER_SUSPICIOUS;
  // The lantern's cone of light, cast ahead of him.
  const lampX = bodyX + direction * 26;
  const lampY = farmer.y + 58;
  const coneLength = 320;
  const coneSpread = 0.5;
  const coneGradient = ctx.createLinearGradient(lampX, lampY, lampX + direction * coneLength, lampY);
  coneGradient.addColorStop(0, chasing ? 'rgba(255, 74, 58, 0.34)' : PALETTE.lanternGlow);
  coneGradient.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = coneGradient;
  ctx.beginPath();
  ctx.moveTo(lampX, lampY);
  ctx.lineTo(lampX + direction * coneLength, lampY - Math.tan(coneSpread) * coneLength);
  ctx.lineTo(lampX + direction * coneLength, lampY + Math.tan(coneSpread) * coneLength);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(bodyX, bodyY);
  ctx.scale(direction, 1);
  const legSwing = Math.sin(farmer.walkCycle) * (chasing ? 14 : 8);
  // Legs in overalls.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // The body: shirt, then overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -20, -96, 40, 48, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-20, -66, 40, 16);
  ctx.fillRect(-20, -66, 8, 40);
  ctx.fillRect(12, -66, 8, 40);
  // Arms: one holds the lantern out ahead.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(26, -56);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -88);
  ctx.lineTo(-24, -62);
  ctx.stroke();
  // The head, the beard, the straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 0, -104, 13, 14);
  ctx.fillStyle = PALETTE.farmerBeard;
  ellipse(ctx, 2, -94, 10, 7);
  ctx.fillStyle = '#1b1f2a';
  ellipse(ctx, 5, -108, 2, 2);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -114, 20, 5);
  ctx.fillRect(-11, -128, 22, 15);
  ctx.fillStyle = '#8a5f1c';
  ctx.fillRect(-11, -118, 22, 4);
  // An angry brow while he chases.
  if (chasing || suspicious) {
    ctx.strokeStyle = '#1b1f2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -112);
    ctx.lineTo(10, -108);
    ctx.stroke();
  }
  ctx.restore();
  // The lantern, swinging from his hand.
  const swing = Math.sin(time * 2.2) * 3;
  ctx.fillStyle = '#3a2f1d';
  ctx.fillRect(lampX - 7, lampY - 16 + swing, 14, 22);
  ctx.fillStyle = chasing ? '#ff8a5e' : PALETTE.lantern;
  ctx.fillRect(lampX - 5, lampY - 13 + swing, 10, 16);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = PALETTE.lantern;
  ellipse(ctx, lampX, lampY - 2 + swing, 16, 16);
  ctx.globalAlpha = 1;
}

function drawParticles(ctx, particles) {
  for (const particle of particles) {
    ctx.globalAlpha = Math.max(0, 1 - particle.age / particle.life);
    ctx.fillStyle = particle.colour;
    ellipse(ctx, particle.x, particle.y, particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world, best) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 16, 14, 1248, 56, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `SCORE ${world.score}`, 34, 50, 24, PALETTE.text);
  text(ctx, `DISTANCE ${distanceFeet(world)} ft`, 300, 50, 24, PALETTE.text);
  // Lives as hearts.
  for (let index = 0; index < 3; index += 1) {
    const heartX = 560 + index * 34;
    ctx.fillStyle = index < world.lives ? PALETTE.heart : 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.moveTo(heartX, 44);
    ctx.bezierCurveTo(heartX - 12, 30, heartX - 22, 40, heartX, 54);
    ctx.bezierCurveTo(heartX + 22, 40, heartX + 12, 30, heartX, 44);
    ctx.fill();
  }
  text(ctx, `CORN ${world.cornCollected}/${world.cornTotal}`, 690, 50, 24, PALETTE.text);
  text(ctx, world.stage === 1 ? 'STAGE 1 · THE FARMYARD' : 'STAGE 2 · THE KITCHEN', 1248, 50, 20, PALETTE.muted, 'right');
  // The suspicion meter: the farmer's lantern fills it.
  const meterX = 34;
  const meterY = 82;
  const meterWidth = 260;
  ctx.fillStyle = 'rgba(24, 16, 32, 0.78)';
  roundRect(ctx, meterX - 8, meterY - 8, meterWidth + 16, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2f1d';
  roundRect(ctx, meterX, meterY, meterWidth, 18, 9);
  ctx.fill();
  const suspicion = world.farmer.suspicion / 100;
  const meterColour = suspicion > 0.7 ? PALETTE.danger : suspicion > 0.35 ? '#ff9a3a' : PALETTE.suspicion;
  ctx.fillStyle = meterColour;
  if (suspicion > 0) {
    roundRect(ctx, meterX, meterY, Math.max(18, meterWidth * suspicion), 18, 9);
    ctx.fill();
  }
  text(ctx, world.farmer.state === FARMER_CHASE ? 'HE SEES YOU!' : 'SUSPICION', meterX, meterY + 44, 14, meterColour, 'left', 800);
  if (isHidden(world)) {
    ctx.fillStyle = 'rgba(24, 16, 32, 0.78)';
    roundRect(ctx, 540, 78, 200, 34, 8);
    ctx.fill();
    text(ctx, 'HIDDEN — HOLD STILL', 640, 102, 16, '#9fe08a', 'center', 800);
  }
  if (world.messageTimer > 0) {
    const alpha = Math.min(1, world.messageTimer);
    ctx.globalAlpha = alpha;
    text(ctx, world.message, FIELD.width / 2, 170, 34, '#ffe6a3', 'center', 900);
    ctx.globalAlpha = 1;
  }
  if (best > 0) text(ctx, `BEST ${best}`, 1248, 106, 15, PALETTE.muted, 'right', 700);
}

function drawTitle(ctx, world, best, time) {
  ctx.fillStyle = 'rgba(24, 16, 32, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'FARMYARD', FIELD.width / 2, 190, 84, PALETTE.text, 'center', 900);
  text(ctx, 'BREAKOUT', FIELD.width / 2, 268, 84, PALETTE.sun, 'center', 900);
  text(ctx, 'A turkey stealth-runner · Thanksgiving dusk', FIELD.width / 2, 312, 22, PALETTE.muted, 'center', 600);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 340, 350, 600, 190, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'The farmer is coming for dinner. Do not be dinner.', 640, 392, 20, PALETTE.text, 'center', 700);
  text(ctx, 'Sneak past his lantern · hide behind hay bales', 640, 424, 17, PALETTE.muted, 'center', 600);
  text(ctx, 'Jump the fences · dodge the oven and the carving knife', 640, 450, 17, PALETTE.muted, 'center', 600);
  text(ctx, 'Reach the back door and fly the coop!', 640, 476, 17, PALETTE.muted, 'center', 600);
  text(ctx, '← → move · SPACE jump · ↓ hide · SHIFT sprint · M mute', 640, 512, 17, PALETTE.text, 'center', 700);
  const pulse = 0.65 + 0.35 * Math.sin(time * 4);
  ctx.globalAlpha = pulse;
  text(ctx, 'CLICK OR PRESS ENTER TO START', FIELD.width / 2, 600, 26, PALETTE.sun, 'center', 900);
  ctx.globalAlpha = 1;
  if (best > 0) text(ctx, `BEST SCORE ${best}`, FIELD.width / 2, 640, 18, PALETTE.muted, 'center', 700);
  text(ctx, 'An original game · art, code and sounds made for this bounty', FIELD.width / 2, 690, 14, PALETTE.muted, 'center', 600);
}

function drawEnd(ctx, world, best, escaped, time) {
  ctx.fillStyle = 'rgba(24, 16, 32, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (escaped) {
    text(ctx, 'ESCAPED!', FIELD.width / 2, 210, 84, PALETTE.sun, 'center', 900);
    text(ctx, 'The turkey slips out the back door into the dusk —', FIELD.width / 2, 262, 22, PALETTE.text, 'center', 600);
    text(ctx, 'and Thanksgiving dinner is cancelled this year.', FIELD.width / 2, 292, 22, PALETTE.text, 'center', 600);
  } else {
    text(ctx, 'CAUGHT!', FIELD.width / 2, 210, 84, PALETTE.danger, 'center', 900);
    text(ctx, 'The farmer has his turkey. The oven was already warm.', FIELD.width / 2, 262, 22, PALETTE.text, 'center', 600);
    text(ctx, 'Better luck next Thanksgiving.', FIELD.width / 2, 292, 22, PALETTE.text, 'center', 600);
  }
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 440, 330, 400, 150, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `SCORE ${world.score}`, 640, 378, 28, PALETTE.text, 'center', 800);
  text(ctx, `DISTANCE ${distanceFeet(world)} ft · CORN ${world.cornCollected}`, 640, 414, 18, PALETTE.muted, 'center', 600);
  text(ctx, `BEST ${Math.max(best, world.score)}`, 640, 446, 18, PALETTE.muted, 'center', 600);
  const pulse = 0.65 + 0.35 * Math.sin(time * 4);
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R OR CLICK TO RUN AGAIN', FIELD.width / 2, 540, 24, PALETTE.sun, 'center', 900);
  ctx.globalAlpha = 1;
}

/** Draw one frame. `screen` is title, play, escaped or caught. */
export function render(ctx, world, screen, best, time) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  const shakeX = world.shake > 0 ? (Math.random() - 0.5) * world.shake * 24 : 0;
  const shakeY = world.shake > 0 ? (Math.random() - 0.5) * world.shake * 24 : 0;
  const cameraX = Math.max(0, Math.min(STAGE.length - FIELD.width, world.cameraX));

  ctx.save();
  ctx.translate(shakeX, shakeY);
  if (world.stage === 1) {
    drawSky(ctx, cameraX, time);
    drawBarn(ctx, cameraX);
  } else {
    drawKitchenInterior(ctx, cameraX, time);
  }
  ctx.save();
  ctx.translate(-cameraX, 0);
  if (world.stage === 1) drawGround(ctx, cameraX);
  else drawKitchenFloor(ctx, cameraX);
  for (const decoration of world.layout.decorations) drawDecoration(ctx, decoration, time);
  for (const fence of world.layout.fences) drawFence(ctx, fence);
  for (const hideout of world.layout.hideouts) drawHideout(ctx, hideout, time);
  if (world.layout.oven) drawOven(ctx, world.layout.oven, ovenIsHot(world), time);
  drawDoor(ctx, world.layout.doorX, world.layout.doorLabel, time);
  for (const corn of world.layout.corns) {
    if (!corn.taken) drawCorn(ctx, corn, time);
  }
  if (world.layout.knife) drawKnife(ctx, world.layout.knife, world.knifeAngle, time);
  drawFarmer(ctx, world.farmer, time);
  drawTurkey(ctx, world.turkey, time, world.farmer.state === FARMER_CHASE);
  drawParticles(ctx, world.particles);
  ctx.restore();
  ctx.restore();

  if (screen === SCREEN_PLAY) drawHud(ctx, world, best);
  if (screen === SCREEN_TITLE) {
    drawHud(ctx, world, best);
    drawTitle(ctx, world, best, time);
  }
  if (screen === SCREEN_ESCAPED) drawEnd(ctx, world, best, true, time);
  if (screen === SCREEN_CAUGHT) drawEnd(ctx, world, best, false, time);
}
