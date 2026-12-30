import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { BodyGender } from '../types/workout';
import { getUserSettings, saveUserSettings } from '../db/storage';
import {
  AnatomicalMuscle,
  MUSCLE_LABELS,
  INACTIVE_FILL,
  STRUCTURAL_FILL,
  HEAD_FILL,
  HAIR_FILL,
  ANATOMY_MODELS,
} from '../constants/muscleAnatomy';

interface MuscleFilterMapProps {
  selectedMuscle: AnatomicalMuscle | null;
  onSelectMuscle: (muscle: AnatomicalMuscle | null) => void;
  matchCount: number;
}

const SELECTED_FILL = '#1FD195';

export const MuscleFilterMap: React.FC<MuscleFilterMapProps> = ({
  selectedMuscle,
  onSelectMuscle,
  matchCount,
}) => {
  const [gender, setGender] = useState<BodyGender>(() => getUserSettings().gender);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    const handleSettingsChange = () => {
      setGender(getUserSettings().gender);
    };
    window.addEventListener('gym_settings_updated', handleSettingsChange);
    return () => window.removeEventListener('gym_settings_updated', handleSettingsChange);
  }, []);

  const handleToggleGender = (nextGender: BodyGender) => {
    saveUserSettings({ gender: nextGender });
    setGender(nextGender);
  };

  const anatomy = ANATOMY_MODELS[gender];
  const exerciseWord = matchCount === 1 ? 'exercise' : 'exercises';

  const renderMuscle = (muscle: AnatomicalMuscle, d: string, keySuffix = '') => {
    const isSelected = selectedMuscle === muscle;
    const isDimmed = selectedMuscle !== null && !isSelected;

    return (
      <path
        key={`${muscle}${keySuffix}`}
        d={d}
        fill={isSelected ? SELECTED_FILL : INACTIVE_FILL}
        opacity={isDimmed ? 0.45 : 1}
        style={{
          cursor: 'pointer',
          transition: 'opacity 0.18s ease, fill 0.18s ease',
        }}
        onClick={() => onSelectMuscle(isSelected ? null : muscle)}
      >
        <title>{MUSCLE_LABELS[muscle]}</title>
      </path>
    );
  };

  return (
    <div
      className="card"
      style={{
        margin: '0 0 12px 0',
        padding: '12px',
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
        }}
      >
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            margin: 0,
            cursor: 'pointer',
            textAlign: 'left',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '13px',
              fontWeight: 800,
              color: '#F3F4F6',
            }}
          >
            Filter by Muscle
            {isExpanded ? (
              <ChevronUp size={16} color="#9CA3AF" />
            ) : (
              <ChevronDown size={16} color="#9CA3AF" />
            )}
          </span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: selectedMuscle ? 700 : 400,
              color: selectedMuscle ? '#1FD195' : '#6B7280',
            }}
          >
            {selectedMuscle
              ? `${MUSCLE_LABELS[selectedMuscle]} • ${matchCount} ${exerciseWord}`
              : 'Tap a muscle to filter exercises'}
          </span>
        </button>

        {selectedMuscle && !isExpanded ? (
          <button
            type="button"
            onClick={() => onSelectMuscle(null)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '5px 8px',
              borderRadius: '8px',
              border: '1px solid #232733',
              backgroundColor: '#111318',
              color: '#9CA3AF',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={12} />
            Clear
          </button>
        ) : null}

        {isExpanded && (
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
        )}
      </div>

      {/* Expanded Body Map */}
      {isExpanded && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              marginTop: '10px',
              background:
                'radial-gradient(circle at 50% 38%, rgba(16, 185, 129, 0.09) 0%, #0C0E14 72%)',
              borderRadius: '12px',
              padding: '10px 4px',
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
                style={{ width: '100%', maxWidth: '140px', height: 'auto', display: 'block' }}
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
                style={{ width: '100%', maxWidth: '140px', height: 'auto', display: 'block' }}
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

          {/* Active Selection Bar */}
          {selectedMuscle && (
            <div
              style={{
                marginTop: '10px',
                padding: '8px 12px',
                borderRadius: '10px',
                backgroundColor: '#111318',
                border: '1px solid #1FD195',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                fontSize: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span
                  style={{
                    width: '9px',
                    height: '9px',
                    borderRadius: '50%',
                    backgroundColor: SELECTED_FILL,
                    flexShrink: 0,
                  }}
                />
                <strong style={{ color: '#F3F4F6' }}>{MUSCLE_LABELS[selectedMuscle]}</strong>
                <span style={{ color: '#9CA3AF', fontWeight: 600 }}>
                  {matchCount} {exerciseWord}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectMuscle(null)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  color: '#D1D5DB',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <X size={12} />
                Clear
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
