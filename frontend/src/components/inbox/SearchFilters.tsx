import React, { useState } from 'react'
import { X, Calendar, Tag, Filter, Check } from 'lucide-react'

const SearchFilters: React.FC = () => {
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([])
  const [selectedStatus, setSelectedStatus] = useState<string[]>([])
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const priorities = [
    { id: 'urgent', label: 'Urgent', color: 'bg-error-red', count: 2 },
    { id: 'high', label: 'High', color: 'bg-halloween-orange', count: 3 },
    { id: 'normal', label: 'Normal', color: 'bg-warning-amber', count: 15 },
    { id: 'low', label: 'Low', color: 'bg-success-green', count: 8 },
  ]

  const statuses = [
    { id: 'unread', label: 'Unread', count: 5 },
    { id: 'read', label: 'Read', count: 23 },
    { id: 'archived', label: 'Archived', count: 12 },
  ]

  const tags = [
    { id: 'business', label: 'Business', color: 'bg-electric-violet' },
    { id: 'personal', label: 'Personal', color: 'bg-subtle-cyan' },
    { id: 'follow-up', label: 'Follow-up', color: 'bg-halloween-orange' },
    { id: 'urgent', label: 'Urgent', color: 'bg-error-red' },
    { id: 'meeting', label: 'Meeting', color: 'bg-success-green' },
    { id: 'document', label: 'Document', color: 'bg-warning-amber' },
  ]

  const togglePriority = (priorityId: string) => {
    setSelectedPriorities(prev =>
      prev.includes(priorityId)
        ? prev.filter(id => id !== priorityId)
        : [...prev, priorityId]
    )
  }

  const toggleStatus = (statusId: string) => {
    setSelectedStatus(prev =>
      prev.includes(statusId)
        ? prev.filter(id => id !== statusId)
        : [...prev, statusId]
    )
  }

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    )
  }

  const clearFilters = () => {
    setSelectedPriorities([])
    setSelectedStatus([])
    setDateRange({ start: '', end: '' })
    setSelectedTags([])
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-subtle-cyan" />
          <h3 className="text-lg font-semibold">Advanced Filters</h3>
        </div>
        <button
          onClick={clearFilters}
          className="text-sm text-soft-cream/60 hover:text-white transition-colors flex items-center space-x-1"
        >
          <X className="w-4 h-4" />
          <span>Clear all</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Priority filter */}
        <div>
          <h4 className="text-sm font-medium mb-3 text-soft-cream/90">Priority</h4>
          <div className="space-y-2">
            {priorities.map(priority => {
              const isSelected = selectedPriorities.includes(priority.id)
              return (
                <button
                  key={priority.id}
                  onClick={() => togglePriority(priority.id)}
                  className={`
                    w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all duration-200
                    ${isSelected 
                      ? 'bg-white/10 border border-electric-violet/50' 
                      : 'bg-white/5 hover:bg-white/10'
                    }
                  `}
                >
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${priority.color}`} />
                    <span className="text-sm">{priority.label}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-soft-cream/60">{priority.count}</span>
                    {isSelected && <Check className="w-4 h-4 text-electric-violet" />}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Status filter */}
        <div>
          <h4 className="text-sm font-medium mb-3 text-soft-cream/90">Status</h4>
          <div className="space-y-2">
            {statuses.map(status => {
              const isSelected = selectedStatus.includes(status.id)
              return (
                <button
                  key={status.id}
                  onClick={() => toggleStatus(status.id)}
                  className={`
                    w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all duration-200
                    ${isSelected 
                      ? 'bg-white/10 border border-electric-violet/50' 
                      : 'bg-white/5 hover:bg-white/10'
                    }
                  `}
                >
                  <span className="text-sm">{status.label}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-soft-cream/60">{status.count}</span>
                    {isSelected && <Check className="w-4 h-4 text-electric-violet" />}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Date range */}
        <div>
          <h4 className="text-sm font-medium mb-3 text-soft-cream/90 flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>Date Range</span>
          </h4>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-soft-cream/60 mb-1 block">From</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                className="input-field w-full text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-soft-cream/60 mb-1 block">To</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                className="input-field w-full text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div>
        <h4 className="text-sm font-medium mb-3 text-soft-cream/90 flex items-center space-x-2">
          <Tag className="w-4 h-4" />
          <span>Tags</span>
        </h4>
        <div className="flex flex-wrap gap-2">
          {tags.map(tag => {
            const isSelected = selectedTags.includes(tag.id)
            return (
              <button
                key={tag.id}
                onClick={() => toggleTag(tag.id)}
                className={`
                  px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200
                  ${isSelected 
                    ? `${tag.color} text-white` 
                    : 'bg-white/10 text-soft-cream/70 hover:text-white'
                  }
                `}
              >
                {tag.label}
                {isSelected && (
                  <X className="w-3 h-3 ml-1 inline" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Additional filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="has-tasks"
            className="w-4 h-4 rounded border-white/20 bg-white/10 checked:bg-electric-violet"
          />
          <label htmlFor="has-tasks" className="text-sm text-soft-cream/70">
            Has extracted tasks
          </label>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="has-followup"
            className="w-4 h-4 rounded border-white/20 bg-white/10 checked:bg-electric-violet"
          />
          <label htmlFor="has-followup" className="text-sm text-soft-cream/70">
            Requires follow-up
          </label>
        </div>
      </div>

      {/* Active filters display */}
      {(selectedPriorities.length > 0 || selectedStatus.length > 0 || selectedTags.length > 0 || dateRange.start || dateRange.end) && (
        <div className="pt-4 border-t border-white/10">
          <h4 className="text-sm font-medium mb-2 text-soft-cream/90">Active Filters</h4>
          <div className="flex flex-wrap gap-2">
            {selectedPriorities.map(priorityId => {
              const priority = priorities.find(p => p.id === priorityId)
              return priority ? (
                <div
                  key={priority.id}
                  className="px-3 py-1 rounded-full text-xs flex items-center space-x-1 bg-white/10"
                >
                  <div className={`w-2 h-2 rounded-full ${priority.color}`} />
                  <span>Priority: {priority.label}</span>
                  <button
                    onClick={() => togglePriority(priority.id)}
                    className="ml-1 hover:text-error-red transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : null
            })}
            
            {selectedStatus.map(statusId => {
              const status = statuses.find(s => s.id === statusId)
              return status ? (
                <div
                  key={status.id}
                  className="px-3 py-1 rounded-full text-xs flex items-center space-x-1 bg-white/10"
                >
                  <span>Status: {status.label}</span>
                  <button
                    onClick={() => toggleStatus(status.id)}
                    className="ml-1 hover:text-error-red transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : null
            })}
            
            {selectedTags.map(tagId => {
              const tag = tags.find(t => t.id === tagId)
              return tag ? (
                <div
                  key={tag.id}
                  className="px-3 py-1 rounded-full text-xs flex items-center space-x-1 bg-white/10"
                >
                  <div className={`w-2 h-2 rounded-full ${tag.color}`} />
                  <span>Tag: {tag.label}</span>
                  <button
                    onClick={() => toggleTag(tag.id)}
                    className="ml-1 hover:text-error-red transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : null
            })}
            
            {dateRange.start && (
              <div className="px-3 py-1 rounded-full text-xs flex items-center space-x-1 bg-white/10">
                <Calendar className="w-3 h-3" />
                <span>From: {dateRange.start}</span>
                <button
                  onClick={() => setDateRange(prev => ({ ...prev, start: '' }))}
                  className="ml-1 hover:text-error-red transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            
            {dateRange.end && (
              <div className="px-3 py-1 rounded-full text-xs flex items-center space-x-1 bg-white/10">
                <Calendar className="w-3 h-3" />
                <span>To: {dateRange.end}</span>
                <button
                  onClick={() => setDateRange(prev => ({ ...prev, end: '' }))}
                  className="ml-1 hover:text-error-red transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchFilters