import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getMyAcademy, updateAcademy, uploadLogo } from '../../lib/academy'

const TABS = ['Email', 'Branding', 'Secciones individual', 'Secciones grupal']

export default function ConfiguracionPage() {
  const { claims } = useAuth()
  const [tab, setTab] = useState(TABS[0])
  const [academy, setAcademy] = useState(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (claims?.academyId) getMyAcademy(claims.academyId).then(setAcademy)
  }, [claims?.academyId])

  if (!academy) return <div className="p-8 text-[var(--color-muted)]">Cargando…</div>

  function set(patch) { setAcademy((a) => ({ ...a, ...patch })); setSaved(false) }

  async function save(fields) {
    await updateAcademy(academy.id, fields)
    setSaved(true)
  }

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-semibold">Configuración</h1>
      <div className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-1.5 text-sm ${tab === t ? 'bg-[var(--color-surface-2)] text-white' : 'text-[var(--color-muted)]'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Email' && (
        <Section onSave={() => save({
          email_from_name: academy.email_from_name,
          email_local_part: academy.email_local_part,
          email_reply_to: academy.email_reply_to,
        })} saved={saved}>
          <Field label="Nombre remitente" value={academy.email_from_name || ''}
            onChange={(v) => set({ email_from_name: v })} />
          <Field label="Local-part (academiax@…)" value={academy.email_local_part || academy.slug}
            onChange={(v) => set({ email_local_part: v })} />
          <Field label="Reply-to (correo real)" value={academy.email_reply_to || ''}
            onChange={(v) => set({ email_reply_to: v })} />
        </Section>
      )}

      {tab === 'Branding' && (
        <Section onSave={() => save({
          primary_color: academy.primary_color,
          secondary_color: academy.secondary_color,
          logo_url: academy.logo_url,
        })} saved={saved}>
          <div className="flex items-center gap-4">
            {academy.logo_url && <img src={academy.logo_url} alt="logo" className="h-12 rounded" />}
            <input type="file" accept="image/*" onChange={async (e) => {
              const f = e.target.files?.[0]; if (!f) return
              const url = await uploadLogo(academy.id, f); set({ logo_url: url })
            }} />
          </div>
          <ColorField label="Color primario" value={academy.primary_color}
            onChange={(v) => set({ primary_color: v })} />
          <ColorField label="Color secundario" value={academy.secondary_color}
            onChange={(v) => set({ secondary_color: v })} />
        </Section>
      )}

      {tab === 'Secciones individual' && (
        <SectionsEditor list={academy.report_sections}
          onChange={(v) => set({ report_sections: v })}
          onSave={() => save({ report_sections: academy.report_sections })} saved={saved} />
      )}

      {tab === 'Secciones grupal' && (
        <SectionsEditor list={academy.group_report_sections}
          onChange={(v) => set({ group_report_sections: v })}
          onSave={() => save({ group_report_sections: academy.group_report_sections })} saved={saved} />
      )}
    </div>
  )
}

function Section({ children, onSave, saved }) {
  return (
    <div className="max-w-lg space-y-4">
      {children}
      <div className="flex items-center gap-3">
        <button onClick={onSave}
          className="rounded-lg bg-[var(--color-primary)] px-4 py-2 font-medium text-black">Guardar</button>
        {saved && <span className="text-sm text-green-400">Guardado ✓</span>}
      </div>
    </div>
  )
}

function Field({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-[var(--color-muted)]">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
    </label>
  )
}

function ColorField({ label, value, onChange }) {
  return (
    <label className="flex items-center justify-between">
      <span className="text-sm text-[var(--color-muted)]">{label}</span>
      <input type="color" value={value || '#000000'} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function SectionsEditor({ list, onChange, onSave, saved }) {
  return (
    <Section onSave={onSave} saved={saved}>
      {(list || []).map((s, i) => (
        <div key={i} className="flex gap-2">
          <input value={s} onChange={(e) => {
            const next = [...list]; next[i] = e.target.value; onChange(next)
          }} className="flex-1 rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
          <button onClick={() => onChange(list.filter((_, j) => j !== i))}
            className="rounded-lg px-3 text-[var(--color-muted)] hover:text-red-400">✕</button>
        </div>
      ))}
      <button onClick={() => onChange([...(list || []), 'Nueva sección'])}
        className="text-sm text-[var(--color-primary)]">+ Añadir sección</button>
    </Section>
  )
}
