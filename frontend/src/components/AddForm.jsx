import { useState } from 'react'

export default function AddForm({ placeholder, onAdd }) {
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!value.trim() || busy) return
    setBusy(true)
    if (await onAdd(value.trim())) setValue('')
    setBusy(false)
  }
  return (
    <form className="add" onSubmit={submit}>
      <input value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      <button disabled={busy}>Qo‘shish</button>
    </form>
  )
}
