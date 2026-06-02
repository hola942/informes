import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getActiveSchoolYear } from '../../lib/schoolYears'
import { listGroups, createGroup, updateGroup, deleteGroup } from '../../lib/groups'
import { EVALUATION_CATALOG } from '../../data/evaluationCatalog'
import { listTeachers } from '../../lib/teachers'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'
import { useToast } from '../../context/ToastContext'

const AGE_BANDS = [
  { value: 'infantil', label: 'Infantil' },
  { value: 'primaria', label: 'Primaria' },
  { value: 'secundaria', label: 'Secundaria / Teens' },
  { value: 'adultos', label: 'Adultos' },
]

const emptyForm = { name: '', level_label: '', book: '', age_band: '', teacher_id: '', evaluation_fields: [] }

export default function GruposPage() {
  const { claims } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [year, setYear] = useState(null)
  const [groups, setGroups] = useState([])
  const [editing, setEditing] = useState(null) // null | {} (nuevo) | group (editar)
  const [form, setForm] = useState(emptyForm)
  const [teachers, setTeachers] = useState([])
  const [customOpen, setCustomOpen] = useState(false)
  const [custom, setCustom] = useState({ label: '', type: 'select', options: 'A, B, C' })

  async function reload() {
    if (!claims?.academyId) return
    const y = await getActiveSchoolYear(claims.academyId)
    setYear(y)
    setGroups(y ? await listGroups(y.id) : [])
    setTeachers(await listTeachers(claims.academyId))
  }
  useEffect(() => { reload() }, [claims?.academyId])

  function openNew() { setForm(emptyForm); setEditing({}) }
  function openEdit(g) {
    setForm({ name: g.name, level_label: g.level_label || '', book: g.book || '', age_band: g.age_band || '', teacher_id: g.teacher_id || '', evaluation_fields: g.evaluation_fields || [] })
    setEditing(g)
  }

  function toggleField(cat) {
    setForm((f) => {
      const on = f.evaluation_fields.some((x) => x.key === cat.key)
      return { ...f, evaluation_fields: on
        ? f.evaluation_fields.filter((x) => x.key !== cat.key)
        : [...f.evaluation_fields, cat] }
    })
  }
  function addCustom() {
    if (!custom.label.trim()) return
    const key = 'custom_' + custom.label.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\W+/g, '_')
    const field = { key, label: custom.label.trim(), type: custom.type }
    if (custom.type === 'select') field.options = custom.options.split(',').map((o) => o.trim()).filter(Boolean)
    setForm((f) => ({ ...f, evaluation_fields: [...f.evaluation_fields, field] }))
    setCustom({ label: '', type: 'select', options: 'A, B, C' }); setCustomOpen(false)
  }

  async function onSave(e) {
    e.preventDefault()
    try {
      if (editing.id) {
        await updateGroup(editing.id, { name: form.name, level_label: form.level_label, book: form.book, age_band: form.age_band || null, teacher_id: form.teacher_id || null, evaluation_fields: form.evaluation_fields })
      } else {
        await createGroup({
          academy_id: claims.academyId, school_year_id: year.id,
          name: form.name, level_label: form.level_label || null, book: form.book || null,
          age_band: form.age_band || null, teacher_id: form.teacher_id || null, evaluation_fields: form.evaluation_fields,
        })
      }
      setEditing(null); reload(); toast.success('Grupo guardado')
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar el grupo')
    }
  }

  if (!year) return (
    <div className="p-8">
      <EmptyState title="No hay curso activo"
        text="Crea y activa un curso escolar para poder crear grupos."
        actionLabel="Crear curso" onAction={() => navigate('/cursos')} />
    </div>
  )

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Grupos <span className="text-[var(--color-muted)] text-base">· {year.name}</span></h1>
        <button onClick={openNew} className="btn-primary">Nuevo grupo</button>
      </div>

      <DataTable
        columns={[
          { key: 'name', label: 'Grupo' },
          { key: 'level_label', label: 'Nivel' },
          { key: 'age_band', label: 'Etapa', render: (r) => AGE_BANDS.find((b) => b.value === r.age_band)?.label || '—' },
          { key: 'fields', label: 'Criterios', render: (r) => (r.evaluation_fields || []).length },
        ]}
        rows={groups}
        empty="Aún no hay grupos en este curso."
        actions={(r) => (
          <span className="flex justify-end gap-3">
            <button onClick={() => navigate(`/grupos/${r.id}/evaluar`)} className="cursor-pointer font-medium text-[var(--color-primary)]">Evaluar</button>
            <button onClick={() => openEdit(r)} className="text-[var(--color-primary)]">Editar</button>
            <button onClick={async () => { if (confirm('¿Borrar grupo?')) { try { await deleteGroup(r.id); reload(); toast.success('Grupo borrado') } catch (err) { toast.error(err.message || 'No se pudo borrar') } } }}
              className="text-[var(--color-muted)] hover:text-red-400">Borrar</button>
          </span>
        )}
      />

      {editing && (
        <Modal title={editing.id ? 'Editar grupo' : 'Nuevo grupo'} onClose={() => setEditing(null)}>
          <form onSubmit={onSave} className="space-y-4">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del grupo" required
              className="input" />
            <div className="flex gap-3">
              <input value={form.level_label} onChange={(e) => setForm({ ...form, level_label: e.target.value })} placeholder="Nivel (A2, Starters…)"
                className="flex-1 rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
              <input value={form.book} onChange={(e) => setForm({ ...form, book: e.target.value })} placeholder="Libro (opcional)"
                className="flex-1 rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
            </div>
            <label className="block">
              <span className="mb-1 block text-sm text-[var(--color-muted)]">Etapa (la edad influye en cómo evalúa la IA)</span>
              <select value={form.age_band} onChange={(e) => setForm({ ...form, age_band: e.target.value })}
                className="input">
                <option value="">(selecciona etapa)</option>
                {AGE_BANDS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm text-[var(--color-muted)]">Profe</span>
              <select value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.target.value })}
                className="input">
                <option value="">(sin asignar)</option>
                {teachers.filter((t) => t.is_active).map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
              </select>
            </label>
            <div>
              <p className="mb-2 text-sm text-[var(--color-muted)]">Criterios de evaluación (marca los que use el grupo):</p>
              <div className="grid grid-cols-2 gap-1">
                {EVALUATION_CATALOG.map((cat) => {
                  const on = form.evaluation_fields.some((x) => x.key === cat.key)
                  return (
                    <label key={cat.key} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={on} onChange={() => toggleField(cat)} />
                      {cat.label}
                    </label>
                  )
                })}
              </div>
              {!customOpen ? (
                <button type="button" onClick={() => setCustomOpen(true)} className="mt-2 cursor-pointer text-sm text-[var(--color-primary)]">+ Añadir criterio propio</button>
              ) : (
                <div className="mt-3 space-y-2 rounded-xl border border-[var(--color-border)] p-3">
                  <input value={custom.label} onChange={(e) => setCustom({ ...custom, label: e.target.value })} placeholder="Nombre del criterio (p. ej. Cuidado del material)" className="input" />
                  <div className="flex gap-2">
                    <select value={custom.type} onChange={(e) => setCustom({ ...custom, type: e.target.value })} className="input w-auto">
                      <option value="select">Opciones</option>
                      <option value="number">Número</option>
                    </select>
                    {custom.type === 'select' && (
                      <input value={custom.options} onChange={(e) => setCustom({ ...custom, options: e.target.value })} placeholder="Opciones separadas por comas" className="input flex-1" />
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={addCustom} className="btn-primary">Añadir</button>
                    <button type="button" onClick={() => setCustomOpen(false)} className="btn-ghost">Cancelar</button>
                  </div>
                </div>
              )}
              {form.evaluation_fields.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1 text-xs text-[var(--color-muted)]">Criterios activos ({form.evaluation_fields.length}):</p>
                  <div className="flex flex-wrap gap-2">
                    {form.evaluation_fields.map((f) => (
                      <span key={f.key} className="flex items-center gap-1 rounded-full bg-[var(--color-surface-2)] px-3 py-1 text-xs">
                        {f.label}
                        <button type="button"
                          onClick={() => setForm((s) => ({ ...s, evaluation_fields: s.evaluation_fields.filter((x) => x.key !== f.key) }))}
                          className="text-[var(--color-muted)] hover:text-red-400">✕</button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button className="btn-primary">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
