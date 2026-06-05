import { useState, useCallback } from 'react'
import { useNova } from '../store/NovaContext'
import { Plus, Trash2, Check, Edit2 } from 'lucide-react'
import type { Profile } from '../store/config'

export default function ProfilesPage(): JSX.Element {
  const { state, activeProfile, setActiveProfile, addProfile, deleteProfile, updateProfile } = useNova()

  return (
    <div className="flex flex-col gap-5 max-w-2xl animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Profiles</h1>
          <p className="text-xs text-text-muted mt-0.5">Save and switch between named configurations</p>
        </div>
        <button
          onClick={addProfile}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium
            text-accent transition-all duration-150 hover:text-text-primary"
          style={{
            background: 'rgba(124,108,255,0.12)',
            border: '1px solid rgba(124,108,255,0.25)',
          }}
        >
          <Plus size={13} />
          New profile
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {state.config.profiles.map((profile) => (
          <ProfileRow
            key={profile.id}
            profile={profile}
            isActive={profile.id === state.config.activeProfileId}
            onSelect={() => setActiveProfile(profile.id)}
            onDelete={() => deleteProfile(profile.id)}
            onRename={(name) => updateProfile({ ...profile, name })}
            canDelete={state.config.profiles.length > 1}
          />
        ))}
      </div>

      {/* Active profile summary */}
      <div
        className="rounded-xl p-4"
        style={{ background: 'rgba(124,108,255,0.06)', border: '1px solid rgba(124,108,255,0.12)' }}
      >
        <div className="text-xs font-semibold text-accent mb-3 tracking-wide uppercase">
          Active — {activeProfile.name}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <MiniStat label="Mode" value={activeProfile.aim.mode} />
          <MiniStat label="Strength" value={`${activeProfile.aim.strength}%`} />
          <MiniStat label="FOV" value={`${activeProfile.aim.fov}px`} />
          <MiniStat label="Smoothing" value={`${activeProfile.aim.smoothing}%`} />
          <MiniStat label="Bone" value={activeProfile.target.bonePriority} />
          <MiniStat label="Confidence" value={`${(activeProfile.target.confidence * 100).toFixed(0)}%`} />
        </div>
      </div>
    </div>
  )
}

// ─── Profile row ──────────────────────────────────────────────────────────────

function ProfileRow({
  profile,
  isActive,
  onSelect,
  onDelete,
  onRename,
  canDelete,
}: {
  profile: Profile
  isActive: boolean
  onSelect: () => void
  onDelete: () => void
  onRename: (name: string) => void
  canDelete: boolean
}): JSX.Element {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile.name)

  const commitRename = useCallback(() => {
    if (draft.trim()) onRename(draft.trim())
    else setDraft(profile.name)
    setEditing(false)
  }, [draft, onRename, profile.name])

  return (
    <div
      className="glass rounded-xl px-4 py-3.5 flex items-center gap-3 cursor-pointer
        transition-all duration-150 select-none"
      style={isActive ? {
        borderColor: '#7c6cff40',
        boxShadow: '0 0 16px #7c6cff11',
      } : {}}
      onClick={!editing ? onSelect : undefined}
    >
      {/* Active indicator */}
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: isActive ? '#7c6cff' : 'rgba(255,255,255,0.1)' }}
      />

      {/* Name / inline editor */}
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitRename()
            if (e.key === 'Escape') { setDraft(profile.name); setEditing(false) }
          }}
          className="flex-1 bg-transparent text-sm font-medium text-text-primary
            border-b border-accent/40 focus:outline-none pb-0.5"
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <span className={`flex-1 text-sm font-medium ${isActive ? 'text-text-primary' : 'text-text-secondary'}`}>
          {profile.name}
        </span>
      )}

      {/* Quick stats */}
      <div className="flex items-center gap-3 text-[10px] font-mono text-text-muted">
        <span>{profile.aim.mode}</span>
        <span>{profile.aim.strength}%</span>
        <span className="capitalize">{profile.target.bonePriority}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 no-drag" onClick={(e) => e.stopPropagation()}>
        {isActive && <Check size={13} className="text-accent mr-1" />}
        <button
          onClick={() => { setDraft(profile.name); setEditing(true) }}
          className="w-7 h-7 flex items-center justify-center rounded-lg
            text-text-muted hover:text-text-secondary hover:bg-white/5 transition-all"
          title="Rename"
        >
          <Edit2 size={12} />
        </button>
        {canDelete && (
          <button
            onClick={onDelete}
            className="w-7 h-7 flex items-center justify-center rounded-lg
              text-text-muted hover:text-crimson-nova hover:bg-crimson-muted transition-all"
            title="Delete profile"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] uppercase tracking-wider text-text-muted">{label}</span>
      <span className="text-xs font-mono text-text-secondary capitalize">{value}</span>
    </div>
  )
}
