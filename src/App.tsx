import React, { useState, useCallback } from 'react';
import { useWorkout } from './context/WorkoutContext';
import {
  getExercises,
  getRoutineById,
  deleteCustomRoutine,
} from './db/storage';
import { WorkoutRoutine } from './types/workout';
import { isAppJustUpdated } from './utils/pwa';

// Structural & Navigation Components
import { AppHeader } from './components/AppHeader';
import { BottomNav, AppTab } from './components/BottomNav';
import { Toast } from './components/Toast';

// Tab Views
import { WorkoutTab } from './components/tabs/WorkoutTab';
import { RoutinesTab } from './components/tabs/RoutinesTab';
import { ExercisesTab } from './components/tabs/ExercisesTab';
import { HistoryTab } from './components/tabs/HistoryTab';

// Modals
import { ActiveWorkoutModal } from './components/ActiveWorkoutModal';
import { ExercisePickerModal } from './components/ExercisePickerModal';
import { NewExerciseModal } from './components/NewExerciseModal';
import { ExerciseDetailModal } from './components/ExerciseDetailModal';
import { WorkoutDetailModal } from './components/WorkoutDetailModal';
import { CreateRoutineModal } from './components/CreateRoutineModal';
import { AddToRoutineModal, AddToRoutinePromptData } from './components/AddToRoutineModal';
import { GitHubSyncModal } from './components/GitHubSyncModal';

export const App: React.FC = () => {
  const {
    activeWorkout,
    startWorkout,
    startWorkoutWithRoutine,
    addExercise,
    removeExercise,
    syncActiveWorkoutWithRoutine,
    addExerciseToActiveRoutine,
    updateActiveRoutineExerciseSets,
    refreshState,
  } = useWorkout();

  // Active Tab
  const [activeTab, setActiveTab] = useState<AppTab>('workout');

  // Modals state
  const [isActiveModalOpen, setIsActiveModalOpen] = useState(false);
  const [isExercisePickerOpen, setIsExercisePickerOpen] = useState(false);
  const [isNewExerciseOpen, setIsNewExerciseOpen] = useState(false);
  const [isCreateRoutineOpen, setIsCreateRoutineOpen] = useState(false);
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<number | null>(null);
  const [pendingRoutinePrompt, setPendingRoutinePrompt] = useState<AddToRoutinePromptData | null>(null);
  const [isGitHubSyncOpen, setIsGitHubSyncOpen] = useState(false);
  const [showUpdateToast, setShowUpdateToast] = useState(() => isAppJustUpdated());
  const [dataVersion, setDataVersion] = useState(0);

  const triggerDataRefresh = useCallback(() => {
    refreshState();
    setDataVersion((v) => v + 1);
  }, [refreshState]);

  const handleCloseUpdateToast = useCallback(() => {
    setShowUpdateToast(false);
  }, []);

  // Workout Action Handlers
  const handleStartWorkout = (title?: string) => {
    if (activeWorkout) {
      setIsActiveModalOpen(true);
      return;
    }
    startWorkout(title);
    setIsActiveModalOpen(true);
  };

  const handleStartRoutine = (routine: WorkoutRoutine) => {
    if (activeWorkout) {
      setIsActiveModalOpen(true);
      return;
    }
    startWorkoutWithRoutine(routine);
    setIsActiveModalOpen(true);
  };

  const handleStartWithExercise = (exerciseId: number) => {
    setSelectedWorkoutId(null);
    startWorkout();
    addExercise(exerciseId);
    setIsActiveModalOpen(true);
  };

  const handleAddedToActiveWorkout = () => {
    setSelectedWorkoutId(null);
    setIsActiveModalOpen(true);
  };

  const handleAddExerciseFromPicker = (exerciseId: number) => {
    addExercise(exerciseId);
    if (activeWorkout?.routineId) {
      const routine = getRoutineById(activeWorkout.routineId);
      const exData = getExercises().find((e) => e.id === exerciseId);
      if (routine && exData) {
        setPendingRoutinePrompt({
          exerciseId,
          exerciseName: exData.name,
          routineId: routine.id,
          routineTitle: routine.title,
          isAlreadyInRoutine: routine.exerciseIds.includes(exerciseId),
          initialSets: routine.targetSets?.[exerciseId] ?? 3,
        });
      }
    }
  };

  // Routine Management Handlers
  const handleOpenNewRoutine = () => {
    setEditingRoutineId(null);
    setIsCreateRoutineOpen(true);
  };

  const handleOpenEditRoutine = (id: string) => {
    setEditingRoutineId(id);
    setIsCreateRoutineOpen(true);
  };

  const handleDeleteRoutine = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete routine "${title}"?`)) {
      deleteCustomRoutine(id);
      triggerDataRefresh();
    }
  };

  return (
    <div className="app-viewport">
      {/* Top Header with Title and Settings */}
      <AppHeader
        onDataRestored={triggerDataRefresh}
        onOpenGitHubSync={() => setIsGitHubSyncOpen(true)}
      />

      {/* Main Tab Content */}
      <main style={{ padding: '16px', flex: 1 }}>
        {activeTab === 'workout' && (
          <WorkoutTab
            key={`workout-${dataVersion}`}
            activeWorkout={activeWorkout}
            onResumeWorkout={() => setIsActiveModalOpen(true)}
            onStartEmptyWorkout={() => handleStartWorkout()}
            onStartRoutine={handleStartRoutine}
            onNavigateToRoutines={() => setActiveTab('routines')}
            onSelectWorkout={(id) => setSelectedWorkoutId(id)}
          />
        )}

        {activeTab === 'routines' && (
          <RoutinesTab
            key={`routines-${dataVersion}`}
            onOpenNewRoutine={handleOpenNewRoutine}
            onOpenEditRoutine={handleOpenEditRoutine}
            onDeleteRoutine={handleDeleteRoutine}
            onStartRoutine={handleStartRoutine}
          />
        )}

        {activeTab === 'exercises' && (
          <ExercisesTab
            key={`exercises-${dataVersion}`}
            onSelectExercise={(id) => setSelectedExerciseId(id)}
            onOpenCreateExercise={() => setIsNewExerciseOpen(true)}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTab
            key={`history-${dataVersion}`}
            onSelectWorkout={(id) => setSelectedWorkoutId(id)}
            onStartWorkout={() => handleStartWorkout()}
          />
        )}
      </main>

      {/* Bottom Tabs Bar */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Modals & Dialogs */}
      <ActiveWorkoutModal
        key={activeWorkout ? `workout-${activeWorkout.id}` : 'no-active-workout'}
        isOpen={isActiveModalOpen}
        onClose={() => setIsActiveModalOpen(false)}
        onOpenExercisePicker={() => setIsExercisePickerOpen(true)}
      />

      <ExercisePickerModal
        isOpen={isExercisePickerOpen}
        multiSelect={true}
        selectedIds={activeWorkout?.exercises?.map((e) => e.exerciseId) ?? []}
        onClose={() => setIsExercisePickerOpen(false)}
        onToggleExercise={(id) => {
          const existing = activeWorkout?.exercises?.find((e) => e.exerciseId === id);
          if (existing) {
            const hasModifiedSets = existing.sets.some((s) => s.isCompleted);
            if (
              !hasModifiedSets ||
              confirm(`Remove "${existing.exercise.name}" and its logged sets from this workout?`)
            ) {
              removeExercise(existing.id);
            }
          } else {
            handleAddExerciseFromPicker(id);
          }
        }}
        onSelectExercise={handleAddExerciseFromPicker}
        onOpenCreateNew={() => setIsNewExerciseOpen(true)}
      />

      <NewExerciseModal
        isOpen={isNewExerciseOpen}
        onClose={() => setIsNewExerciseOpen(false)}
        onCreated={(id) => {
          if (activeWorkout && isActiveModalOpen) {
            addExercise(id);
            if (activeWorkout.routineId) {
              const routine = getRoutineById(activeWorkout.routineId);
              const exData = getExercises().find((e) => e.id === id);
              if (routine && exData) {
                setPendingRoutinePrompt({
                  exerciseId: id,
                  exerciseName: exData.name,
                  routineId: routine.id,
                  routineTitle: routine.title,
                  isAlreadyInRoutine: routine.exerciseIds.includes(id),
                  initialSets: routine.targetSets?.[id] ?? 3,
                });
              }
            }
          }
          triggerDataRefresh();
        }}
      />

      <CreateRoutineModal
        isOpen={isCreateRoutineOpen}
        routineId={editingRoutineId}
        onClose={() => setIsCreateRoutineOpen(false)}
        onSaved={(savedRoutine) => {
          syncActiveWorkoutWithRoutine(savedRoutine);
          triggerDataRefresh();
        }}
      />

      <WorkoutDetailModal
        workoutId={selectedWorkoutId}
        zIndex={100}
        onClose={() => setSelectedWorkoutId(null)}
        onDeleted={triggerDataRefresh}
        onSelectExercise={(id) => setSelectedExerciseId(id)}
      />

      <ExerciseDetailModal
        exerciseId={selectedExerciseId}
        zIndex={130}
        onClose={() => setSelectedExerciseId(null)}
        onStartWorkoutWithExercise={handleStartWithExercise}
        onAddedToActiveWorkout={handleAddedToActiveWorkout}
        onDeleted={triggerDataRefresh}
      />

      <AddToRoutineModal
        isOpen={Boolean(pendingRoutinePrompt)}
        data={pendingRoutinePrompt}
        onClose={() => setPendingRoutinePrompt(null)}
        onConfirm={({ addToRoutine, targetSetsCount }) => {
          if (addToRoutine && pendingRoutinePrompt) {
            if (pendingRoutinePrompt.isAlreadyInRoutine) {
              updateActiveRoutineExerciseSets(pendingRoutinePrompt.exerciseId, targetSetsCount);
            } else {
              addExerciseToActiveRoutine(pendingRoutinePrompt.exerciseId, targetSetsCount);
            }
            setDataVersion((v) => v + 1);
          }
          setPendingRoutinePrompt(null);
        }}
      />

      <GitHubSyncModal
        isOpen={isGitHubSyncOpen}
        onClose={() => setIsGitHubSyncOpen(false)}
        onDataRestored={triggerDataRefresh}
      />

      <Toast
        isOpen={showUpdateToast}
        title="App Updated!"
        message="Successfully refreshed to the latest version."
        onClose={handleCloseUpdateToast}
      />
    </div>
  );
};
