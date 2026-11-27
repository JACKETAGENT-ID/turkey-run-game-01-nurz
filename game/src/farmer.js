// The farmer: he patrols his beat with a lantern, grows suspicious when the
// turkey crosses his light, chases when he is sure, searches where he last
// saw the bird, and goes back to his patrol when the trail goes cold.

import { FIELD, FARMER } from './config.js';

export const FARMER_PATROL = 'patrol';
export const FARMER_SUSPICIOUS = 'suspicious';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';

export function makeFarmer(start, waypoints) {
  return {
    x: start.x,
    y: FIELD.groundY - FARMER.height,
    width: FARMER.width,
    height: FARMER.height,
    facing: start.facing,
    state: FARMER_PATROL,
    waypointIndex: 0,
    waypoints,
    suspicion: 0,
    unseenSeconds: 0,
    searchSeconds: 0,
    lastSeenX: null,
    walkCycle: 0,
    spotted: false,
  };
}

/**
 * Can the farmer see the turkey right now? The turkey must be inside the
 * lantern cone and not hidden behind a hay bale or crate.
 */
export function farmerCanSee(farmer, turkeyCentre, hidden) {
  if (hidden) return false;
  const lampX = farmer.x + farmer.width / 2 + farmer.facing * 20;
  const lampY = farmer.y + 52;
  const dx = turkeyCentre.x - lampX;
  const dy = turkeyCentre.y - lampY;
  const distance = Math.hypot(dx, dy);
  if (distance > FARMER.lanternRange) return false;
  if (distance < 30) return true;
  const angleToTurkey = Math.atan2(dy, dx);
  const facingAngle = farmer.facing === 1 ? 0 : Math.PI;
  let delta = Math.abs(angleToTurkey - facingAngle);
  if (delta > Math.PI) delta = Math.PI * 2 - delta;
  return delta < FARMER.lanternHalfAngle;
}

/**
 * Step the farmer one fixed step. Returns 'spotted' the moment suspicion
 * fills and the chase begins, 'lost' when a chase gives up, else null.
 */
export function stepFarmer(farmer, canSee, turkeyX, dt) {
  let event = null;
  if (canSee) {
    farmer.suspicion = Math.min(100, farmer.suspicion + FARMER.suspicionRise * dt);
    farmer.unseenSeconds = 0;
    farmer.lastSeenX = turkeyX;
  } else {
    farmer.suspicion = Math.max(0, farmer.suspicion - FARMER.suspicionFall * dt);
    farmer.unseenSeconds += dt;
  }

  if (farmer.state === FARMER_PATROL || farmer.state === FARMER_SUSPICIOUS) {
    if (farmer.suspicion >= 100 && farmer.state !== FARMER_CHASE) {
      farmer.state = FARMER_CHASE;
      farmer.spotted = true;
      event = 'spotted';
    } else if (farmer.suspicion > 35) {
      farmer.state = FARMER_SUSPICIOUS;
    } else if (farmer.state === FARMER_SUSPICIOUS && farmer.suspicion <= 35) {
      farmer.state = FARMER_PATROL;
    }
  }

  if (farmer.state === FARMER_PATROL) {
    const target = farmer.waypoints[farmer.waypointIndex];
    const direction = target > farmer.x ? 1 : -1;
    farmer.facing = direction;
    farmer.x += direction * FARMER.patrolSpeed * dt;
    if (Math.abs(farmer.x - target) < 6) {
      farmer.waypointIndex = (farmer.waypointIndex + 1) % farmer.waypoints.length;
    }
    farmer.walkCycle += dt * 7;
  } else if (farmer.state === FARMER_SUSPICIOUS) {
    // He stops, turns toward the turkey, and stares into the dark.
    farmer.facing = turkeyX > farmer.x + farmer.width / 2 ? 1 : -1;
    farmer.walkCycle += dt * 2;
  } else if (farmer.state === FARMER_CHASE) {
    const centre = farmer.x + farmer.width / 2;
    const direction = turkeyX > centre ? 1 : -1;
    farmer.facing = direction;
    farmer.x += direction * FARMER.chaseSpeed * dt;
    farmer.walkCycle += dt * 14;
    if (!canSee && farmer.unseenSeconds > FARMER.loseSightSeconds) {
      farmer.state = FARMER_SEARCH;
      farmer.searchSeconds = FARMER.searchSeconds;
      event = 'lost';
    }
  } else if (farmer.state === FARMER_SEARCH) {
    farmer.searchSeconds -= dt;
    if (farmer.lastSeenX !== null) {
      const direction = farmer.lastSeenX > farmer.x + farmer.width / 2 ? 1 : -1;
      farmer.facing = direction;
      const distance = Math.abs(farmer.lastSeenX - (farmer.x + farmer.width / 2));
      if (distance > 24) farmer.x += direction * FARMER.searchSpeed * dt;
      farmer.walkCycle += dt * 9;
    }
    if (farmer.searchSeconds <= 0) {
      farmer.state = FARMER_PATROL;
      farmer.suspicion = 0;
      farmer.lastSeenX = null;
    }
  }

  farmer.x = Math.max(0, Math.min(2600 - farmer.width, farmer.x));
  return event;
}

/** Reset the farmer to his patrol after the turkey loses a life. */
export function resetFarmer(farmer, start) {
  farmer.x = start.x;
  farmer.facing = start.facing;
  farmer.state = FARMER_PATROL;
  farmer.suspicion = 0;
  farmer.unseenSeconds = 0;
  farmer.searchSeconds = 0;
  farmer.lastSeenX = null;
  farmer.spotted = false;
}
