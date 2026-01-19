'use client'

import { useState } from 'react'

interface Tab {
  id: string
  label: string
}

interface TabPanelProps {
  tabs: Tab[]
  children: Record<string, React.ReactNode>
  defaultTab?: string
}

export function TabPanel({ tabs, children, defaultTab }: TabPanelProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id)

  return (
    <div className="flex flex-col h-full">
      <div className="tab-list">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex-1 p-3 overflow-auto">
        {children[activeTab]}
      </div>
    </div>
  )
}
