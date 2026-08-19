'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchHISSettings, HISOrgSettings } from '@/lib/his-api';
import { supabase } from '@/lib/supabase';

interface OrgContextType {
  settings: HISOrgSettings;
  userName: string;
  refreshSettings: () => Promise<void>;
  updateOrgName: (name: string) => void;
  setUserName: (name: string) => void;
}

const defaultSettings: HISOrgSettings = {
  org_name: 'Apollo Blood Centre',
  org_type: 'Hospital Blood Centre',
  location: 'Metro Wing A, New Delhi',
  emergency_contact: '+91 98765 43210',
  min_reserve_threshold: 10,
  critical_threshold: 5,
  forecast_horizon_days: 7,
  expiry_threshold_days: 5,
  api_key: 'bb_live_9a8f2k4m1n',
  integration_endpoint: 'https://api.bloodbridge.ai/v1',
  notification_email: 'alerts@apolloblood.org',
  notification_sms: '+91 98765 43210'
};

const OrgContext = createContext<OrgContextType>({
  settings: defaultSettings,
  userName: 'Dr. S. Jenkins',
  refreshSettings: async () => {},
  updateOrgName: () => {},
  setUserName: () => {}
});

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<HISOrgSettings>(defaultSettings);
  const [userName, setUserNameState] = useState<string>('Dr. S. Jenkins');

  const loadSettings = async () => {
    try {
      const data = await fetchHISSettings();
      if (data && data.org_name) {
        setSettings(data);
      }
    } catch (e) {
      console.warn('Failed to load org settings:', e);
    }
  };

  useEffect(() => {
    loadSettings();

    // Check stored user name in localStorage first
    const storedName = localStorage.getItem('bloodbridge_user_name');
    if (storedName) {
      setUserNameState(storedName);
    }

    // Check Supabase Auth user session
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user) {
          const meta = data.user.user_metadata || {};
          const name = meta.full_name || meta.name || data.user.email?.split('@')[0];
          if (name) {
            setUserNameState(name);
            localStorage.setItem('bloodbridge_user_name', name);
          }
        }
      });
    }

    const handleUpdate = () => {
      loadSettings();
      const latestName = localStorage.getItem('bloodbridge_user_name');
      if (latestName) setUserNameState(latestName);
    };

    window.addEventListener('bloodbridge_his_updated', handleUpdate);
    return () => {
      window.removeEventListener('bloodbridge_his_updated', handleUpdate);
    };
  }, []);

  const updateOrgName = (name: string) => {
    setSettings((prev) => ({ ...prev, org_name: name }));
  };

  const setUserName = (name: string) => {
    setUserNameState(name);
    localStorage.setItem('bloodbridge_user_name', name);
  };

  return (
    <OrgContext.Provider value={{ settings, userName, refreshSettings: loadSettings, updateOrgName, setUserName }}>
      {children}
    </OrgContext.Provider>
  );
}

export function useOrg() {
  return useContext(OrgContext);
}
