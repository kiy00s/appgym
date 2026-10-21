import React, { useState, useEffect } from 'react';
import { Dumbbell, Settings, RotateCw, Download, Upload, Cloud, User } from 'lucide-react';
import { forceRefreshPWA } from '../utils/pwa';
import { downloadBackupFile, promptUploadBackupFile } from '../utils/backup';
import { getUserSettings, saveUserSettings } from '../db/storage';
import { BodyGender } from '../types/workout';

interface AppHeaderProps {
  onDataRestored?: () => void;
  onOpenGitHubSync?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ onDataRestored, onOpenGitHubSync }) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [gender, setGender] = useState<BodyGender>(() => getUserSettings().gender);

  useEffect(() => {
    const syncGender = () => setGender(getUserSettings().gender);
    window.addEventListener('gym_settings_updated', syncGender);
    return () => window.removeEventListener('gym_settings_updated', syncGender);
  }, []);

  const handleSelectGender = (newGender: BodyGender) => {
    saveUserSettings({ gender: newGender });
    setGender(newGender);
  };

  const handleUpdateApp = async () => {
    setIsRefreshing(true);
    await forceRefreshPWA();
  };

  const handleDownloadBackup = () => {
    downloadBackupFile();
  };

  const handleUploadBackup = () => {
    promptUploadBackupFile({
      onSuccess: () => {
        alert('Backup imported successfully!');
        onDataRestored?.();
      },
      onError: () => {
        alert('Error importing backup file.');
      },
    });
  };

  return (
    <>
      {/* Top safe notch spacer */}
      <div className="top-safe-spacer" />

      {/* Top Header */}
      <header className="app-header">
        <div className="header-title-box">
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10B981',
            }}
          >
            <Dumbbell size={20} />
          </div>
          <h1>GymTracker</h1>
        </div>

        {/* Settings Gear Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            title="Settings & Tools"
            style={{
              background: isSettingsOpen ? '#20242D' : '#16181F',
              border: '1px solid #282C37',
              borderRadius: '9px',
              color: isSettingsOpen ? '#F3F4F6' : '#9CA3AF',
              width: '36px',
              height: '36px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.15s, color 0.15s',
            }}
          >
            <Settings size={18} />
          </button>

          {isSettingsOpen && (
            <>
              {/* Invisible backdrop to dismiss on tap outside */}
              <div
                onClick={() => setIsSettingsOpen(false)}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 80,
                }}
              />

              {/* Settings Dropdown Card */}
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: '230px',
                  backgroundColor: '#16181F',
                  border: '1px solid #282C37',
                  borderRadius: '12px',
                  padding: '6px',
                  boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
                  zIndex: 85,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                }}
              >
                {/* Body Silhouette Gender Toggle */}
                <div style={{ padding: '8px 10px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#9CA3AF',
                      marginBottom: '6px',
                    }}
                  >
                    <User size={13} color="#10B981" />
                    <span>Body Model (Silhouette)</span>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '4px',
                      backgroundColor: '#111318',
                      padding: '3px',
                      borderRadius: '8px',
                      border: '1px solid #232733',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectGender('male')}
                      style={{
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 0',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        backgroundColor: gender === 'male' ? '#10B981' : 'transparent',
                        color: gender === 'male' ? '#0D0E12' : '#9CA3AF',
                        transition: 'all 0.15s',
                      }}
                    >
                      Male
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectGender('female')}
                      style={{
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 0',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        backgroundColor: gender === 'female' ? '#10B981' : 'transparent',
                        color: gender === 'female' ? '#0D0E12' : '#9CA3AF',
                        transition: 'all 0.15s',
                      }}
                    >
                      Female
                    </button>
                  </div>
                </div>

                <div style={{ height: '1px', backgroundColor: '#232733', margin: '4px 0' }} />

                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsOpen(false);
                    handleUpdateApp();
                  }}
                  className="dropdown-item"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#F3F4F6',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  <RotateCw size={15} color="#10B981" className={isRefreshing ? 'spin-icon' : ''} />
                  <span>Update App</span>
                </button>

                <div style={{ height: '1px', backgroundColor: '#232733', margin: '4px 0' }} />

                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsOpen(false);
                    onOpenGitHubSync?.();
                  }}
                  className="dropdown-item"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#F3F4F6',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  <Cloud size={15} color="#10B981" />
                  <span>GitHub Cloud Sync</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsOpen(false);
                    handleDownloadBackup();
                  }}
                  className="dropdown-item"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#F3F4F6',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  <Download size={15} color="#06B6D4" />
                  <span>Download Backup</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsOpen(false);
                    handleUploadBackup();
                  }}
                  className="dropdown-item"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#F3F4F6',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  <Upload size={15} color="#F59E0B" />
                  <span>Upload Backup</span>
                </button>
              </div>
            </>
          )}
        </div>
      </header>
    </>
  );
};
