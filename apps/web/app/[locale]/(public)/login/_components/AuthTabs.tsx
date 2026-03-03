'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

type Tab = 'login' | 'register';

export function AuthTabs() {
  const t = useTranslations('Auth');
  const [activeTab, setActiveTab] = useState<Tab>('login');

  return (
    <div className="mt-4">
      <div role="tablist" className="tabs tabs-bordered">
        <button
          role="tab"
          className={`tab ${activeTab === 'login' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('login')}
        >
          {t('login')}
        </button>
        <button
          role="tab"
          className={`tab ${activeTab === 'register' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('register')}
        >
          {t('register')}
        </button>
      </div>

      <div className="mt-6">
        {activeTab === 'login' ? (
          <LoginForm onSwitchToRegister={() => setActiveTab('register')} />
        ) : (
          <RegisterForm onSwitchToLogin={() => setActiveTab('login')} />
        )}
      </div>
    </div>
  );
}
