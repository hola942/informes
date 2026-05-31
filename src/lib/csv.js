const HEADER_MAP = {
  nombre: 'first_name',
  apellidos: 'last_name',
  edad: 'age',
  email_padres: 'parent_email',
  emailpadres: 'parent_email',
  id_externo: 'external_id',
  idexterno: 'external_id',
}

function normalize(h) {
  return h.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '_')
}

// Parser simple por líneas. No soporta comas dentro de campos entrecomillados
// (suficiente para CSVs de alumnos exportados de Excel). Detecta , o ; y quita BOM.
export function parseStudentsCsv(text) {
  const clean = (text || '').replace(/^﻿/, '')
  const lines = clean.split(/\r?\n/).filter((l) => l.trim() !== '')
  if (lines.length === 0) return { rows: [], errors: ['CSV vacío'] }
  const semis = (lines[0].match(/;/g) || []).length
  const commas = (lines[0].match(/,/g) || []).length
  const delim = semis >= commas && semis > 0 ? ';' : ','
  const headers = lines[0].split(delim).map((h) => HEADER_MAP[normalize(h)] || normalize(h))
  const rows = []
  const errors = []
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(delim)
    const r = {}
    headers.forEach((h, j) => { r[h] = (cells[j] || '').trim() })
    if (!r.first_name) { errors.push(`Fila ${i + 1}: falta el nombre`); continue }
    rows.push({
      first_name: r.first_name,
      last_name: r.last_name || null,
      age: r.age ? Number(r.age) : null,
      parent_email: r.parent_email || null,
      external_id: r.external_id || null,
    })
  }
  return { rows, errors }
}
