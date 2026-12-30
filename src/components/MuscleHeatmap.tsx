import React, { useState, useEffect } from 'react';
import { WorkoutExerciseWithDetails, BodyGender } from '../types/workout';
import { getUserSettings, saveUserSettings } from '../db/storage';
import {
  AnatomicalMuscle,
  MUSCLE_LABELS,
  getExerciseMuscleWeights,
  INACTIVE_FILL,
  STRUCTURAL_FILL,
  HEAD_FILL,
  HAIR_FILL,
  ANATOMY_MODELS,
} from '../constants/muscleAnatomy';

export type { AnatomicalMuscle };

interface MuscleGroupSummary {
  id: AnatomicalMuscle;
  label: string;
  effectiveSets: number;
  directSets: number;
  percentage: number;
  intensity: number; // 0 to 1
  color: string;
  level: 'Light' | 'Moderate' | 'High' | 'Peak';
}

// Boosted Mono Emerald Pro: deep dark emerald-teal -> saturated emerald -> vivid emerald -> rich electric emerald
const HEAT_STOPS: { t: number; rgb: [number, number, number] }[] = [
  { t: 0.0, rgb: [11, 63, 59] },   // #0B3F3B Deep Dark Emerald-Teal (Light)
  { t: 0.36, rgb: [6, 122, 90] },  // #067A5A Deep Saturated Emerald (Moderate)
  { t: 0.70, rgb: [12, 168, 116] }, // #0CA874 Vivid Emerald (High)
  { t: 1.0, rgb: [31, 209, 149] }, // #1FD195 Rich Electric Emerald (Peak)
];

function interpolateHeatColor(intensity: number): string {
  const clamped = Math.max(0, Math.min(1, intensity));
  for (let i = 0; i < HEAT_STOPS.length - 1; i++) {
    const a = HEAT_STOPS[i];
    const b = HEAT_STOPS[i + 1];
    if (clamped >= a.t && clamped <= b.t) {
      const localT = (clamped - a.t) / (b.t - a.t || 1);
      const r = Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * localT);
      const g = Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * localT);
      const bl = Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * localT);
      return `rgb(${r}, ${g}, ${bl})`;
    }
  }
  return 'rgb(31, 209, 149)';
}

function getHeatLevel(intensity: number): 'Light' | 'Moderate' | 'High' | 'Peak' {
  if (intensity < 0.30) return 'Light';
  if (intensity < 0.58) return 'Moderate';
  if (intensity < 0.84) return 'High';
  return 'Peak';
}

interface MuscleHeatmapProps {
  exercises?: WorkoutExerciseWithDetails[];
  compact?: boolean;
}

export const MuscleHeatmap: React.FC<MuscleHeatmapProps> = ({ exercises = [], compact = false }) => {
  const [gender, setGender] = useState<BodyGender>(() => getUserSettings().gender);
  const [selectedMuscle, setSelectedMuscle] = useState<AnatomicalMuscle | null>(null);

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
    traps: 0,
    lats: 0,
    lowerBack: 0,
    biceps: 0,
    triceps: 0,
    forearms: 0,
    abs: 0,
    obliques: 0,
    quads: 0,
    adductors: 0,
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

  const activeScores = Object.values(scores).filter((v) => v > 0);
  const maxScore = Math.max(...activeScores, 1);
  const minActiveScore = activeScores.length > 1 ? Math.min(...activeScores) : 0;
  const totalEffectiveSets = Object.values(scores).reduce((a, b) => a + b, 0);

  // Spread trained muscles cleanly across the full Mono Emerald Pro spectrum
  const getIntensity = (muscle: AnatomicalMuscle): number => {
    const s = scores[muscle];
    if (s <= 0) return 0;
    const span = maxScore - minActiveScore;
    const spread = span > 0.25 ? (s - minActiveScore) / span : s / maxScore;
    const absolute = Math.min(1, s / 6.5);
    return Math.max(0.02, Math.min(1, spread * 0.72 + absolute * 0.28));
  };

  const trainedList: MuscleGroupSummary[] = (Object.keys(scores) as AnatomicalMuscle[])
    .filter((m) => scores[m] > 0)
    .map((m) => {
      const intensity = getIntensity(m);
      return {
        id: m,
        label: MUSCLE_LABELS[m],
        effectiveSets: Math.round(scores[m] * 10) / 10,
        directSets: directSetsMap[m],
        percentage: totalEffectiveSets > 0 ? Math.round((scores[m] / totalEffectiveSets) * 100) : 0,
        intensity,
        color: interpolateHeatColor(intensity),
        level: getHeatLevel(intensity),
      };
    })
    .sort((a, b) => b.effectiveSets - a.effectiveSets);

  const anatomy = ANATOMY_MODELS[gender];
  const selectedInfo = selectedMuscle
    ? trainedList.find((m) => m.id === selectedMuscle) ?? null
    : null;

  const handleToggleGender = (nextGender: BodyGender) => {
    saveUserSettings({ gender: nextGender });
    setGender(nextGender);
  };

  const renderMuscle = (muscle: AnatomicalMuscle, d: string, keySuffix = '') => {
    const intensity = getIntensity(muscle);
    const active = intensity > 0;
    const fill = active ? interpolateHeatColor(intensity) : INACTIVE_FILL;
    const isFocused = selectedMuscle === muscle;
    const isDimmed = selectedMuscle !== null && !isFocused && active;

    return (
      <path
        key={`${muscle}${keySuffix}`}
        d={d}
        fill={fill}
        opacity={isDimmed ? 0.25 : 1}
        style={{
          cursor: 'pointer',
          transition: 'opacity 0.18s ease, fill 0.25s ease, filter 0.18s ease',
          filter: isFocused ? 'brightness(1.15)' : undefined,
        }}
        onClick={() => setSelectedMuscle((prev) => (prev === muscle ? null : muscle))}
      >
        <title>
          {MUSCLE_LABELS[muscle]}
          {scores[muscle] > 0 ? `: ${Math.round(scores[muscle] * 10) / 10} eff. sets` : ': Not trained'}
        </title>
      </path>
    );
  };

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
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '10px',
        }}
      >
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#F3F4F6', margin: 0 }}>
            Muscle Activation Map
          </h4>
          <span style={{ fontSize: '11px', color: '#6B7280' }}>
            Tap any muscle to inspect load
          </span>
        </div>

        {/* Inline Male / Female toggle */}
        <div
          style={{
            display: 'inline-flex',
            backgroundColor: '#111318',
            border: '1px solid #232733',
            borderRadius: '8px',
            padding: '2px',
            gap: '2px',
            flexShrink: 0,
          }}
        >
          {(['male', 'female'] as BodyGender[]).map((g) => {
            const active = gender === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => handleToggleGender(g)}
                style={{
                  border: 'none',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '10px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  backgroundColor: active ? '#10B981' : 'transparent',
                  color: active ? '#0D0E12' : '#9CA3AF',
                  transition: 'all 0.15s',
                }}
              >
                {g === 'male' ? 'Male' : 'Female'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Smooth Continuous Heat Gradient Legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          backgroundColor: '#111318',
          border: '1px solid #1E222D',
          borderRadius: '8px',
          padding: '6px 10px',
          marginBottom: '10px',
          fontSize: '10px',
          fontWeight: 700,
          color: '#9CA3AF',
        }}
      >
        <span style={{ color: '#6B7280', letterSpacing: '0.4px' }}>LOW</span>
        <div
          style={{
            flex: 1,
            height: '7px',
            borderRadius: '999px',
            background:
              'linear-gradient(90deg, #1C212E 0%, #0B3F3B 18%, #067A5A 46%, #0CA874 74%, #1FD195 100%)',
          }}
        />
        <span style={{ color: '#1FD195', letterSpacing: '0.4px' }}>PEAK</span>
      </div>

      {/* Front & Back Detailed Anatomical Diagrams */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '6px',
          background: 'radial-gradient(circle at 50% 38%, rgba(16, 185, 129, 0.09) 0%, #0C0E14 72%)',
          borderRadius: '12px',
          padding: compact ? '10px 4px' : '14px 6px',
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
              letterSpacing: '1px',
              marginBottom: '4px',
            }}
          >
            FRONT
          </span>
          <svg
            viewBox="0 0 240 500"
            style={{ width: '100%', maxWidth: compact ? '145px' : '176px', height: 'auto', display: 'block' }}
          >
            <path d={anatomy.ears} fill={STRUCTURAL_FILL} />
            <path d={anatomy.headFace} fill={HEAD_FILL} />
            <path d={anatomy.headHairFront} fill={HAIR_FILL} />
            <path d={anatomy.neckFront} fill={STRUCTURAL_FILL} />
            <path d={anatomy.clavicle} fill={STRUCTURAL_FILL} />
            <path d={anatomy.hands} fill={STRUCTURAL_FILL} />
            <path d={anatomy.kneesFront} fill={STRUCTURAL_FILL} />
            <path d={anatomy.front.shins} fill={STRUCTURAL_FILL} />
            <path d={anatomy.anklesFeet} fill={STRUCTURAL_FILL} />

            {renderMuscle('traps', anatomy.front.traps)}
            {renderMuscle('frontShoulders', anatomy.front.frontShoulders)}
            {renderMuscle('chest', anatomy.front.chest)}
            {renderMuscle('abs', anatomy.front.abs)}
            {renderMuscle('obliques', anatomy.front.obliques)}
            {renderMuscle('biceps', anatomy.front.biceps)}
            {renderMuscle('triceps', anatomy.front.tricepsPeek, '-peek')}
            {renderMuscle('forearms', anatomy.front.forearms)}
            {renderMuscle('quads', anatomy.front.quads)}
            {renderMuscle('adductors', anatomy.front.adductors)}
            {renderMuscle('calves', anatomy.front.calves)}
          </svg>
        </div>

        {/* BACK VIEW */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              color: '#9CA3AF',
              letterSpacing: '1px',
              marginBottom: '4px',
            }}
          >
            BACK
          </span>
          <svg
            viewBox="0 0 240 500"
            style={{ width: '100%', maxWidth: compact ? '145px' : '176px', height: 'auto', display: 'block' }}
          >
            <path d={anatomy.ears} fill={STRUCTURAL_FILL} />
            <path d={anatomy.headFace} fill={HEAD_FILL} />
            <path d={anatomy.headHairBack} fill={HAIR_FILL} />
            <path d={anatomy.neckBack} fill={STRUCTURAL_FILL} />
            <path d={anatomy.hands} fill={STRUCTURAL_FILL} />
            <path d={anatomy.kneesBack} fill={STRUCTURAL_FILL} />
            <path d={anatomy.anklesFeet} fill={STRUCTURAL_FILL} />

            {renderMuscle('traps', anatomy.back.traps)}
            {renderMuscle('rearShoulders', anatomy.back.rearShoulders)}
            {renderMuscle('lats', anatomy.back.lats)}
            {renderMuscle('lowerBack', anatomy.back.lowerBack)}
            {renderMuscle('triceps', anatomy.back.triceps)}
            {renderMuscle('forearms', anatomy.back.forearms)}
            {renderMuscle('glutes', anatomy.back.glutes)}
            {renderMuscle('hamstrings', anatomy.back.hamstrings)}
            {renderMuscle('adductors', anatomy.back.adductors)}
            {renderMuscle('calves', anatomy.back.calves)}
          </svg>
        </div>
      </div>

      {/* Selected Muscle Callout Pill */}
      {selectedMuscle && (
        <div
          onClick={() => setSelectedMuscle(null)}
          style={{
            marginTop: '10px',
            padding: '8px 12px',
            borderRadius: '10px',
            backgroundColor: '#111318',
            border: `1px solid ${selectedInfo ? selectedInfo.color : '#282C37'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: selectedInfo ? selectedInfo.color : INACTIVE_FILL,
                flexShrink: 0,
              }}
            />
            <strong style={{ color: '#F3F4F6' }}>{MUSCLE_LABELS[selectedMuscle]}</strong>
          </div>
          <span style={{ color: '#9CA3AF', fontWeight: 700 }}>
            {selectedInfo
              ? `${selectedInfo.directSets > 0 ? `${selectedInfo.directSets} sets` : `${selectedInfo.effectiveSets} eff.`} • ${selectedInfo.percentage}% (${selectedInfo.level})`
              : 'Not trained'}
          </span>
        </div>
      )}

      {/* Muscle Breakdown Progress Bars */}
      {trainedList.length > 0 ? (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {trainedList.slice(0, compact ? 5 : 8).map((m) => {
            const isSelected = selectedMuscle === m.id;
            return (
              <div
                key={m.id}
                onClick={() => setSelectedMuscle((prev) => (prev === m.id ? null : m.id))}
                style={{
                  cursor: 'pointer',
                  padding: '4px 6px',
                  margin: '0 -6px',
                  borderRadius: '8px',
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.04)' : 'transparent',
                  transition: 'background-color 0.15s',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#F3F4F6', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        backgroundColor: m.color,
                        display: 'inline-block',
                      }}
                    />
                    {m.label}
                  </span>
                  <span style={{ color: '#9CA3AF', fontWeight: 600 }}>
                    {m.directSets > 0 ? `${m.directSets} sets` : `${m.effectiveSets} eff.`} •{' '}
                    <strong style={{ color: m.color }}>{m.percentage}%</strong>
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
                      background: `linear-gradient(90deg, #0B3F3B 0%, ${m.color} 100%)`,
                      boxShadow: m.intensity >= 0.78 ? '0 0 6px rgba(16, 185, 129, 0.35)' : 'none',
                      borderRadius: '999px',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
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
