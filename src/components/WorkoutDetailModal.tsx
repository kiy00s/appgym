import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  Dumbbell,
  Layers,
  Edit2,
  Check,
  ArrowLeftRight,
  Plus,
  Minus,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  getWorkoutById,
  deleteWorkout,
  updateCompletedWorkout,
  getExerciseById,
  getExercises,
} from '../db/storage';
import {
  WorkoutSession,
  WorkoutExerciseWithDetails,
  ExerciseSet,
  SetType,
} from '../types/workout';
import { formatWorkoutDate, calculateVolume, calculate1RM } from '../utils/calculations';
import { getGitHubSyncConfig, syncToGitHubGist } from '../utils/githubSync';
import { MuscleHeatmap } from './MuscleHeatmap';
import { ExercisePickerModal } from './ExercisePickerModal';
import { NewExerciseModal } from './NewExerciseModal';

interface WorkoutDetailModalProps {
  workoutId: number | null;
  zIndex?: number;
  onClose: () => void;
  onDeleted?: () => void;
  onSelectExercise: (exerciseId: number) => void;
}

const SET_TYPES: SetType[] = ['normal', 'warmup', 'drop', 'failure'];

export const WorkoutDetailModal: React.FC<WorkoutDetailModalProps> = ({
  workoutId,
  zIndex = 100,
  onClose,
  onDeleted,
  onSelectExercise,
}) => {
  const [workout, setWorkout] = useState<WorkoutSession | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Draft state for full edit mode
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editExercises, setEditExercises] = useState<WorkoutExerciseWithDetails[]>([]);

  // Exercise picker state (either for replacing a specific exercise or adding new exercises)
  const [replacingWorkoutExerciseId, setReplacingWorkoutExerciseId] = useState<number | null>(null);
  const [isAddExercisePickerOpen, setIsAddExercisePickerOpen] = useState(false);
  const [isNewExerciseOpen, setIsNewExerciseOpen] = useState(false);

  useEffect(() => {
    if (workoutId !== null) {
      const found = getWorkoutById(workoutId) ?? null;
      setWorkout(found);
      setIsEditing(false);
      setReplacingWorkoutExerciseId(null);
      setIsAddExercisePickerOpen(false);
      if (found) {
        setEditTitle(found.title);
        setEditNotes(found.notes || '');
        setEditExercises(JSON.parse(JSON.stringify(found.exercises || [])));
      }
    } else {
      setWorkout(null);
      setIsEditing(false);
    }
  }, [workoutId]);

  if (workoutId === null || !workout) return null;

  const triggerCloudSyncIfEnabled = () => {
    try {
      const { autoSync, token } = getGitHubSyncConfig();
      if (autoSync && token) {
        syncToGitHubGist().catch((err) => console.log('Background GitHub sync failed:', err));
      }
    } catch {
      // ignore
    }
  };

  const handleStartEdit = () => {
    setEditTitle(workout.title);
    setEditNotes(workout.notes || '');
    setEditExercises(JSON.parse(JSON.stringify(workout.exercises || [])));
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditTitle(workout.title);
    setEditNotes(workout.notes || '');
    setEditExercises(JSON.parse(JSON.stringify(workout.exercises || [])));
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    const cleanedExercises = editExercises.map((ex, idx) => ({
      ...ex,
      orderIndex: idx,
      sets: ex.sets.map((s, sIdx) => ({
        ...s,
        setNumber: sIdx + 1,
        isCompleted: true,
      })),
    }));

    const updated: WorkoutSession = {
      ...workout,
      title: editTitle.trim() || workout.title,
      notes: editNotes.trim() || null,
      exercises: cleanedExercises,
    };

    updateCompletedWorkout(updated);
    setWorkout(updated);
    setIsEditing(false);
    if (onDeleted) onDeleted();
    triggerCloudSyncIfEnabled();
  };

  // Replace exercise (works both directly from View mode and inside Edit mode, preserving all sets!)
  const handleReplaceExercise = (newExerciseId: number) => {
    if (replacingWorkoutExerciseId === null) return;
    const newExData = getExerciseById(newExerciseId);
    if (!newExData) return;

    if (isEditing) {
      setEditExercises((prev) =>
        prev.map((item) =>
          item.id === replacingWorkoutExerciseId
            ? {
                ...item,
                exerciseId: newExData.id,
                exercise: newExData,
              }
            : item
        )
      );
    } else {
      const updatedExercises = (workout.exercises || []).map((item) =>
        item.id === replacingWorkoutExerciseId
          ? {
              ...item,
              exerciseId: newExData.id,
              exercise: newExData,
            }
          : item
      );
      const updatedWorkout: WorkoutSession = {
        ...workout,
        exercises: updatedExercises,
      };
      updateCompletedWorkout(updatedWorkout);
      setWorkout(updatedWorkout);
      setEditExercises(JSON.parse(JSON.stringify(updatedExercises)));
      if (onDeleted) onDeleted();
      triggerCloudSyncIfEnabled();
    }
    setReplacingWorkoutExerciseId(null);
  };

  // Edit Mode helpers
  const handleUpdateSet = (
    workoutExerciseId: number,
    setIndex: number,
    updates: Partial<ExerciseSet>
  ) => {
    setEditExercises((prev) =>
      prev.map((item) => {
        if (item.id !== workoutExerciseId) return item;
        const newSets = item.sets.map((s, idx) => (idx === setIndex ? { ...s, ...updates } : s));
        return { ...item, sets: newSets };
      })
    );
  };

  const handleAddSetToExercise = (workoutExerciseId: number) => {
    setEditExercises((prev) =>
      prev.map((item) => {
        if (item.id !== workoutExerciseId) return item;
        const lastSet = item.sets[item.sets.length - 1];
        const newSet: ExerciseSet = {
          id: Date.now() + Math.floor(Math.random() * 1000),
          workoutExerciseId: item.id,
          setNumber: item.sets.length + 1,
          setType: 'normal',
          weight: lastSet?.weight ?? 20,
          reps: lastSet?.reps ?? 10,
          isCompleted: true,
        };
        return { ...item, sets: [...item.sets, newSet] };
      })
    );
  };

  const handleRemoveSetFromExercise = (workoutExerciseId: number, setIndex: number) => {
    setEditExercises((prev) =>
      prev.map((item) => {
        if (item.id !== workoutExerciseId) return item;
        const nextSets = item.sets
          .filter((_, idx) => idx !== setIndex)
          .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
        return { ...item, sets: nextSets };
      })
    );
  };

  const handleRemoveExerciseFromWorkout = (workoutExerciseId: number) => {
    setEditExercises((prev) => prev.filter((item) => item.id !== workoutExerciseId));
  };

  const handleMoveExercise = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= editExercises.length) return;
    const copy = [...editExercises];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setEditExercises(copy);
  };

  const handleToggleExerciseInEdit = (exerciseId: number) => {
    const exists = editExercises.some((e) => e.exerciseId === exerciseId);
    if (exists) {
      setEditExercises((prev) => prev.filter((e) => e.exerciseId !== exerciseId));
    } else {
      handleAddExerciseInEdit(exerciseId);
    }
  };

  const handleAddExerciseInEdit = (exerciseId: number) => {
    const exData = getExerciseById(exerciseId) || getExercises().find((e) => e.id === exerciseId);
    if (!exData) return;
    const weId = Date.now() + Math.floor(Math.random() * 1000);
    const newEx: WorkoutExerciseWithDetails = {
      id: weId,
      workoutId: workout.id,
      exerciseId: exData.id,
      orderIndex: editExercises.length,
      exercise: exData,
      sets: [
        {
          id: weId * 100 + 1,
          workoutExerciseId: weId,
          setNumber: 1,
          setType: 'normal',
          weight: 20,
          reps: 10,
          isCompleted: true,
        },
      ],
    };
    setEditExercises((prev) => [...prev, newEx]);
  };

  const handleFocusAtEnd = (e: React.SyntheticEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    const len = target.value.length;
    requestAnimationFrame(() => {
      try {
        target.setSelectionRange(len, len);
      } catch {
        // ignore if unsupported
      }
    });
  };

  const displayedExercises = isEditing ? editExercises : workout.exercises || [];
  const allSets = displayedExercises.flatMap((e) => e.sets);
  const completedSets = allSets.filter((s) => s.isCompleted || s.reps > 0);
  const totalVolume = calculateVolume(allSets);

  const handleDelete = () => {
    if (confirm('Are you sure you want to permanently delete this workout from history?')) {
      deleteWorkout(workout.id);
      if (onDeleted) onDeleted();
      triggerCloudSyncIfEnabled();
      onClose();
    }
  };

  return (
    <>
      <div className="modal-overlay" style={{ zIndex }}>
        <div className="modal-header">
          <button
            type="button"
            onClick={isEditing ? handleCancelEdit : onClose}
            style={{ background: 'none', border: 'none', color: '#F3F4F6', cursor: 'pointer' }}
          >
            <X size={24} />
          </button>
          <h2 style={{ fontSize: '17px', fontWeight: 800 }}>
            {isEditing ? 'Edit Workout' : 'Workout Details'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {isEditing ? (
              <button
                type="button"
                onClick={handleSaveEdit}
                style={{
                  backgroundColor: '#10B981',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#0D0E12',
                  fontWeight: 800,
                  fontSize: '13px',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Check size={16} strokeWidth={3} /> Save
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  title="Edit Workout"
                  style={{
                    background: '#16181F',
                    border: '1px solid #282C37',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    color: '#10B981',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  title="Delete Workout"
                  style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}
                >
                  <Trash2 size={20} />
                </button>
              </>
            )}
          </div>
        </div>

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '40px' }}>
          {/* Header Summary Card */}
          <div className="card" style={{ margin: 0 }}>
            {isEditing ? (
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#9CA3AF', marginBottom: '4px' }}>
                  WORKOUT NAME
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: '#16181F',
                    border: '1px solid #10B981',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#F3F4F6',
                    outline: 'none',
                  }}
                />
              </div>
            ) : (
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#F3F4F6', marginBottom: '4px' }}>
                {workout.title}
              </div>
            )}

            <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '16px' }}>
              {formatWorkoutDate(workout.startTime)}
            </div>

            <div
              style={{
                display: 'flex',
                backgroundColor: '#16181F',
                borderRadius: '10px',
                padding: '12px 6px',
              }}
            >
              <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid #232733' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '16px', fontWeight: 800, color: '#10B981' }}>
                  <Dumbbell size={16} color="#10B981" />
                  {totalVolume} kg
                </div>
                <div style={{ fontSize: '10px', fontWeight: 800, color: '#6B7280', marginTop: '4px', letterSpacing: '0.5px' }}>
                  TOTAL VOLUME
                </div>
              </div>

              <div style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '16px', fontWeight: 800, color: '#06B6D4' }}>
                  <Layers size={16} color="#06B6D4" />
                  {completedSets.length}
                </div>
                <div style={{ fontSize: '10px', fontWeight: 800, color: '#6B7280', marginTop: '4px', letterSpacing: '0.5px' }}>
                  SETS COMPLETED
                </div>
              </div>
            </div>

            {isEditing ? (
              <div style={{ marginTop: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#9CA3AF', marginBottom: '4px' }}>
                  NOTES (OPTIONAL)
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Workout notes..."
                  style={{
                    width: '100%',
                    backgroundColor: '#16181F',
                    border: '1px solid #282C37',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    fontSize: '13px',
                    color: '#F3F4F6',
                    outline: 'none',
                    resize: 'none',
                  }}
                />
              </div>
            ) : (
              workout.notes && (
                <div
                  style={{
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid #232733',
                    fontSize: '13px',
                    color: '#9CA3AF',
                  }}
                >
                  <strong style={{ color: '#F3F4F6' }}>Notes:</strong> {workout.notes}
                </div>
              )
            )}
          </div>

          {/* Muscle Heatmap & Body Silhouette */}
          <MuscleHeatmap exercises={displayedExercises} />

          {/* Exercises Section */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>
              {isEditing ? `Edit Exercises (${displayedExercises.length})` : 'Completed Exercises'}
            </h3>
            {isEditing && (
              <button
                type="button"
                onClick={() => setIsAddExercisePickerOpen(true)}
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                <Plus size={15} color="#10B981" /> Add Exercise
              </button>
            )}
          </div>

          {displayedExercises.length > 0 ? (
            displayedExercises.map((item, idx) => (
              <div key={item.id ?? idx} className="card" style={{ padding: '14px', margin: 0 }}>
                {/* Exercise Card Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '8px',
                    marginBottom: '10px',
                  }}
                >
                  <div
                    onClick={() => {
                      if (!isEditing) {
                        onSelectExercise(item.exercise.id);
                      }
                    }}
                    style={{ cursor: isEditing ? 'default' : 'pointer', flex: 1 }}
                  >
                    <div style={{ fontSize: '16px', fontWeight: 800, color: '#F3F4F6' }}>
                      {item.exercise.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>
                      {item.exercise.category} • {item.exercise.equipment}
                    </div>
                  </div>

                  {/* Action buttons: Replace Exercise (keeps sets!) & Edit controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => setReplacingWorkoutExerciseId(item.id)}
                      title="Change exercise (keep sets)"
                      style={{
                        backgroundColor: '#16181F',
                        border: '1px solid #282C37',
                        borderRadius: '8px',
                        padding: '6px 9px',
                        color: '#10B981',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <ArrowLeftRight size={13} />
                      <span>Change</span>
                    </button>

                    {isEditing && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleMoveExercise(idx, -1)}
                          disabled={idx === 0}
                          style={{
                            background: '#16181F',
                            border: '1px solid #282C37',
                            borderRadius: '8px',
                            padding: '6px',
                            color: idx === 0 ? '#374151' : '#9CA3AF',
                            cursor: idx === 0 ? 'default' : 'pointer',
                          }}
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveExercise(idx, 1)}
                          disabled={idx === displayedExercises.length - 1}
                          style={{
                            background: '#16181F',
                            border: '1px solid #282C37',
                            borderRadius: '8px',
                            padding: '6px',
                            color: idx === displayedExercises.length - 1 ? '#374151' : '#9CA3AF',
                            cursor: idx === displayedExercises.length - 1 ? 'default' : 'pointer',
                          }}
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveExerciseFromWorkout(item.id)}
                          style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.25)',
                            borderRadius: '8px',
                            padding: '6px',
                            color: '#EF4444',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Sets Table */}
                {isEditing ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '34px 1fr 1fr 30px',
                        gap: '6px',
                        fontSize: '10px',
                        fontWeight: 800,
                        color: '#6B7280',
                        textAlign: 'center',
                        paddingBottom: '4px',
                        borderBottom: '1px solid #232733',
                      }}
                    >
                      <div>SET</div>
                      <div>KG</div>
                      <div>REPS</div>
                      <div />
                    </div>

                    {item.sets.map((s, sIdx) => (
                      <div
                        key={s.id ?? sIdx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '34px 1fr 1fr 30px',
                          gap: '6px',
                          alignItems: 'center',
                        }}
                      >
                        {/* Set Type Toggle */}
                        <button
                          type="button"
                          onClick={() => {
                            const nextType =
                              SET_TYPES[(SET_TYPES.indexOf(s.setType) + 1) % SET_TYPES.length];
                            handleUpdateSet(item.id, sIdx, { setType: nextType });
                          }}
                          style={{
                            height: '34px',
                            borderRadius: '8px',
                            border: '1px solid #282C37',
                            backgroundColor: '#16181F',
                            color: '#F3F4F6',
                            fontWeight: 800,
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          {s.setType === 'normal'
                            ? sIdx + 1
                            : s.setType === 'warmup'
                            ? 'W'
                            : s.setType === 'drop'
                            ? 'D'
                            : 'F'}
                        </button>

                        {/* Weight Stepper */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            backgroundColor: '#16181F',
                            border: '1px solid #282C37',
                            borderRadius: '8px',
                            height: '34px',
                            overflow: 'hidden',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateSet(item.id, sIdx, {
                                weight: Math.max(0, Number((s.weight - 2.5).toFixed(2))),
                              })
                            }
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#9CA3AF',
                              padding: '0 7px',
                              height: '100%',
                              cursor: 'pointer',
                            }}
                          >
                            <Minus size={13} />
                          </button>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={s.weight === 0 ? '' : String(s.weight)}
                            placeholder="0"
                            onFocus={handleFocusAtEnd}
                            onClick={handleFocusAtEnd}
                            onChange={(e) => {
                              const raw = e.target.value.replace(',', '.');
                              const val = raw === '' ? 0 : parseFloat(raw);
                              if (!Number.isNaN(val)) {
                                handleUpdateSet(item.id, sIdx, { weight: val });
                              }
                            }}
                            style={{
                              width: '100%',
                              background: 'none',
                              border: 'none',
                              color: '#F3F4F6',
                              textAlign: 'center',
                              fontWeight: 800,
                              fontSize: '13px',
                              outline: 'none',
                              minWidth: 0,
                            }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateSet(item.id, sIdx, {
                                weight: Number((s.weight + 2.5).toFixed(2)),
                              })
                            }
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#10B981',
                              padding: '0 7px',
                              height: '100%',
                              cursor: 'pointer',
                            }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        {/* Reps Stepper */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            backgroundColor: '#16181F',
                            border: '1px solid #282C37',
                            borderRadius: '8px',
                            height: '34px',
                            overflow: 'hidden',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateSet(item.id, sIdx, {
                                reps: Math.max(0, s.reps - 1),
                              })
                            }
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#9CA3AF',
                              padding: '0 7px',
                              height: '100%',
                              cursor: 'pointer',
                            }}
                          >
                            <Minus size={13} />
                          </button>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={s.reps === 0 ? '' : String(s.reps)}
                            placeholder="0"
                            onFocus={handleFocusAtEnd}
                            onClick={handleFocusAtEnd}
                            onChange={(e) => {
                              const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                              if (!Number.isNaN(val)) {
                                handleUpdateSet(item.id, sIdx, { reps: val });
                              }
                            }}
                            style={{
                              width: '100%',
                              background: 'none',
                              border: 'none',
                              color: '#F3F4F6',
                              textAlign: 'center',
                              fontWeight: 800,
                              fontSize: '13px',
                              outline: 'none',
                              minWidth: 0,
                            }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateSet(item.id, sIdx, {
                                reps: s.reps + 1,
                              })
                            }
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#10B981',
                              padding: '0 7px',
                              height: '100%',
                              cursor: 'pointer',
                            }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        {/* Delete Set */}
                        <button
                          type="button"
                          onClick={() => handleRemoveSetFromExercise(item.id, sIdx)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#6B7280',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => handleAddSetToExercise(item.id)}
                      className="btn-secondary"
                      style={{ width: '100%', padding: '8px', fontSize: '12px', marginTop: '4px' }}
                    >
                      <Plus size={14} color="#10B981" /> Add Set
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      backgroundColor: '#16181F',
                      borderRadius: '8px',
                      padding: '8px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        borderBottom: '1px solid #232733',
                        paddingBottom: '6px',
                        marginBottom: '6px',
                        fontSize: '10px',
                        fontWeight: 800,
                        color: '#6B7280',
                      }}
                    >
                      <div style={{ width: '40px', textAlign: 'center' }}>SET</div>
                      <div style={{ flex: 1, textAlign: 'center' }}>WEIGHT</div>
                      <div style={{ flex: 1, textAlign: 'center' }}>REPS</div>
                      <div style={{ flex: 1, textAlign: 'center' }}>EST. 1RM</div>
                    </div>

                    {item.sets.map((s, sIdx) => {
                      const e1rm = calculate1RM(s.weight, s.reps);
                      return (
                        <div
                          key={s.id ?? sIdx}
                          style={{
                            display: 'flex',
                            padding: '4px 0',
                            fontSize: '13px',
                            fontWeight: 700,
                            color: '#F3F4F6',
                          }}
                        >
                          <div style={{ width: '40px', textAlign: 'center', color: '#9CA3AF' }}>
                            {s.setType !== 'normal'
                              ? s.setType === 'warmup'
                                ? 'W'
                                : s.setType === 'drop'
                                ? 'D'
                                : 'F'
                              : s.setNumber}
                          </div>
                          <div style={{ flex: 1, textAlign: 'center' }}>{s.weight} kg</div>
                          <div style={{ flex: 1, textAlign: 'center' }}>{s.reps}</div>
                          <div style={{ flex: 1, textAlign: 'center', color: '#10B981' }}>
                            {e1rm > 0 ? `${e1rm} kg` : '—'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', color: '#6B7280', padding: '20px' }}>
              No exercises recorded
            </div>
          )}

          {isEditing && (
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="btn-primary"
                style={{ flex: 1.5 }}
              >
                <Check size={18} /> Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Picker for Replacing a Single Exercise (keeps existing sets intact) */}
      <ExercisePickerModal
        isOpen={replacingWorkoutExerciseId !== null}
        zIndex={zIndex + 20}
        multiSelect={false}
        selectedIds={
          replacingWorkoutExerciseId !== null
            ? displayedExercises
                .filter((e) => e.id === replacingWorkoutExerciseId)
                .map((e) => e.exerciseId)
            : []
        }
        onClose={() => setReplacingWorkoutExerciseId(null)}
        onSelectExercise={handleReplaceExercise}
        onOpenCreateNew={() => {
          setIsNewExerciseOpen(true);
        }}
      />

      {/* Picker for Adding Exercises in Edit Mode (multi-select) */}
      <ExercisePickerModal
        isOpen={isAddExercisePickerOpen}
        zIndex={zIndex + 20}
        multiSelect={true}
        selectedIds={editExercises.map((e) => e.exerciseId)}
        onClose={() => setIsAddExercisePickerOpen(false)}
        onToggleExercise={handleToggleExerciseInEdit}
        onSelectExercise={handleAddExerciseInEdit}
        onOpenCreateNew={() => {
          setIsAddExercisePickerOpen(false);
          setIsNewExerciseOpen(true);
        }}
      />

      <NewExerciseModal
        isOpen={isNewExerciseOpen}
        zIndex={zIndex + 30}
        onClose={() => setIsNewExerciseOpen(false)}
        onCreated={(newId) => {
          if (replacingWorkoutExerciseId !== null) {
            handleReplaceExercise(newId);
          } else if (isEditing) {
            handleAddExerciseInEdit(newId);
          }
          setIsNewExerciseOpen(false);
        }}
      />
    </>
  );
};
