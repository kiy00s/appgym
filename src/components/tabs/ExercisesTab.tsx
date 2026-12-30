import React, { useState } from 'react';
import { Search, Plus, ChevronRight } from 'lucide-react';
import { getExercises } from '../../db/storage';
import { EXERCISE_CATEGORIES } from '../../constants/defaultExercises';
import { MuscleFilterMap } from '../MuscleFilterMap';
import { AnatomicalMuscle, getExerciseMuscleWeights } from '../../constants/muscleAnatomy';

interface ExercisesTabProps {
  onSelectExercise: (exerciseId: number) => void;
  onOpenCreateExercise: () => void;
}

export const ExercisesTab: React.FC<ExercisesTabProps> = ({
  onSelectExercise,
  onOpenCreateExercise,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMuscle, setSelectedMuscle] = useState<AnatomicalMuscle | null>(null);

  const handleSelectMuscle = (muscle: AnatomicalMuscle | null) => {
    setSelectedMuscle(muscle);
    if (muscle !== null) {
      setSelectedCategory('All');
    }
  };

  const baseExercises = getExercises({
    search,
    category: selectedMuscle ? 'All' : selectedCategory,
  });

  const displayedExercises = selectedMuscle
    ? baseExercises
        .map((exercise) => ({
          exercise,
          weight: getExerciseMuscleWeights(exercise.name, exercise.category)[selectedMuscle] ?? 0,
        }))
        .filter((item) => item.weight > 0)
        .sort((a, b) => b.weight - a.weight || a.exercise.name.localeCompare(b.exercise.name))
    : baseExercises.map((exercise) => ({ exercise, weight: 0 }));

  return (
    <div>
      {/* Search Bar & Add Button */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#16181F',
            border: '1px solid #232733',
            borderRadius: '10px',
            padding: '10px 12px',
            gap: '8px',
          }}
        >
          <Search size={18} color="#6B7280" />
          <input
            type="text"
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              background: 'none',
              border: 'none',
              outline: 'none',
              color: '#F3F4F6',
              fontSize: '14px',
              width: '100%',
            }}
          />
        </div>

        <button
          type="button"
          onClick={onOpenCreateExercise}
          className="btn-secondary"
          style={{ padding: '0 14px' }}
          title="Create New Exercise"
        >
          <Plus size={18} color="#10B981" />
        </button>
      </div>

      {/* Category Pills */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '8px',
          marginBottom: '12px',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {EXERCISE_CATEGORIES.map((cat) => {
          const isSelected = selectedMuscle === null && selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedMuscle(null);
              }}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: isSelected ? 800 : 600,
                backgroundColor: isSelected ? '#10B981' : '#16181F',
                color: isSelected ? '#0D0E12' : '#9CA3AF',
                border: isSelected ? '1px solid #10B981' : '1px solid #232733',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Interactive Muscle Filter Map */}
      <MuscleFilterMap
        selectedMuscle={selectedMuscle}
        onSelectMuscle={handleSelectMuscle}
        matchCount={displayedExercises.length}
      />

      {/* Exercises List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {displayedExercises.length === 0 ? (
          <div
            className="card"
            style={{
              margin: 0,
              padding: '24px 16px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '14px', color: '#9CA3AF', fontWeight: 600 }}>
              No exercises found for this filter.
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSearch('');
                setSelectedMuscle(null);
                setSelectedCategory('All');
              }}
              style={{ padding: '8px 16px', fontSize: '13px', fontWeight: 700 }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          displayedExercises.map(({ exercise: ex, weight }) => (
            <div
              key={ex.id}
              className="card"
              onClick={() => onSelectExercise(ex.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 16px',
                cursor: 'pointer',
                margin: 0,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '15px',
                    fontWeight: 800,
                    color: '#F3F4F6',
                    marginBottom: '4px',
                  }}
                >
                  {ex.name}
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {selectedMuscle !== null && (
                    <span
                      className="badge-pill"
                      style={
                        weight >= 0.7
                          ? {
                              backgroundColor: 'rgba(31, 209, 149, 0.16)',
                              color: '#1FD195',
                            }
                          : {
                              backgroundColor: 'rgba(12, 168, 116, 0.12)',
                              color: '#6EE7B7',
                            }
                      }
                    >
                      {weight >= 0.7 ? 'Primary' : 'Secondary'}
                    </span>
                  )}
                  <span className="badge-pill">{ex.category}</span>
                  <span className="badge-pill">{ex.equipment}</span>
                  {ex.isCustom && (
                    <span
                      className="badge-pill"
                      style={{
                        backgroundColor: 'rgba(16, 185, 129, 0.15)',
                        color: '#10B981',
                      }}
                    >
                      Custom
                    </span>
                  )}
                </div>
              </div>
              <ChevronRight size={18} color="#6B7280" />
            </div>
          ))
        )}
      </div>
    </div>
  );
};
