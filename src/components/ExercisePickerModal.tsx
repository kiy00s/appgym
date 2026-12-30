import React, { useState, useEffect } from 'react';
import { X, Search, Plus, Check } from 'lucide-react';
import { getExercises } from '../db/storage';
import { Exercise } from '../types/workout';
import { EXERCISE_CATEGORIES } from '../constants/defaultExercises';

interface ExercisePickerModalProps {
  isOpen: boolean;
  zIndex?: number;
  multiSelect?: boolean;
  selectedIds?: number[];
  onClose: () => void;
  onSelectExercise: (exerciseId: number) => void;
  onToggleExercise?: (exerciseId: number) => void;
  onOpenCreateNew: () => void;
}

export const ExercisePickerModal: React.FC<ExercisePickerModalProps> = ({
  isOpen,
  zIndex,
  multiSelect = true,
  selectedIds = [],
  onClose,
  onSelectExercise,
  onToggleExercise,
  onOpenCreateNew,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedCategory('All');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const exercises = getExercises({
    search,
    category: selectedCategory,
  });

  return (
    <div className="modal-overlay" style={{ zIndex: zIndex || 110 }}>
      <div className="modal-header">
        <button
          type="button"
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: '#F3F4F6', cursor: 'pointer' }}
        >
          <X size={24} />
        </button>
        <h2 style={{ fontSize: '17px', fontWeight: 800 }}>
          {multiSelect ? 'Select Exercises' : 'Select Exercise'}
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCreateNew();
            }}
            style={{
              background: 'none',
              border: 'none',
              color: multiSelect ? '#9CA3AF' : '#10B981',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Plus size={15} /> New
          </button>
          {multiSelect && (
            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: '#10B981',
                border: 'none',
                color: '#0D0E12',
                fontWeight: 800,
                fontSize: '13px',
                borderRadius: '8px',
                padding: '5px 10px',
                cursor: 'pointer',
              }}
            >
              Done ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Search Input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#16181F',
            border: '1px solid #232733',
            borderRadius: '10px',
            padding: '10px 12px',
            marginBottom: '12px',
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
              fontSize: '15px',
              width: '100%',
            }}
          />
        </div>

        {/* Categories scroll */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '10px',
            marginBottom: '10px',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {EXERCISE_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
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

        {/* Exercises List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', flex: 1 }}>
          {exercises.map((ex: Exercise) => {
            const isSelected = selectedIds.includes(ex.id);

            return (
              <div
                key={ex.id}
                onClick={() => {
                  if (multiSelect) {
                    if (onToggleExercise) {
                      onToggleExercise(ex.id);
                    } else {
                      onSelectExercise(ex.id);
                    }
                  } else {
                    onSelectExercise(ex.id);
                    onClose();
                  }
                }}
                style={{
                  backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.08)' : '#191C24',
                  border: isSelected ? '1.5px solid #10B981' : '1px solid #282C37',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s, border-color 0.15s',
                }}
              >
                <div style={{ flex: 1, marginRight: '12px' }}>
                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: isSelected ? '#10B981' : '#F3F4F6',
                      marginBottom: '4px',
                    }}
                  >
                    {ex.name}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="badge-pill">{ex.category}</span>
                    <span className="badge-pill">{ex.equipment}</span>
                    {ex.isCustom && (
                      <span
                        className="badge-pill"
                        style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#10B981' }}
                      >
                        Custom
                      </span>
                    )}
                    {isSelected && (
                      <span
                        className="badge-pill"
                        style={{
                          backgroundColor: 'rgba(16, 185, 129, 0.2)',
                          color: '#10B981',
                          border: '1px solid rgba(16, 185, 129, 0.4)',
                          fontWeight: 800,
                        }}
                      >
                        ✓ Added
                      </span>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.2)' : '#10B981',
                    border: isSelected ? '2px solid #10B981' : 'none',
                    color: isSelected ? '#10B981' : '#0D0E12',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.15s',
                  }}
                >
                  {isSelected ? (
                    <Check size={18} strokeWidth={3} />
                  ) : (
                    <Plus size={18} strokeWidth={3} />
                  )}
                </div>
              </div>
            );
          })}

          {exercises.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#6B7280' }}>
              <p style={{ fontSize: '16px', fontWeight: 700, color: '#F3F4F6', marginBottom: '6px' }}>
                No exercises found
              </p>
              <p style={{ fontSize: '13px', marginBottom: '16px' }}>
                You can create and add your own custom exercise!
              </p>
              <button
                type="button"
                className="btn-secondary"
                style={{ margin: '0 auto' }}
                onClick={() => {
                  onClose();
                  onOpenCreateNew();
                }}
              >
                <Plus size={16} /> Add Custom Exercise
              </button>
            </div>
          )}
        </div>

        {/* Bottom Done button for multi-select */}
        {multiSelect && (
          <div
            style={{
              position: 'sticky',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#111318',
              borderTop: '1px solid #232733',
              padding: '12px 0 max(12px, env(safe-area-inset-bottom, 16px))',
              marginTop: '10px',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="btn-primary"
              style={{ width: '100%', fontSize: '15px' }}
            >
              Done ({selectedIds.length} selected)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
