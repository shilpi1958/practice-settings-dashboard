import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Eye, Lock, EyeOff, Users, Archive, X } from 'lucide-react';

const OpsSettingsView = ({ canEdit = true }) => {
  const {
    settings,
    mockUsers,
    updateSettingDefault,
    updateSettingOpsLockState,
    updateServiceSettings,
    getUserSetting,
    setUserSetting,
    removeUserSetting,
    getSettingOverrides
  } = useSettings();
  const [activeModule, setActiveModule] = useState('note-settings');
  const [activeView, setActiveView] = useState('settings'); // 'settings', 'users', 'retrieve-consults'
  const [showAddOverrideModal, setShowAddOverrideModal] = useState(false);
  const [currentOverrideSetting, setCurrentOverrideSetting] = useState(null);

  // Get icon for ops lock state
  const getOpsLockIcon = (opsLockState) => {
    switch (opsLockState) {
      case 'unlocked':
        return <Eye className="w-4 h-4 text-green-600" />;
      case 'locked-visible':
        return <Lock className="w-4 h-4 text-yellow-600" />;
      case 'locked-hidden':
        return <EyeOff className="w-4 h-4 text-red-600" />;
      default:
        return <Eye className="w-4 h-4 text-green-600" />;
    }
  };

  // Get display subtext (handles both subtext and subtexts)
  const getDisplaySubtext = (setting) => {
    if (setting.subtexts && setting.default) {
      return setting.subtexts[setting.default] || setting.subtext || '';
    }
    return setting.subtext || '';
  };

  // Check if setting is enabled (for dependency logic)
  const isSettingEnabled = (setting) => {
    if (!setting.dependency) return true;
    // Find the dependent setting
    const currentModuleSettings = settings[activeModule]?.settings || [];
    const dependentSetting = currentModuleSettings.find(s => s.id === setting.dependency);
    return dependentSetting && dependentSetting.default === 'True';
  };

  // Render setting control based on type
  const renderSettingControl = (moduleId, setting) => {
    const isEnabled = isSettingEnabled(setting);

    const handleChange = (newValue) => {
      if (!canEdit || !isEnabled) return;
      updateSettingDefault(moduleId, setting.id, newValue);
    };

    switch (setting.type) {
      case 'toggle':
        const isOn = setting.default === 'True' || setting.default === 'On' || setting.default === 'Yes';
        return (
          <div
            className={`relative w-12 h-7 rounded-full transition-colors duration-300 ${
              isOn ? 'bg-green-500' : 'bg-gray-300'
            } ${!canEdit || !isEnabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            onClick={() => {
              if (!canEdit || !isEnabled) return;
              const options = setting.options || ['True', 'False'];
              const newValue = isOn ? options[1] : options[0];
              handleChange(newValue);
            }}
          >
            <div
              className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                isOn ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </div>
        );

      case 'dropdown':
        return (
          <select
            value={setting.default}
            onChange={(e) => handleChange(e.target.value)}
            disabled={!canEdit || !isEnabled}
            className={`px-4 py-2 border-2 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
              !canEdit || !isEnabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : 'bg-white'
            }`}
          >
            {setting.options.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );

      case 'range-selector':
        return (
          <div className="space-y-4">
            <select
              value={setting.default}
              onChange={(e) => handleChange(e.target.value)}
              disabled={!canEdit || !isEnabled}
              className={`w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                !canEdit || !isEnabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : 'bg-white'
              }`}
            >
              {setting.options.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <div className="text-sm text-gray-500">
              Current range: Today to {setting.default === '1 day' ? 'Tomorrow' : `${setting.default} from today`}
            </div>
          </div>
        );

      case 'order-list':
        const orderItems = Array.isArray(setting.default) ? setting.default : ['Today', 'Future', 'Past'];
        return (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg border">
              <p className="text-sm text-gray-600 mb-3">Drag to reorder appointment display</p>
              <div className="space-y-2">
                {orderItems.map((item, index) => (
                  <div key={item} className="flex items-center gap-3 p-3 bg-white rounded border hover:shadow-sm transition-shadow">
                    <div className="cursor-move text-gray-400 hover:text-gray-600">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M10 9h4V6h3l-5-5-5 5h3v3zm-1 1H6V7l-5 5 5 5v-3h3v-4zm14 2l-5-5v3h-3v4h3v3l5-5zm-9 3h-4v3H7l5 5 5-5h-3v-3z"/>
                      </svg>
                    </div>
                    <span className="flex-1 font-medium">{item}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                        #{index + 1}
                      </span>
                      {index > 0 && (
                        <button
                          onClick={() => {
                            if (!canEdit || !isEnabled) return;
                            const newOrder = [...orderItems];
                            [newOrder[index], newOrder[index - 1]] = [newOrder[index - 1], newOrder[index]];
                            handleChange(newOrder);
                          }}
                          disabled={!canEdit || !isEnabled}
                          className="text-gray-400 hover:text-purple-600 p-1"
                        >
                          ↑
                        </button>
                      )}
                      {index < orderItems.length - 1 && (
                        <button
                          onClick={() => {
                            if (!canEdit || !isEnabled) return;
                            const newOrder = [...orderItems];
                            [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                            handleChange(newOrder);
                          }}
                          disabled={!canEdit || !isEnabled}
                          className="text-gray-400 hover:text-purple-600 p-1"
                        >
                          ↓
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'time-multiselect':
        const selectedTimes = Array.isArray(setting.default) ? setting.default : [];
        return (
          <div className="space-y-4">
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
              <p className="text-sm text-blue-800 mb-2">Selected {selectedTimes.length}/6 times</p>
              {selectedTimes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedTimes.map(time => (
                    <span key={time} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {time}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {setting.options.map(time => {
                const isSelected = selectedTimes.includes(time);
                const canSelectMore = selectedTimes.length < 6;
                return (
                  <button
                    key={time}
                    onClick={() => {
                      if (!canEdit || !isEnabled) return;
                      if (isSelected) {
                        handleChange(selectedTimes.filter(t => t !== time));
                      } else if (canSelectMore) {
                        handleChange([...selectedTimes, time]);
                      }
                    }}
                    disabled={!canEdit || !isEnabled || (!isSelected && !canSelectMore)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isSelected
                        ? 'bg-purple-600 text-white'
                        : canSelectMore
                          ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          : 'bg-gray-50 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'multiselect':
        const selectedValues = Array.isArray(setting.default) ? setting.default : [];
        return (
          <div className="space-y-3">
            {setting.options.map(option => {
              const isSelected = selectedValues.includes(option);
              return (
                <label key={option} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      if (!canEdit || !isEnabled) return;
                      const newValues = e.target.checked
                        ? [...selectedValues, option]
                        : selectedValues.filter(v => v !== option);
                      handleChange(newValues);
                    }}
                    disabled={!canEdit || !isEnabled}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700 flex-1">{option}</span>
                </label>
              );
            })}
            {selectedValues.length > 0 && (
              <div className="mt-3 p-3 bg-purple-50 border-l-4 border-purple-400 rounded">
                <div className="text-xs text-purple-700">
                  Selected: {selectedValues.join(', ')}
                </div>
              </div>
            )}
          </div>
        );

      case 'service-settings-combined':
        const enabledServices = Array.isArray(setting.default) ? setting.default : ['Outpatient'];
        const defaultService = setting.defaultService || 'Outpatient';
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Enabled Services:</label>
              <div className="space-y-2">
                {setting.options.map(service => (
                  <label key={service} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={enabledServices.includes(service)}
                      onChange={(e) => {
                        if (!canEdit || !isEnabled) return;
                        const newEnabled = e.target.checked
                          ? [...enabledServices, service]
                          : enabledServices.filter(s => s !== service);
                        if (newEnabled.length > 0) {
                          const newDefault = newEnabled.includes(defaultService) ? defaultService : newEnabled[0];
                          updateServiceSettings(moduleId, setting.id, newEnabled, newDefault);
                        }
                      }}
                      disabled={!canEdit || !isEnabled}
                      className="w-4 h-4 text-purple-600 border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-700">{service}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Default Service:</label>
              <select
                value={defaultService}
                onChange={(e) => {
                  if (!canEdit || !isEnabled) return;
                  updateServiceSettings(moduleId, setting.id, enabledServices, e.target.value);
                }}
                disabled={!canEdit || !isEnabled}
                className={`px-4 py-2 border-2 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors w-full ${
                  !canEdit || !isEnabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : 'bg-white'
                }`}
              >
                {enabledServices.map(service => (
                  <option key={service} value={service}>{service}</option>
                ))}
              </select>
            </div>
          </div>
        );

      case 'google-signin':
      case 'zoom-check':
        return (
          <div className="space-y-4">
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
              <p className="text-sm text-blue-800">
                {setting.type === 'google-signin'
                  ? 'Sign in with Google Calendar integration'
                  : 'Connect via Zoom Marketplace'}
              </p>
            </div>
            <button
              disabled={!canEdit || !isEnabled}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                !canEdit || !isEnabled
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              }`}
            >
              {setting.type === 'google-signin' ? 'Sign in with Google' : 'Connect Zoom'}
            </button>
          </div>
        );

      default:
        return <span className="text-gray-500 text-sm">Unknown setting type: {setting.type}</span>;
    }
  };

  // Render a single setting row
  const renderSettingRow = (moduleId, setting) => {
    const isEnabled = isSettingEnabled(setting);
    return (
      <div
        key={setting.id}
        className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200 ${
          !isEnabled ? 'opacity-50' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-6">
          {/* Setting Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-lg font-semibold text-gray-900">{setting.name}</h3>
              {setting.required && <span className="text-red-500 text-sm font-medium">*</span>}
            </div>
            {getDisplaySubtext(setting) && (
              <p className="text-sm text-gray-600 mb-4">{getDisplaySubtext(setting)}</p>
            )}
            <div className="flex items-start gap-4 mt-4">
              <label className="text-sm font-medium text-gray-700 mt-2 min-w-20">Default:</label>
              <div className="flex-1">
                {renderSettingControl(moduleId, setting)}
              </div>
            </div>
          </div>

          {/* PM Access Control */}
          <div className="flex flex-col items-end gap-2">
            <label className="text-xs font-medium text-gray-600">PM Access:</label>
            <div className="flex items-center gap-2">
              {getOpsLockIcon(setting.opsLockState)}
              <select
                value={setting.opsLockState}
                onChange={(e) => {
                  if (!canEdit) return;
                  updateSettingOpsLockState(moduleId, setting.id, e.target.value);
                }}
                disabled={!canEdit}
                className={`px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                  !canEdit ? 'opacity-50 cursor-not-allowed bg-gray-100' : 'bg-white'
                }`}
              >
                <option value="unlocked">Unlocked (View & Edit)</option>
                <option value="locked-visible">Locked (View Only)</option>
                <option value="locked-hidden">Hidden</option>
              </select>
            </div>
            <p className="text-xs text-gray-500 mt-1 text-right max-w-xs">
              {setting.opsLockState === 'unlocked' && 'PM can view and edit'}
              {setting.opsLockState === 'locked-visible' && 'PM can view but not edit'}
              {setting.opsLockState === 'locked-hidden' && 'PM cannot see this setting'}
            </p>
          </div>
        </div>

        {/* User Overrides Section */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-semibold text-gray-900">User Overrides</h4>
              <p className="text-xs text-gray-500 mt-1">Customize this setting for specific users</p>
            </div>
            <button
              onClick={() => {
                if (!canEdit) return;
                setCurrentOverrideSetting({
                  moduleId,
                  settingId: setting.id,
                  settingName: setting.name,
                  settingType: setting.type,
                  settingOptions: setting.options,
                  defaultValue: setting.default
                });
                setShowAddOverrideModal(true);
              }}
              disabled={!canEdit}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                canEdit
                  ? 'bg-purple-600 text-white hover:bg-purple-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              + Add Override
            </button>
          </div>

          {(() => {
            const overrides = getSettingOverrides(moduleId, setting.id);
            return overrides.length > 0 ? (
              <div className="space-y-2">
                {overrides.map((override) => {
                  const getLockStateColor = (lockState) => {
                    switch (lockState) {
                      case 'unlocked': return 'bg-green-100 text-green-700 border-green-300';
                      case 'locked-visible': return 'bg-orange-100 text-orange-700 border-orange-300';
                      case 'locked-hidden': return 'bg-red-100 text-red-700 border-red-300';
                      default: return 'bg-gray-100 text-gray-700 border-gray-300';
                    }
                  };

                  const getLockStateLabel = (lockState) => {
                    switch (lockState) {
                      case 'unlocked': return 'Unlocked';
                      case 'locked-visible': return 'Locked Visible';
                      case 'locked-hidden': return 'Locked Hidden';
                      default: return 'Unlocked';
                    }
                  };

                  return (
                    <div key={override.userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium text-gray-900">{override.userName}</p>
                          <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getLockStateColor(override.lockState)}`}>
                            {getLockStateLabel(override.lockState)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          Override value: <span className="font-semibold text-purple-700">
                            {Array.isArray(override.value) ? override.value.join(', ') : override.value}
                          </span>
                        </p>
                      </div>
                      {canEdit && (
                        <button
                          onClick={() => {
                            if (window.confirm(`Remove override for ${override.userName}?`)) {
                              removeUserSetting(override.userId, moduleId, setting.id);
                            }
                          }}
                          className="ml-3 px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4 px-3 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <p className="text-sm text-gray-500">No user overrides set for this setting</p>
              </div>
            );
          })()}
        </div>
      </div>
    );
  };

  // Add Override Modal Component
  const AddOverrideModal = () => {
    const [selectedUserId, setSelectedUserId] = useState('');
    const [overrideValue, setOverrideValue] = useState('');
    const [overrideLockState, setOverrideLockState] = useState('unlocked');

    if (!showAddOverrideModal || !currentOverrideSetting) return null;

    const { moduleId, settingId, settingName, settingType, settingOptions, defaultValue } = currentOverrideSetting;

    const handleAddOverride = () => {
      if (!selectedUserId) {
        alert('Please select a user');
        return;
      }
      if (!overrideValue && settingType !== 'toggle') {
        alert('Please provide an override value');
        return;
      }

      // Add the override
      setUserSetting(selectedUserId, moduleId, settingId, 'value', overrideValue || defaultValue);
      setUserSetting(selectedUserId, moduleId, settingId, 'lockState', overrideLockState);

      // Close modal and reset
      setShowAddOverrideModal(false);
      setSelectedUserId('');
      setOverrideValue('');
      setOverrideLockState('unlocked');
      setCurrentOverrideSetting(null);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Add User Override</h3>
            <button
              onClick={() => {
                setShowAddOverrideModal(false);
                setCurrentOverrideSetting(null);
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Setting Name */}
            <div className="p-4 bg-purple-50 rounded-lg">
              <p className="text-sm font-medium text-purple-900">Setting: {settingName}</p>
              <p className="text-xs text-purple-700 mt-1">
                Default value: {Array.isArray(defaultValue) ? defaultValue.join(', ') : String(defaultValue)}
              </p>
            </div>

            {/* User Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select User:</label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="">-- Select a user --</option>
                {mockUsers.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} {user.specialty ? `(${user.specialty})` : user.role ? `(${user.role})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Override Value */}
            {selectedUserId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Override Value:</label>
                {settingType === 'dropdown' && (
                  <select
                    value={overrideValue || defaultValue}
                    onChange={(e) => setOverrideValue(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    {settingOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                )}
                {settingType === 'toggle' && (
                  <div className="flex items-center gap-4">
                    {(settingOptions || ['True', 'False']).map(option => (
                      <label key={option} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="toggleValue"
                          value={option}
                          checked={(overrideValue || defaultValue) === option}
                          onChange={(e) => setOverrideValue(e.target.value)}
                          className="w-4 h-4 text-purple-600"
                        />
                        <span className="text-sm">{option}</span>
                      </label>
                    ))}
                  </div>
                )}
                {(settingType !== 'dropdown' && settingType !== 'toggle') && (
                  <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                    <p className="text-sm text-yellow-800">
                      This setting type ({settingType}) requires custom override handling. For now, enter a text value:
                    </p>
                    <input
                      type="text"
                      value={overrideValue}
                      onChange={(e) => setOverrideValue(e.target.value)}
                      placeholder="Enter override value"
                      className="mt-2 w-full px-4 py-2 border-2 border-gray-200 rounded-lg"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Lock State */}
            {selectedUserId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Lock State:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setOverrideLockState('unlocked')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      overrideLockState === 'unlocked'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Unlocked
                  </button>
                  <button
                    onClick={() => setOverrideLockState('locked-visible')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      overrideLockState === 'locked-visible'
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Locked Visible
                  </button>
                  <button
                    onClick={() => setOverrideLockState('locked-hidden')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      overrideLockState === 'locked-hidden'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Hidden
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => {
                setShowAddOverrideModal(false);
                setCurrentOverrideSetting(null);
              }}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddOverride}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Add Override
            </button>
          </div>
        </div>
      </div>
    );
  };

  const currentModule = settings[activeModule];

  // Left Navigation Component
  const LeftNavigation = () => (
    <div className="w-64 bg-white border-r border-gray-200 p-6 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Practice Settings</h2>
        <p className="text-sm text-gray-600">Configure defaults</p>
      </div>

      <nav className="space-y-1">
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Settings Modules</h3>
          {Object.keys(settings).map(moduleId => (
            <button
              key={moduleId}
              onClick={() => {
                setActiveModule(moduleId);
                setActiveView('settings');
              }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                activeView === 'settings' && activeModule === moduleId
                  ? 'bg-purple-50 text-purple-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {settings[moduleId].name}
            </button>
          ))}
        </div>

        <div className="pt-4 border-t border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Other</h3>
          <button
            onClick={() => setActiveView('users')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
              activeView === 'users'
                ? 'bg-purple-50 text-purple-700 font-medium'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Users className="w-4 h-4" />
            User Management
          </button>
          <button
            onClick={() => setActiveView('retrieve-consults')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
              activeView === 'retrieve-consults'
                ? 'bg-purple-50 text-purple-700 font-medium'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Archive className="w-4 h-4" />
            Retrieve Deleted Consults
          </button>
        </div>
      </nav>
    </div>
  );

  // Settings View Component
  const SettingsView = () => (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      {currentModule && (
        <>
          {/* Module Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{currentModule.name}</h1>
            <p className="text-gray-600">{currentModule.subtitle || 'Configure default values and PM access levels'}</p>
          </div>

          {/* Settings List */}
          <div className="space-y-6">
            {currentModule.settings.map(setting => renderSettingRow(activeModule, setting))}
          </div>
        </>
      )}
    </div>
  );

  // User Management View Component
  const UserManagementView = () => (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
        <p className="text-gray-600">Manage practice users and their permissions</p>
      </div>
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
          <p className="text-sm text-blue-800">
            User Management functionality will be integrated here. Ops has same access as PM.
          </p>
        </div>
      </div>
    </div>
  );

  // Retrieve Consults View Component
  const RetrieveConsultsView = () => (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Retrieve Deleted Consults</h1>
        <p className="text-gray-600">View and restore deleted consultation records</p>
      </div>
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
          <p className="text-sm text-blue-800">
            Retrieve Consults functionality will be integrated here. Ops has same access as PM.
          </p>
        </div>
      </div>
    </div>
  );

  // Main Component Return - No wrapper, just content
  return (
    <>
      {/* Main Layout - Full Width */}
      <div className="flex w-full">
        <LeftNavigation />
        {activeView === 'settings' ? (
          <SettingsView />
        ) : activeView === 'retrieve-consults' ? (
          <RetrieveConsultsView />
        ) : (
          <UserManagementView />
        )}
      </div>

      {/* Add Override Modal */}
      <AddOverrideModal />
    </>
  );
};

export default OpsSettingsView;
