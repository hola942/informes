import { describe, it, expect } from 'vitest'
import { parseStudentsCsv } from '../src/lib/csv.js'

describe('parseStudentsCsv', () => {
  it('separador coma + cabeceras con acentos/mayúsculas', () => {
    const csv = 'Nombre,Apellidos,Edad,Email_padres,Id_externo\nMaría,García,8,m@x.com,EXT1'
    const { rows, errors } = parseStudentsCsv(csv)
    expect(errors).toHaveLength(0)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toEqual({ first_name: 'María', last_name: 'García', age: 8, parent_email: 'm@x.com', external_id: 'EXT1' })
  })
  it('separador punto y coma', () => {
    const csv = 'nombre;apellidos;edad;email_padres;id_externo\nJuan;Pérez;;;'
    const { rows } = parseStudentsCsv(csv)
    expect(rows[0].first_name).toBe('Juan')
    expect(rows[0].last_name).toBe('Pérez')
    expect(rows[0].age).toBe(null)
    expect(rows[0].external_id).toBe(null)
  })
  it('fila sin nombre -> error, no se incluye', () => {
    const csv = 'nombre,apellidos\n,SinNombre'
    const { rows, errors } = parseStudentsCsv(csv)
    expect(rows).toHaveLength(0)
    expect(errors).toHaveLength(1)
  })
})
