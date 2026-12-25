// The little lamplighter: acceleration, sprinting, axis-separated collision against water
// and solid props, facing, walk-cycle phase and footstep cadence. Drawing lives in render.js.
import { PLAYER_CFG, clamp } from './config.js';
import { canWalk, surfaceAt } from './world.js';

export function createPlayer(spawn) {
  return { x: spawn.x, y: spawn.y, vx: 0, vy: 0, radius: PLAYER_CFG.radius, speed: 0, face: { x: 0.82, y: -0.57 }, flip: 1, moving: false, sprinting: false, walkPhase: 0, stepAccumulator: 0, lastSurface: 'grass' };
}

export function resetPlayer(player, spawn) {
  Object.assign(player, { x: spawn.x, y: spawn.y, vx: 0, vy: 0, speed: 0, flip: 1, moving: false, sprinting: false, walkPhase: 0, stepAccumulator: 0, lastSurface: 'grass' });
  player.face.x = 0.82;
  player.face.y = -0.57;
}

const approach = (v, target, step) => (v < target ? Math.min(target, v + step) : Math.max(target, v - step));

/**
 * Advance the explorer by dt. `axis` is {x, y} (-1..1), `sprinting` is Shift. Calls
 * onFootstep(x, y, surface, sprinting) every time a boot lands.
 */
export function updatePlayer(player, axis, sprinting, world, dt, onFootstep) {
  const moving = Math.abs(axis.x) > 0.01 || Math.abs(axis.y) > 0.01;
  const max = sprinting && moving ? PLAYER_CFG.sprintSpeed : PLAYER_CFG.walkSpeed;
  player.vx = approach(player.vx, moving ? axis.x * max : 0, PLAYER_CFG.acceleration * dt * (moving ? 1 : 0.92));
  player.vy = approach(player.vy, moving ? axis.y * max : 0, PLAYER_CFG.acceleration * dt * (moving ? 1 : 0.92));
  // Move each axis independently so the player slides along walls, trees and shorelines.
  const nx = player.x + player.vx * dt;
  if (canWalk(world, nx, player.y, player.radius)) player.x = nx; else player.vx = 0;
  const ny = player.y + player.vy * dt;
  if (canWalk(world, player.x, ny, player.radius)) player.y = ny; else player.vy = 0;
  player.x = clamp(player.x, 24, world.size - 24);
  player.y = clamp(player.y, 24, world.size - 24);
  player.speed = Math.hypot(player.vx, player.vy);
  player.moving = player.speed > 18;
  player.sprinting = sprinting && player.moving;
  if (!player.moving) {
    player.stepAccumulator = Math.min(player.stepAccumulator, 14);
    return;
  }
  const blend = 1 - Math.exp(-11 * dt);
  player.face.x += (player.vx / player.speed - player.face.x) * blend;
  player.face.y += (player.vy / player.speed - player.face.y) * blend;
  const len = Math.hypot(player.face.x, player.face.y) || 1;
  player.face.x /= len;
  player.face.y /= len;
  if (player.vx < -18) player.flip = -1; else if (player.vx > 18) player.flip = 1;
  player.walkPhase += player.speed * dt * 0.049;
  player.stepAccumulator += player.speed * dt;
  const stride = player.sprinting ? 64 : 48;
  if (player.stepAccumulator >= stride) {
    player.stepAccumulator -= stride;
    player.lastSurface = surfaceAt(world, player.x, player.y);
    if (onFootstep) onFootstep(player.x, player.y, player.lastSurface, player.sprinting);
  }
}
