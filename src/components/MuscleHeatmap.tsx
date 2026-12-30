import React, { useState, useEffect } from 'react';
import { WorkoutExerciseWithDetails, BodyGender } from '../types/workout';
import { getUserSettings } from '../db/storage';

type AnatomicalMuscle =
  | 'chest'
  | 'frontShoulders'
  | 'rearShoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'traps'
  | 'lats'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves';

interface MuscleGroupSummary {
  id: string;
  label: string;
  effectiveSets: number;
  directSets: number;
  percentage: number;
  intensity: number; // 0 to 1
}

const MUSCLE_LABELS: Record<AnatomicalMuscle, string> = {
  chest: 'Chest',
  frontShoulders: 'Shoulders (Front/Side)',
  rearShoulders: 'Rear Delts',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  abs: 'Core & Abs',
  traps: 'Traps & Upper Back',
  lats: 'Lats & Back',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
};

function getExerciseMuscleWeights(
  name: string,
  category: string
): Partial<Record<AnatomicalMuscle, number>> {
  const n = name.toLowerCase();
  const cat = category.toLowerCase();

  // Specific exercise matching for high anatomical accuracy
  if (n.includes('deadlift') && (n.includes('romanian') || n.includes('rdl'))) {
    return { hamstrings: 1.0, glutes: 0.85, lats: 0.4, forearms: 0.35 };
  }
  if (n.includes('deadlift')) {
    return { lats: 1.0, hamstrings: 0.8, glutes: 0.8, traps: 0.65, quads: 0.4, forearms: 0.5 };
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
    return { lats: 1.0, traps: 0.75, rearShoulders: 0.5, biceps: 0.45, forearms: 0.35 };
  }
  if (n.includes('back extension') || n.includes('hyperextension')) {
    return { lats: 0.9, glutes: 0.7, hamstrings: 0.6 };
  }
  if (n.includes('face pull') || n.includes('rear delt') || n.includes('reverse pec')) {
    return { rearShoulders: 1.0, traps: 0.65 };
  }
  if (n.includes('lateral raise')) {
    return { frontShoulders: 1.0, traps: 0.25 };
  }
  if (n.includes('shoulder press') || n.includes('overhead press') || n.includes('ohp')) {
    return { frontShoulders: 1.0, triceps: 0.55, traps: 0.35 };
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
  if (n.includes('calf') || n.includes('calves')) {
    return { calves: 1.0 };
  }
  if (n.includes('hip thrust') || n.includes('glute')) {
    return { glutes: 1.0, hamstrings: 0.45 };
  }
  if (n.includes('squat') || n.includes('leg press') || n.includes('lunge')) {
    return { quads: 1.0, glutes: 0.75, hamstrings: 0.45, calves: 0.2, abs: 0.25 };
  }

  // Category fallback
  if (cat === 'chest') {
    return { chest: 1.0, frontShoulders: 0.35, triceps: 0.35 };
  }
  if (cat === 'back') {
    return { lats: 1.0, traps: 0.6, rearShoulders: 0.35, biceps: 0.4, forearms: 0.3 };
  }
  if (cat === 'legs') {
    return { quads: 1.0, hamstrings: 0.7, glutes: 0.7, calves: 0.4 };
  }
  if (cat === 'shoulders') {
    return { frontShoulders: 1.0, rearShoulders: 0.6, triceps: 0.3, traps: 0.3 };
  }
  if (cat === 'arms') {
    return { biceps: 1.0, triceps: 1.0, forearms: 0.4 };
  }
  if (cat === 'core') {
    return { abs: 1.0 };
  }
  if (cat === 'full body') {
    return { chest: 0.7, lats: 0.7, quads: 0.7, hamstrings: 0.6, glutes: 0.6, frontShoulders: 0.6, abs: 0.6 };
  }

  return {};
}

function getMuscleFill(intensity: number): string {
  if (intensity <= 0.02) return '#1F2330';
  if (intensity < 0.3) return 'rgba(16, 185, 129, 0.32)';
  if (intensity < 0.6) return 'rgba(16, 185, 129, 0.62)';
  if (intensity < 0.85) return '#10B981';
  return '#34D399';
}

function getMuscleStroke(intensity: number): string {
  if (intensity <= 0.02) return '#2D3345';
  if (intensity < 0.3) return 'rgba(16, 185, 129, 0.55)';
  if (intensity < 0.6) return '#10B981';
  return '#6EE7B7';
}

interface MuscleHeatmapProps {
  exercises?: WorkoutExerciseWithDetails[];
  compact?: boolean;
}

export const MuscleHeatmap: React.FC<MuscleHeatmapProps> = ({ exercises = [], compact = false }) => {
  const [gender, setGender] = useState<BodyGender>(() => getUserSettings().gender);

  useEffect(() => {
    const handleSettingsChange = () => {
      setGender(getUserSettings().gender);
    };
    window.addEventListener('gym_settings_updated', handleSettingsChange);
    return () => window.removeEventListener('gym_settings_updated', handleSettingsChange);
  }, []);

  const scores: Record<AnatomicalMuscle, number> = {
    chest: 0,
    frontShoulders: 0,
    rearShoulders: 0,
    biceps: 0,
    triceps: 0,
    forearms: 0,
    abs: 0,
    traps: 0,
    lats: 0,
    quads: 0,
    hamstrings: 0,
    glutes: 0,
    calves: 0,
  };

  const directSetsMap: Record<AnatomicalMuscle, number> = { ...scores };

  exercises.forEach((we) => {
    const validSets = we.sets.filter((s) => s.isCompleted || s.reps > 0);
    const setCount = validSets.length;
    if (setCount === 0) return;

    const weights = getExerciseMuscleWeights(we.exercise.name, we.exercise.category);
    (Object.keys(weights) as AnatomicalMuscle[]).forEach((muscle) => {
      const w = weights[muscle] ?? 0;
      scores[muscle] += setCount * w;
      if (w >= 0.7) {
        directSetsMap[muscle] += setCount;
      }
    });
  });

  const maxScore = Math.max(...Object.values(scores), 1);
  const totalEffectiveSets = Object.values(scores).reduce((a, b) => a + b, 0);

  // Normalize intensity: considers both relative dominance in workout and absolute set count (e.g. 6+ effective sets is high)
  const getIntensity = (muscle: AnatomicalMuscle): number => {
    const s = scores[muscle];
    if (s <= 0) return 0;
    const relative = s / maxScore;
    const absolute = Math.min(1, s / 6);
    return Math.min(1, relative * 0.65 + absolute * 0.35);
  };

  const trainedList: MuscleGroupSummary[] = (Object.keys(scores) as AnatomicalMuscle[])
    .filter((m) => scores[m] > 0)
    .map((m) => ({
      id: m,
      label: MUSCLE_LABELS[m],
      effectiveSets: Math.round(scores[m] * 10) / 10,
      directSets: directSetsMap[m],
      percentage: totalEffectiveSets > 0 ? Math.round((scores[m] / totalEffectiveSets) * 100) : 0,
      intensity: getIntensity(m),
    }))
    .sort((a, b) => b.effectiveSets - a.effectiveSets);

  const isFemale = gender === 'female';

  return (
    <div
      className="card"
      style={{
        margin: 0,
        padding: compact ? '12px' : '16px',
        backgroundColor: '#16181F',
        border: '1px solid #232733',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px',
        }}
      >
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#F3F4F6', margin: 0 }}>
            Trained Muscle Groups
          </h4>
          <span style={{ fontSize: '11px', color: '#6B7280' }}>
            Front & Back activation ({isFemale ? 'Female' : 'Male'} model)
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', color: '#9CA3AF' }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '2px',
              backgroundColor: 'rgba(16, 185, 129, 0.32)',
              display: 'inline-block',
            }}
          />
          <span>Low</span>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '2px',
              backgroundColor: '#10B981',
              display: 'inline-block',
              marginLeft: '4px',
            }}
          />
          <span>High</span>
        </div>
      </div>

      {/* Front & Back Silhouettes */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          backgroundColor: '#111318',
          borderRadius: '12px',
          padding: compact ? '10px 6px' : '14px 8px',
          border: '1px solid #1E222D',
        }}
      >
        {/* FRONT VIEW */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              color: '#9CA3AF',
              letterSpacing: '0.8px',
              marginBottom: '6px',
            }}
          >
            FRONT
          </span>
          <svg
            viewBox="0 0 140 270"
            style={{ width: '100%', maxWidth: compact ? '115px' : '135px', height: 'auto' }}
          >
            {/* Head & Neck Base */}
            <ellipse cx="70" cy="22" rx={isFemale ? '12.5' : '13.5'} ry="16" fill="#1A1D27" stroke="#2D3345" strokeWidth="1.3" />
            <path d="M64,37 L64,46 L76,46 L76,37 Z" fill="#1A1D27" stroke="#2D3345" strokeWidth="1.2" />

            {/* Traps (Front Upper) */}
            <path
              d={
                isFemale
                  ? 'M52,47 L64,43 L64,48 L52,50 Z M88,47 L76,43 L76,48 L88,50 Z'
                  : 'M47,47 L64,41 L64,48 L47,51 Z M93,47 L76,41 L76,48 L93,51 Z'
              }
              fill={getMuscleFill(getIntensity('traps'))}
              stroke={getMuscleStroke(getIntensity('traps'))}
              strokeWidth="1.2"
            />

            {/* Front Shoulders (Deltoids) */}
            <path
              d={
                isFemale
                  ? 'M49,49 C41,51 38,59 40,68 C43,70 48,66 51,58 Z M91,49 C99,51 102,59 100,68 C97,70 92,66 89,58 Z'
                  : 'M46,48 C36,50 33,60 35,71 C39,73 45,69 49,59 Z M94,48 C104,50 107,60 105,71 C101,73 95,69 91,59 Z'
              }
              fill={getMuscleFill(getIntensity('frontShoulders'))}
              stroke={getMuscleStroke(getIntensity('frontShoulders'))}
              strokeWidth="1.3"
            />

            {/* Chest (Pectorals) */}
            <path
              d={
                isFemale
                  ? 'M51,50 L69,50 L69,73 C61,76 52,73 50,63 Z M89,50 L71,50 L71,73 C79,76 88,73 90,63 Z'
                  : 'M49,49 L69,49 L69,74 C59,76 49,73 47,62 Z M91,49 L71,49 L71,74 C81,76 91,73 93,62 Z'
              }
              fill={getMuscleFill(getIntensity('chest'))}
              stroke={getMuscleStroke(getIntensity('chest'))}
              strokeWidth="1.3"
            />

            {/* Abs & Core */}
            <path
              d={
                isFemale
                  ? 'M54,75 L86,75 L82,122 L58,122 Z'
                  : 'M51,76 L89,76 L85,124 L55,124 Z'
              }
              fill={getMuscleFill(getIntensity('abs'))}
              stroke={getMuscleStroke(getIntensity('abs'))}
              strokeWidth="1.3"
            />
            {/* Ab definition lines */}
            <line x1="70" y1="76" x2="70" y2="121" stroke="#111318" strokeWidth="1.1" opacity="0.55" />
            <line x1="56" y1="90" x2="84" y2="90" stroke="#111318" strokeWidth="1" opacity="0.45" />
            <line x1="56" y1="104" x2="84" y2="104" stroke="#111318" strokeWidth="1" opacity="0.45" />

            {/* Biceps */}
            <path
              d={
                isFemale
                  ? 'M39,70 C35,78 34,88 37,96 C41,97 45,95 47,87 C48,79 45,72 39,70 Z M101,70 C105,78 106,88 103,96 C99,97 95,95 93,87 C92,79 95,72 101,70 Z'
                  : 'M35,72 C30,80 29,92 33,100 C38,101 43,99 45,89 C46,80 43,74 35,72 Z M105,72 C110,80 111,92 107,100 C102,101 97,99 95,89 C94,80 97,74 105,72 Z'
              }
              fill={getMuscleFill(getIntensity('biceps'))}
              stroke={getMuscleStroke(getIntensity('biceps'))}
              strokeWidth="1.3"
            />

            {/* Forearms (Front) */}
            <path
              d={
                isFemale
                  ? 'M35,98 C31,107 28,119 27,128 L33,130 C37,122 41,111 44,98 Z M105,98 C109,107 112,119 113,128 L107,130 C103,122 99,111 96,98 Z'
                  : 'M32,102 C27,111 24,123 23,133 L30,135 C35,126 40,114 43,101 Z M108,102 C113,111 116,123 117,133 L110,135 C105,126 100,114 97,101 Z'
              }
              fill={getMuscleFill(getIntensity('forearms'))}
              stroke={getMuscleStroke(getIntensity('forearms'))}
              strokeWidth="1.2"
            />

            {/* Hands */}
            <circle cx={isFemale ? '28' : '25'} cy="136" r="4.5" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />
            <circle cx={isFemale ? '112' : '115'} cy="136" r="4.5" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />

            {/* Pelvis / Hip connector */}
            <path
              d={
                isFemale
                  ? 'M52,123 L88,123 L93,136 L70,142 L47,136 Z'
                  : 'M54,125 L86,125 L89,137 L70,143 L51,137 Z'
              }
              fill="#1A1D27"
              stroke="#2D3345"
              strokeWidth="1.1"
            />

            {/* Quads (Left & Right Thighs) */}
            <path
              d={
                isFemale
                  ? 'M46,137 L68,142 L65,196 L49,196 C43,178 42,155 46,137 Z M94,137 L72,142 L75,196 L91,196 C97,178 98,155 94,137 Z'
                  : 'M49,138 L68,143 L65,197 L47,197 C42,178 43,156 49,138 Z M91,138 L72,143 L75,197 L93,197 C98,178 97,156 91,138 Z'
              }
              fill={getMuscleFill(getIntensity('quads'))}
              stroke={getMuscleStroke(getIntensity('quads'))}
              strokeWidth="1.3"
            />

            {/* Knees */}
            <rect x="49" y="198" width="15" height="9" rx="3" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />
            <rect x="76" y="198" width="15" height="9" rx="3" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />

            {/* Calves (Front Shins/Gastrocnemius sweep) */}
            <path
              d="M48,209 C44,222 46,238 51,252 L61,252 C64,238 65,222 63,209 Z M92,209 C96,222 94,238 89,252 L79,252 C76,238 75,222 77,209 Z"
              fill={getMuscleFill(getIntensity('calves'))}
              stroke={getMuscleStroke(getIntensity('calves'))}
              strokeWidth="1.2"
            />

            {/* Feet */}
            <ellipse cx="55" cy="258" rx="7" ry="4" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />
            <ellipse cx="85" cy="258" rx="7" ry="4" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />
          </svg>
        </div>

        {/* BACK VIEW */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              color: '#9CA3AF',
              letterSpacing: '0.8px',
              marginBottom: '6px',
            }}
          >
            BACK
          </span>
          <svg
            viewBox="0 0 140 270"
            style={{ width: '100%', maxWidth: compact ? '115px' : '135px', height: 'auto' }}
          >
            {/* Head & Neck Base */}
            <ellipse cx="70" cy="22" rx={isFemale ? '12.5' : '13.5'} ry="16" fill="#1A1D27" stroke="#2D3345" strokeWidth="1.3" />
            <path d="M64,37 L64,45 L76,45 L76,37 Z" fill="#1A1D27" stroke="#2D3345" strokeWidth="1.2" />

            {/* Traps & Upper Back Diamond */}
            <path
              d={
                isFemale
                  ? 'M52,47 L70,42 L88,47 L70,74 Z'
                  : 'M46,47 L70,41 L94,47 L70,78 Z'
              }
              fill={getMuscleFill(getIntensity('traps'))}
              stroke={getMuscleStroke(getIntensity('traps'))}
              strokeWidth="1.3"
            />

            {/* Rear Shoulders (Posterior Deltoids) */}
            <path
              d={
                isFemale
                  ? 'M49,48 C41,51 38,59 40,68 C44,69 50,64 53,55 Z M91,48 C99,51 102,59 100,68 C96,69 90,64 87,55 Z'
                  : 'M45,48 C36,50 33,60 35,70 C40,72 47,66 51,56 Z M95,48 C104,50 107,60 105,70 C100,72 93,66 89,56 Z'
              }
              fill={getMuscleFill(getIntensity('rearShoulders'))}
              stroke={getMuscleStroke(getIntensity('rearShoulders'))}
              strokeWidth="1.3"
            />

            {/* Lats & Mid/Lower Back */}
            <path
              d={
                isFemale
                  ? 'M52,58 L69,75 L69,120 L57,120 C53,102 49,78 52,58 Z M88,58 L71,75 L71,120 L83,120 C87,102 91,78 88,58 Z'
                  : 'M48,57 L69,78 L69,122 L54,122 C49,102 44,79 48,57 Z M92,57 L71,78 L71,122 L86,122 C91,102 96,79 92,57 Z'
              }
              fill={getMuscleFill(getIntensity('lats'))}
              stroke={getMuscleStroke(getIntensity('lats'))}
              strokeWidth="1.3"
            />

            {/* Triceps */}
            <path
              d={
                isFemale
                  ? 'M39,70 C35,78 34,88 37,96 C41,97 45,95 47,87 C48,79 45,72 39,70 Z M101,70 C105,78 106,88 103,96 C99,97 95,95 93,87 C92,79 95,72 101,70 Z'
                  : 'M35,72 C30,80 29,92 33,100 C38,101 43,99 45,89 C46,80 43,74 35,72 Z M105,72 C110,80 111,92 107,100 C102,101 97,99 95,89 C94,80 97,74 105,72 Z'
              }
              fill={getMuscleFill(getIntensity('triceps'))}
              stroke={getMuscleStroke(getIntensity('triceps'))}
              strokeWidth="1.3"
            />

            {/* Forearms (Back) */}
            <path
              d={
                isFemale
                  ? 'M35,98 C31,107 28,119 27,128 L33,130 C37,122 41,111 44,98 Z M105,98 C109,107 112,119 113,128 L107,130 C103,122 99,111 96,98 Z'
                  : 'M32,102 C27,111 24,123 23,133 L30,135 C35,126 40,114 43,101 Z M108,102 C113,111 116,123 117,133 L110,135 C105,126 100,114 97,101 Z'
              }
              fill={getMuscleFill(getIntensity('forearms'))}
              stroke={getMuscleStroke(getIntensity('forearms'))}
              strokeWidth="1.2"
            />

            {/* Hands */}
            <circle cx={isFemale ? '28' : '25'} cy="136" r="4.5" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />
            <circle cx={isFemale ? '112' : '115'} cy="136" r="4.5" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />

            {/* Glutes */}
            <path
              d={
                isFemale
                  ? 'M55,121 L69,121 L69,149 C57,151 44,145 45,133 C46,126 51,122 55,121 Z M85,121 L71,121 L71,149 C83,151 96,145 95,133 C94,126 89,122 85,121 Z'
                  : 'M53,123 L69,123 L69,148 C58,149 48,144 48,134 C49,127 51,124 53,123 Z M87,123 L71,123 L71,148 C82,149 92,144 92,134 C91,127 89,124 87,123 Z'
              }
              fill={getMuscleFill(getIntensity('glutes'))}
              stroke={getMuscleStroke(getIntensity('glutes'))}
              strokeWidth="1.3"
            />

            {/* Hamstrings */}
            <path
              d={
                isFemale
                  ? 'M46,150 L68,150 L65,198 L49,198 C44,182 44,164 46,150 Z M94,150 L72,150 L75,198 L91,198 C96,182 96,164 94,150 Z'
                  : 'M48,149 L68,149 L65,198 L47,198 C44,182 45,164 48,149 Z M92,149 L72,149 L75,198 L93,198 C96,182 95,164 92,149 Z'
              }
              fill={getMuscleFill(getIntensity('hamstrings'))}
              stroke={getMuscleStroke(getIntensity('hamstrings'))}
              strokeWidth="1.3"
            />

            {/* Calves (Back Gastrocnemius) */}
            <path
              d="M48,202 C43,217 45,235 51,252 L61,252 C65,235 66,217 63,202 Z M92,202 C97,217 95,235 89,252 L79,252 C75,235 74,217 77,202 Z"
              fill={getMuscleFill(getIntensity('calves'))}
              stroke={getMuscleStroke(getIntensity('calves'))}
              strokeWidth="1.3"
            />

            {/* Feet */}
            <ellipse cx="55" cy="258" rx="7" ry="4" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />
            <ellipse cx="85" cy="258" rx="7" ry="4" fill="#1A1D27" stroke="#2D3345" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {/* Muscle Breakdown Progress Bars */}
      {trainedList.length > 0 ? (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {trainedList.slice(0, compact ? 5 : 8).map((m) => (
            <div key={m.id}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  marginBottom: '4px',
                }}
              >
                <span style={{ fontWeight: 700, color: '#F3F4F6' }}>{m.label}</span>
                <span style={{ color: '#9CA3AF', fontWeight: 600 }}>
                  {m.directSets > 0 ? `${m.directSets} sets` : `${m.effectiveSets} eff. sets`} •{' '}
                  <strong style={{ color: '#10B981' }}>{m.percentage}%</strong>
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#1F2330',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.max(8, Math.round(m.intensity * 100))}%`,
                    height: '100%',
                    backgroundColor: getMuscleFill(m.intensity),
                    borderRadius: '999px',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            fontSize: '12px',
            color: '#6B7280',
            marginTop: '10px',
          }}
        >
          Complete sets to see muscle activation breakdown.
        </div>
      )}
    </div>
  );
};
