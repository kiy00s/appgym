import { BodyGender } from '../types/workout';

export type AnatomicalMuscle =
  | 'chest'
  | 'frontShoulders'
  | 'rearShoulders'
  | 'traps'
  | 'lats'
  | 'lowerBack'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'adductors'
  | 'hamstrings'
  | 'glutes'
  | 'calves';

export const MUSCLE_LABELS: Record<AnatomicalMuscle, string> = {
  chest: 'Chest',
  frontShoulders: 'Front & Side Delts',
  rearShoulders: 'Rear Delts',
  traps: 'Traps & Upper Back',
  lats: 'Lats & Mid Back',
  lowerBack: 'Lower Back',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques & Serratus',
  quads: 'Quads',
  adductors: 'Inner Thighs',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
};

export function getExerciseMuscleWeights(
  name: string,
  category: string
): Partial<Record<AnatomicalMuscle, number>> {
  const n = name.toLowerCase();
  const cat = category.toLowerCase();

  if (n.includes('deadlift') && (n.includes('romanian') || n.includes('rdl'))) {
    return { hamstrings: 1.0, glutes: 0.85, lowerBack: 0.75, lats: 0.35, forearms: 0.35 };
  }
  if (n.includes('deadlift')) {
    return {
      lowerBack: 1.0,
      hamstrings: 0.85,
      glutes: 0.85,
      lats: 0.7,
      traps: 0.65,
      quads: 0.4,
      forearms: 0.5,
    };
  }
  if (n.includes('shrug')) {
    return { traps: 1.0, forearms: 0.4 };
  }
  if (n.includes('pull-up') || n.includes('pullup') || n.includes('lat pulldown')) {
    return { lats: 1.0, biceps: 0.5, rearShoulders: 0.35, traps: 0.35, forearms: 0.35 };
  }
  if (n.includes('chin-up') || n.includes('chinup')) {
    return { lats: 1.0, biceps: 0.75, rearShoulders: 0.3, forearms: 0.4 };
  }
  if (n.includes('row')) {
    return {
      lats: 1.0,
      traps: 0.75,
      rearShoulders: 0.5,
      lowerBack: n.includes('bent-over') || n.includes('barbell') || n.includes('t-bar') ? 0.45 : 0.2,
      biceps: 0.45,
      forearms: 0.35,
    };
  }
  if (n.includes('back extension') || n.includes('hyperextension')) {
    return { lowerBack: 1.0, glutes: 0.7, hamstrings: 0.6 };
  }
  if (n.includes('face pull') || n.includes('rear delt') || n.includes('reverse pec')) {
    return { rearShoulders: 1.0, traps: 0.65 };
  }
  if (n.includes('lateral raise')) {
    return { frontShoulders: 1.0, traps: 0.25 };
  }
  if (n.includes('shoulder press') || n.includes('overhead press') || n.includes('ohp')) {
    return { frontShoulders: 1.0, triceps: 0.55, traps: 0.35, abs: 0.2 };
  }
  if (n.includes('close-grip bench')) {
    return { triceps: 1.0, chest: 0.65, frontShoulders: 0.4 };
  }
  if (n.includes('bench press') || n.includes('dumbbell press') || n.includes('chest press')) {
    return { chest: 1.0, frontShoulders: 0.5, triceps: 0.5 };
  }
  if (n.includes('fly') || n.includes('crossover') || n.includes('pec deck')) {
    return { chest: 1.0, frontShoulders: 0.25 };
  }
  if (n.includes('chest dip')) {
    return { chest: 1.0, triceps: 0.7, frontShoulders: 0.5 };
  }
  if (n.includes('triceps') || n.includes('pushdown') || n.includes('skull crusher') || n.includes('dip')) {
    return { triceps: 1.0 };
  }
  if (n.includes('hammer curl')) {
    return { biceps: 0.9, forearms: 0.75 };
  }
  if (n.includes('curl')) {
    if (n.includes('leg curl') || n.includes('hamstring')) {
      return { hamstrings: 1.0, calves: 0.2 };
    }
    return { biceps: 1.0, forearms: 0.35 };
  }
  if (n.includes('leg extension')) {
    return { quads: 1.0 };
  }
  if (n.includes('adductor')) {
    return { adductors: 1.0 };
  }
  if (n.includes('calf') || n.includes('calves')) {
    return { calves: 1.0 };
  }
  if (n.includes('hip thrust') || n.includes('glute')) {
    return { glutes: 1.0, hamstrings: 0.45, adductors: 0.25 };
  }
  if (n.includes('squat') || n.includes('leg press') || n.includes('lunge')) {
    return {
      quads: 1.0,
      glutes: 0.75,
      hamstrings: 0.45,
      adductors: 0.3,
      lowerBack: n.includes('squat') ? 0.35 : 0.1,
      calves: 0.2,
      abs: 0.25,
    };
  }
  if (n.includes('side plank') || n.includes('russian twist') || n.includes('oblique') || n.includes('woodchop')) {
    return { obliques: 1.0, abs: 0.6 };
  }
  if (n.includes('plank') || n.includes('crunch') || n.includes('leg raise') || n.includes('ab wheel')) {
    return { abs: 1.0, obliques: 0.55 };
  }

  // Category fallback
  if (cat === 'chest') {
    return { chest: 1.0, frontShoulders: 0.35, triceps: 0.35 };
  }
  if (cat === 'back') {
    return { lats: 1.0, traps: 0.6, lowerBack: 0.45, rearShoulders: 0.35, biceps: 0.4, forearms: 0.3 };
  }
  if (cat === 'legs') {
    return { quads: 1.0, hamstrings: 0.7, glutes: 0.7, adductors: 0.25, calves: 0.4 };
  }
  if (cat === 'shoulders') {
    return { frontShoulders: 1.0, rearShoulders: 0.6, triceps: 0.3, traps: 0.3 };
  }
  if (cat === 'arms') {
    return { biceps: 1.0, triceps: 1.0, forearms: 0.4 };
  }
  if (cat === 'core') {
    return { abs: 1.0, obliques: 0.6 };
  }
  if (cat === 'full body') {
    return {
      chest: 0.7,
      lats: 0.7,
      quads: 0.7,
      hamstrings: 0.6,
      glutes: 0.6,
      frontShoulders: 0.6,
      abs: 0.6,
      lowerBack: 0.5,
    };
  }

  return {};
}

export const INACTIVE_FILL = '#1C212E';
export const STRUCTURAL_FILL = '#181C27';
export const HEAD_FILL = '#252B3B';
export const HAIR_FILL = '#11141C';

function mirrorX(path: string, cx = 120): string {
  return path.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, xStr, yStr) => {
    const mx = Math.round((cx * 2 - parseFloat(xStr)) * 10) / 10;
    return `${mx},${yStr}`;
  });
}

function sym(leftPath: string): string {
  return `${leftPath} ${mirrorX(leftPath, 120)}`;
}

export interface AnatomyModel {
  headFace: string;
  headHairFront: string;
  headHairBack: string;
  ears: string;
  neckFront: string;
  neckBack: string;
  clavicle: string;
  hands: string;
  kneesFront: string;
  kneesBack: string;
  anklesFeet: string;
  front: {
    traps: string;
    frontShoulders: string;
    chest: string;
    abs: string;
    obliques: string;
    biceps: string;
    tricepsPeek: string;
    forearms: string;
    quads: string;
    adductors: string;
    calves: string;
    shins: string;
  };
  back: {
    traps: string;
    rearShoulders: string;
    lats: string;
    lowerBack: string;
    triceps: string;
    forearms: string;
    glutes: string;
    hamstrings: string;
    adductors: string;
    calves: string;
  };
}

/**
 * Anatomically proportional Male figure (viewBox="0 0 240 500", center x = 120).
 * True human ratios: deltoid (28px) > upper arm (23px, y=132..190) > forearm (16px->9px, y=192..247).
 */
function buildMaleAnatomy(): AnatomyModel {
  // Hand anchored tightly to 9px wrist at x=45..54, y=248
  const leftHand = [
    // Palm
    'M54,250 C49,250 44,255 43,262 C43,269 48,273 53,272 C57,270 59,264 58,257 C58,253 56,250 54,250 Z',
    // Thumb (inward)
    'M57,260 C60,263 64,267 66,271 C66,273 64,274 62,272 C60,270 57,267 55,264 Z',
    // Index finger
    'M53,272 C54,279 55,286 55,292 C55,294 52,294 51,292 C51,286 50,279 50,273 Z',
    // Middle finger
    'M49,273 C49,281 48,289 47,295 C46,297 44,297 44,294 C44,287 45,280 46,273 Z',
    // Ring finger
    'M45,271 C43,279 41,286 39,292 C38,294 36,293 36,291 C38,284 40,277 42,270 Z',
    // Pinky finger
    'M42,267 C39,273 35,279 33,283 C32,285 30,284 31,281 C33,276 37,270 40,265 Z',
  ].join(' ');

  const leftFoot = [
    // Ankle malleolus dome
    'M95,451 C92,458 92,466 94,472 C99,471 104,469 107,466 C106,459 102,453 95,451 Z',
    // Outer foot
    'M94,475 C90,480 86,485 85,489 C85,492 92,494 97,494 C98,487 99,481 100,474 Z',
    // Inner big-toe side
    'M103,472 C102,480 101,487 100,494 C103,495 106,494 107,491 C107,484 106,478 105,471 Z',
  ].join(' ');

  return {
    headFace:
      'M120,23 C131,23 136,31 135,43 C135,53 133,61 128,67 C125,71 122,73 120,73 C118,73 115,71 112,67 C107,61 105,53 105,43 C104,31 109,23 120,23 Z',
    headHairFront:
      'M103,42 C102,30 104,20 110,16 C115,13 125,13 130,16 C136,20 138,30 137,42 L135,42 C135,35 133,29 129,26 C126,24 114,24 111,26 C107,29 105,35 105,42 Z',
    headHairBack:
      'M103,45 C102,30 104,18 110,15 C115,12 125,12 130,15 C136,18 138,30 137,45 C135,54 131,59 120,60 C109,59 105,54 103,45 Z',
    ears: sym('M104,40 C101,41 101,51 104,55 C105,55 106,53 106,50 L105,41 Z'),
    neckFront:
      'M114,72 L126,72 C124,80 122,86 120,91 C118,86 116,80 114,72 Z ' +
      sym(
        'M111,70 C113,79 116,89 118,97 C114,94 111,86 109,77 Z ' +
          'M108,80 C109,87 111,94 114,99 C110,97 107,92 106,86 Z'
      ),
    neckBack: sym(
      'M111,62 C113,71 115,80 118,86 L118,65 Z ' +
        'M108,66 C109,74 111,81 113,86 C109,83 107,77 106,70 Z'
    ),
    clavicle: sym('M116,99 C106,98 95,98 86,101 C94,101 105,101 116,102 Z'),
    hands: sym(leftHand),
    kneesFront: sym(
      'M90,352 C94,350 102,350 106,353 C107,362 104,371 98,374 C92,371 89,362 90,352 Z ' +
        'M88,358 C86,364 87,372 90,377 C91,374 91,366 88,358 Z ' +
        'M108,358 C110,364 109,372 106,377 C105,374 105,366 108,358 Z'
    ),
    kneesBack: sym(
      'M91,351 C95,354 101,354 105,351 C104,358 101,363 98,364 C95,363 92,358 91,351 Z'
    ),
    anklesFeet: sym(leftFoot),
    front: {
      traps: sym('M106,86 C100,91 93,95 85,98 C92,99 100,99 108,98 Z'),
      frontShoulders: sym(
        // Full rounded lateral deltoid cap (x=57..84, y=99..136)
        'M83,99 C70,99 60,106 58,118 C57,127 60,134 66,138 C73,133 78,122 82,109 Z ' +
          // Anterior deltoid front head
          'M84,102 C81,113 77,125 72,135 C77,131 82,122 85,112 Z'
      ),
      chest: sym(
        // Upper clavicular pec fiber band
        'M87,104 C98,102 110,103 118,106 L118,115 C108,113 96,113 85,116 C85,111 86,107 87,104 Z ' +
          // Main sternocostal pec plate
          'M84,118 C95,115 107,115 118,117 L118,144 C107,150 91,149 84,139 C82,132 82,124 84,118 Z'
      ),
      abs: sym(
        // Row 1
        'M102,153 C107,150 113,148 118,147 L118,170 L102,170 C101,163 101,158 102,153 Z ' +
          // Row 2
          'M102,174 L118,174 L118,191 L103,191 Z ' +
          // Row 3
          'M103,195 L118,195 L118,211 L104,211 Z ' +
          // Row 4 (lower V)
          'M104,215 L118,215 L118,249 C111,244 106,231 104,215 Z'
      ),
      obliques: sym(
        // 3 sculpted serratus ribs
        'M84,144 C89,147 94,150 99,152 L99,158 C93,156 88,152 84,148 Z ' +
          'M85,153 C90,156 95,159 99,162 L99,168 C93,166 89,162 85,158 Z ' +
          'M86,162 C91,166 95,169 99,172 L99,179 C93,177 89,173 86,168 Z ' +
          // External oblique flank
          'M87,174 C92,178 96,181 99,184 L100,213 C96,221 92,227 89,232 C86,215 86,194 87,174 Z'
      ),
      // Full, muscular Biceps (y=134..188, width ~17px: x=56..73)
      biceps: sym(
        // Outer biceps short/long belly
        'M64,138 C57,147 55,164 57,181 C59,186 63,189 67,186 C71,179 73,166 73,153 C73,144 70,138 64,138 Z ' +
          // Brachialis outer edge sliver
          'M56,165 C54,173 54,182 57,188 C58,185 58,176 56,165 Z'
      ),
      // Inner triceps head peeking cleanly beside biceps (x=72..81, y=134..186)
      tricepsPeek: sym(
        'M76,136 C76,149 75,166 70,183 C75,180 80,168 81,155 C82,146 80,139 76,136 Z'
      ),
      // Properly proportioned slim tapered Forearm (y=192..247, max width 16px tapering to 9px wrist!)
      forearms: sym(
        // Outer brachioradialis (x=54..58 at top -> x=46..48 at wrist)
        'M56,191 C51,203 48,221 45,246 L48,247 C51,226 55,209 59,195 C59,192 58,191 56,191 Z ' +
          // Mid flexor/extensor belly (x=61..65 at top -> x=49..51 at wrist)
          'M62,193 C58,208 53,227 50,247 L52,247 C56,229 61,212 65,197 Z ' +
          // Inner ulnar strand (x=67..70 at top -> x=53..55 at wrist)
          'M68,196 C64,211 58,228 54,247 L56,247 C61,230 66,214 70,200 Z'
      ),
      quads: sym(
        // Outer vastus lateralis sweep
        'M79,255 C74,281 75,314 81,343 C83,346 86,344 86,338 C82,313 81,285 82,259 Z ' +
          // Central rectus femoris
          'M89,239 C95,258 98,283 97,312 C96,327 94,339 92,344 C89,339 87,317 86,290 C86,269 87,251 89,239 Z ' +
          // Inner vastus medialis (VMO teardrop)
          'M103,299 C106,313 107,330 105,342 C102,345 100,344 99,338 C100,326 101,312 103,299 Z'
      ),
      adductors: sym(
        'M90,231 C98,243 105,262 110,284 C108,287 106,289 105,290 C101,270 96,251 89,237 Z ' +
          'M97,238 C103,246 109,259 114,275 C112,277 110,278 109,279 C105,264 101,250 96,241 Z ' +
          'M114,281 C112,299 109,320 106,335 C105,324 104,311 106,297 C108,290 111,285 114,281 Z'
      ),
      calves: sym(
        'M86,378 C81,395 83,421 89,446 L92,445 C88,422 88,399 90,381 Z ' +
          'M108,376 C112,394 110,419 104,443 L101,442 C105,420 106,397 105,380 Z'
      ),
      shins: sym(
        'M93,377 C96,379 100,379 103,377 C103,402 101,426 98,448 L95,448 C92,426 91,402 93,377 Z'
      ),
    },
    back: {
      traps: sym(
        'M110,81 C103,89 95,95 85,99 C94,102 106,104 118,105 L118,84 Z ' +
          'M89,103 C100,106 110,108 118,109 L118,143 C108,135 97,120 89,103 Z ' +
          'M101,133 C107,139 113,145 118,148 L118,183 C111,170 105,152 101,133 Z'
      ),
      rearShoulders: sym(
        // Posterior deltoid cap matching front width (x=58..85)
        'M83,100 C70,100 60,107 58,119 C57,127 61,134 67,137 C74,132 80,120 84,108 Z ' +
          // Infraspinatus / teres pad
          'M86,111 C83,121 78,131 73,138 C81,139 90,136 96,129 C93,123 89,117 86,111 Z'
      ),
      lats: sym(
        'M76,142 C84,142 93,139 99,134 C103,151 109,169 116,184 L112,188 C104,193 96,202 90,211 C84,192 79,167 76,142 Z ' +
          'M86,196 C88,204 90,211 91,218 C87,214 85,205 86,196 Z'
      ),
      lowerBack: sym('M118,186 L118,224 L94,220 C96,207 104,194 118,186 Z'),
      // Bold, unmistakable horseshoe Triceps (y=134..189, width 24px: x=56..80)
      triceps: sym(
        // Lateral head (outer horseshoe lobe)
        'M63,138 C56,148 54,165 56,182 C59,185 63,179 66,168 C69,156 69,144 63,138 Z ' +
          // Long head (inner massive triceps belly)
          'M73,137 C72,150 69,166 64,184 C70,185 76,177 79,162 C81,150 79,140 73,137 Z ' +
          // Distal triceps tendon above elbow
          'M60,182 C63,180 66,180 69,182 C68,187 66,190 63,190 C61,189 60,186 60,182 Z'
      ),
      // Matching tapered Forearm (y=192..247, 16px -> 9px)
      forearms: sym(
        'M56,191 C51,203 48,221 45,246 L48,247 C51,226 55,209 59,195 C59,192 58,191 56,191 Z ' +
          'M62,193 C58,208 53,227 50,247 L52,247 C56,229 61,212 65,197 Z ' +
          'M68,196 C64,211 58,228 54,247 L56,247 C61,230 66,214 70,200 Z'
      ),
      glutes: sym(
        'M88,222 C96,225 106,227 116,228 L116,235 C103,235 92,233 84,230 C85,227 86,224 88,222 Z ' +
          'M82,234 C94,237 106,238 118,238 L118,279 C103,284 83,281 78,264 C77,252 79,242 82,234 Z'
      ),
      hamstrings: sym(
        // Outer biceps femoris
        'M80,279 C85,283 91,285 95,285 C95,307 93,330 89,348 C85,347 82,342 80,333 C78,314 78,295 80,279 Z ' +
          // Inner semitendinosus
          'M98,286 C103,286 108,285 112,283 C110,306 107,329 103,348 C99,348 96,345 95,340 C97,322 98,304 98,286 Z'
      ),
      adductors: sym('M114,283 C113,300 110,319 107,335 C106,324 107,308 110,294 Z'),
      calves: sym(
        // Lateral gastrocnemius head
        'M87,369 C81,384 83,406 89,423 C93,422 95,414 96,401 C96,387 94,375 87,369 Z ' +
          // Medial gastrocnemius head
          'M107,368 C113,383 111,406 105,424 C101,422 99,414 99,401 C99,387 101,375 107,368 Z ' +
          // Soleus & Achilles tendon
          'M92,425 C95,427 99,427 102,425 C101,435 100,444 99,450 L95,450 C94,444 93,435 92,425 Z'
      ),
    },
  };
}

/**
 * Anatomically proportional Female figure (viewBox="0 0 240 500", center x = 120).
 * True human ratios: deltoid (22px) > upper arm (18px, y=133..188) > forearm (13px->7.5px, y=191..246).
 */
function buildFemaleAnatomy(): AnatomyModel {
  // Hand anchored cleanly to 7.5px wrist at x=54..61.5, y=247
  const leftHand = [
    'M61,249 C56,249 52,254 51,261 C51,268 56,271 60,270 C64,269 66,263 65,256 C65,252 63,249 61,249 Z',
    'M64,259 C67,262 71,266 72,270 C72,272 70,272 69,271 C66,268 64,265 62,262 Z',
    'M60,271 C61,277 62,284 62,290 C62,292 59,292 58,290 C58,284 57,277 57,272 Z',
    'M56,271 C56,279 55,287 54,293 C53,295 51,295 51,292 C51,285 52,278 53,271 Z',
    'M53,270 C51,277 49,284 47,290 C46,291 44,291 44,289 C46,282 48,275 50,269 Z',
    'M50,266 C47,272 44,277 41,281 C40,283 38,282 39,279 C42,274 45,269 48,264 Z',
  ].join(' ');

  const leftFoot = [
    'M96,451 C93,458 93,466 95,472 C100,471 104,469 107,466 C106,459 102,453 96,451 Z',
    'M95,475 C91,480 87,485 86,489 C86,492 92,494 98,494 C99,487 100,481 101,474 Z',
    'M103,472 C102,480 101,487 100,494 C103,495 106,494 107,491 C107,484 106,478 105,471 Z',
  ].join(' ');

  return {
    headFace:
      'M120,24 C130,24 134,32 133,43 C133,52 131,60 127,65 C124,69 122,71 120,71 C118,71 116,69 113,65 C109,60 107,52 107,43 C106,32 110,24 120,24 Z',
    headHairFront:
      'M104,44 C103,29 106,17 113,14 C117,12 123,12 127,14 C134,17 137,29 136,44 C138,52 136,62 131,66 C133,59 134,51 134,43 C134,34 131,28 127,26 C124,24 116,24 113,26 C109,28 106,34 106,43 C106,51 107,59 109,66 C104,62 102,52 104,44 Z',
    headHairBack:
      'M104,45 C103,29 106,17 113,13 C117,11 123,11 127,13 C134,17 137,29 136,45 C135,55 131,61 120,62 C109,61 105,55 104,45 Z M112,56 C110,67 112,78 120,80 C128,78 130,67 128,56 Z',
    ears: sym('M106,41 C104,42 104,50 106,53 L107,42 Z'),
    neckFront:
      'M115,70 L125,70 C123,78 122,85 120,90 C118,85 117,78 115,70 Z ' +
      sym(
        'M113,69 C114,78 117,88 118,96 C115,93 112,85 111,76 Z ' +
          'M110,80 C111,87 112,93 115,98 C111,96 109,91 108,85 Z'
      ),
    neckBack: sym('M113,64 C114,73 116,81 118,87 L118,66 Z'),
    clavicle: sym('M116,99 C108,98 99,98 91,101 C98,101 107,101 116,102 Z'),
    hands: sym(leftHand),
    kneesFront: sym(
      'M91,352 C95,350 102,350 106,353 C107,362 104,371 98,374 C93,371 90,362 91,352 Z ' +
        'M89,358 C87,364 88,372 91,377 C92,374 92,366 89,358 Z ' +
        'M108,358 C110,364 109,372 106,377 C105,374 105,366 108,358 Z'
    ),
    kneesBack: sym(
      'M92,351 C96,354 101,354 105,351 C104,358 101,363 98,364 C95,363 93,358 92,351 Z'
    ),
    anklesFeet: sym(leftFoot),
    front: {
      traps: sym('M109,86 C104,91 98,95 92,98 C97,99 103,99 110,98 Z'),
      frontShoulders: sym(
        'M89,100 C77,101 69,108 68,118 C67,126 71,133 76,136 C81,131 85,121 88,109 Z ' +
          'M90,102 C87,112 84,123 80,134 C84,130 88,122 91,112 Z'
      ),
      chest: sym(
        'M92,104 C101,102 111,103 118,106 L118,115 C109,113 99,113 90,116 C90,111 91,107 92,104 Z ' +
          'M90,118 C99,115 109,115 118,117 L118,144 C108,150 95,149 90,139 C88,132 88,124 90,118 Z'
      ),
      abs: sym(
        'M104,153 C109,150 114,148 118,147 L118,170 L104,170 C103,163 103,158 104,153 Z ' +
          'M104,174 L118,174 L118,191 L105,191 Z ' +
          'M105,195 L118,195 L118,211 L106,211 Z ' +
          'M106,215 L118,215 L118,249 C111,244 107,231 106,215 Z'
      ),
      obliques: sym(
        'M90,145 C94,148 98,150 102,152 L102,158 C97,156 93,153 90,149 Z ' +
          'M91,154 C95,157 99,160 102,162 L102,168 C97,166 94,162 91,158 Z ' +
          'M92,163 C96,166 99,169 102,172 L102,179 C97,177 94,173 92,168 Z ' +
          'M93,175 C97,178 100,181 102,184 L103,212 C97,220 91,226 87,232 C89,215 93,194 93,175 Z'
      ),
      // Athletic sculpted Female Biceps (y=135..187, width 14px: x=66..80)
      biceps: sym(
        'M73,138 C67,147 65,163 67,179 C69,184 72,186 75,183 C78,177 80,164 80,152 C80,144 77,138 73,138 Z'
      ),
      tricepsPeek: sym(
        'M82,136 C82,148 80,164 76,181 C80,178 84,167 86,154 C87,145 85,139 82,136 Z'
      ),
      // Slim graceful tapered Female Forearm (y=190..246, max width 13px tapering to 7.5px wrist!)
      forearms: sym(
        'M66,190 C61,203 58,221 54,245 L56.5,246 C60,226 64,209 68,194 Z ' +
          'M71,192 C67,207 62,227 58,246 L60,246 C64,228 69,211 73,196 Z ' +
          'M76,195 C72,210 66,228 61.5,246 L63.5,246 C68,229 73,213 77,199 Z'
      ),
      quads: sym(
        'M77,252 C72,279 74,313 81,343 C83,346 86,344 86,338 C81,312 80,283 81,256 Z ' +
          'M88,238 C94,257 98,283 97,312 C96,327 94,339 92,344 C89,339 87,317 86,290 C85,269 86,250 88,238 Z ' +
          'M103,299 C106,313 107,330 105,342 C102,345 100,344 99,338 C100,326 101,312 103,299 Z'
      ),
      adductors: sym(
        'M88,230 C97,242 105,261 110,284 C108,287 106,289 105,290 C101,270 95,250 87,236 Z ' +
          'M96,237 C103,245 109,259 114,275 C112,277 110,278 109,279 C105,264 100,249 95,240 Z ' +
          'M114,281 C112,299 109,320 106,335 C105,324 104,311 106,297 C108,290 111,285 114,281 Z'
      ),
      calves: sym(
        'M87,378 C82,395 84,421 90,446 L93,445 C89,422 89,399 91,381 Z ' +
          'M108,376 C112,394 110,419 104,443 L101,442 C105,420 106,397 105,380 Z'
      ),
      shins: sym(
        'M94,377 C97,379 100,379 103,377 C103,402 101,426 98,448 L96,448 C93,426 92,402 94,377 Z'
      ),
    },
    back: {
      traps: sym(
        'M111,82 C105,89 99,95 92,99 C98,102 108,104 118,105 L118,84 Z ' +
          'M95,103 C103,106 111,108 118,109 L118,141 C109,133 101,119 95,103 Z ' +
          'M104,131 C109,137 114,143 118,146 L118,179 C112,167 107,150 104,131 Z'
      ),
      rearShoulders: sym(
        'M89,101 C77,102 69,108 68,118 C67,126 71,132 76,135 C82,130 87,119 90,108 Z ' +
          'M91,111 C89,120 85,130 81,137 C87,138 95,135 100,128 C97,122 94,116 91,111 Z'
      ),
      lats: sym(
        'M83,141 C89,141 97,138 102,133 C105,149 110,166 116,180 L113,184 C106,190 99,198 94,207 C89,189 85,165 83,141 Z'
      ),
      lowerBack: sym('M118,182 L118,220 L95,216 C97,204 105,191 118,182 Z'),
      triceps: sym(
        'M72,138 C66,148 64,164 66,181 C69,183 72,177 74,166 C76,155 76,144 72,138 Z ' +
          'M79,137 C78,150 76,165 72,182 C77,183 82,175 84,161 C86,150 84,140 79,137 Z ' +
          'M69,181 C71,179 74,179 76,181 C75,186 73,188 71,188 C69,187 69,184 69,181 Z'
      ),
      forearms: sym(
        'M66,190 C61,203 58,221 54,245 L56.5,246 C60,226 64,209 68,194 Z ' +
          'M71,192 C67,207 62,227 58,246 L60,246 C64,228 69,211 73,196 Z ' +
          'M76,195 C72,210 66,228 61.5,246 L63.5,246 C68,229 73,213 77,199 Z'
      ),
      glutes: sym(
        'M88,217 C96,221 106,223 116,224 L116,232 C102,232 90,230 81,226 C83,223 85,220 88,217 Z ' +
          'M79,230 C92,234 105,235 118,235 L118,283 C99,289 77,285 73,264 C72,250 75,239 79,230 Z'
      ),
      hamstrings: sym(
        'M78,281 C83,285 90,287 95,287 C95,308 93,330 89,348 C85,347 82,342 80,333 C76,314 76,296 78,281 Z ' +
          'M98,288 C103,288 108,287 112,285 C110,307 107,329 103,348 C99,348 96,345 95,340 C97,322 98,305 98,288 Z'
      ),
      adductors: sym('M114,285 C113,301 110,319 107,335 C106,324 107,308 110,295 Z'),
      calves: sym(
        'M88,369 C82,384 84,406 90,423 C94,422 96,414 97,401 C97,387 95,375 88,369 Z ' +
          'M107,368 C113,383 111,406 105,424 C101,422 99,414 99,401 C99,387 101,375 107,368 Z ' +
          'M93,425 C96,427 100,427 102,425 C101,435 100,444 99,450 L96,450 C95,444 94,435 93,425 Z'
      ),
    },
  };
}

export const ANATOMY_MODELS: Record<BodyGender, AnatomyModel> = {
  male: buildMaleAnatomy(),
  female: buildFemaleAnatomy(),
};
