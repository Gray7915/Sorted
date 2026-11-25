import { useState } from 'react'

type Firm = {
  id: string
  name: string
  license: string | null
  roundingMinutes: number
  aiEnabled: boolean
}

const ROUNDING_OPTIONS = [1, 5, 6, 10, 15, 30]

export default function FirmTest() {
  const [name, setName] = useState('')
  const [license, setLicense] = useState('')
  const [roundingMinutes, setRoundingMinutes] = useState(6)
  const [aiEnabled, setAiEnabled] = useState(false)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [created, setCreated] = useState<Firm | null>(null)

  async function createFirm() {
    setSaving(true)
    setError(null)
    setFieldErrors({})
    setCreated(null)
    try {
      const response = await fetch('/api/firm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          license: license || null,
          roundingMinutes,
          aiEnabled,
        }),
      })

      if (response.status === 400) {
        const problem = await response.json()
        setFieldErrors(problem.errors ?? {})
        return
      }
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`)
      }

      const firm: Firm = await response.json()
      setCreated(firm)
      setName('')
      setLicense('')
      setRoundingMinutes(6)
      setAiEnabled(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 360 }}>
      <label>
        Firm name
        <input value={name} onChange={(e) => setName(e.target.value)} />
        {fieldErrors.name && <span style={{ color: 'red' }}>{fieldErrors.name[0]}</span>}
      </label>

      <label>
        License (optional)
        <input value={license} onChange={(e) => setLicense(e.target.value)} />
      </label>

      <label>
        Rounding (minutes)
        <select
          value={roundingMinutes}
          onChange={(e) => setRoundingMinutes(Number(e.target.value))}
        >
          {ROUNDING_OPTIONS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        {fieldErrors.roundingMinutes && (
          <span style={{ color: 'red' }}>{fieldErrors.roundingMinutes[0]}</span>
        )}
      </label>

      <label>
        <input
          type="checkbox"
          checked={aiEnabled}
          onChange={(e) => setAiEnabled(e.target.checked)}
        />
        AI enabled
      </label>

      <button onClick={createFirm} disabled={saving}>
        {saving ? 'Saving...' : 'Create firm'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {created && <p style={{ color: 'green' }}>Created "{created.name}" (id: {created.id})</p>}
    </div>
  )
}