import { useState, useEffect, useCallback } from 'react';
import { getSettings, saveSettings } from '../storage';
import { DEFAULT_SETTINGS } from '../constants';

export const useSettings = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    const s = await getSettings();
    setSettings(s);
    setLoading(false);
  };

  const updateSetting = useCallback(
    async (key, value) => {
      const updated = { ...settings, [key]: value };
      setSettings(updated);
      await saveSettings(updated);
    },
    [settings]
  );

  const updateSettings = useCallback(
    async (updates) => {
      const updated = { ...settings, ...updates };
      setSettings(updated);
      await saveSettings(updated);
    },
    [settings]
  );

  return { settings, loading, updateSetting, updateSettings, reload: loadSettings };
};
