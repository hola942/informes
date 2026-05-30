import { supabase } from './supabase'

export async function getMyAcademy(academyId) {
  const { data, error } = await supabase
    .from('academies').select('*').eq('id', academyId).single()
  if (error) throw error
  return data
}

export async function updateAcademy(academyId, patch) {
  const { error } = await supabase
    .from('academies').update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', academyId)
  if (error) throw error
}

export async function uploadLogo(academyId, file) {
  const { ref, uploadBytes, getDownloadURL } = await import('firebase/storage')
  const { storage } = await import('./firebase')
  const r = ref(storage, `logos/${academyId}/${file.name}`)
  await uploadBytes(r, file)
  return await getDownloadURL(r)
}
