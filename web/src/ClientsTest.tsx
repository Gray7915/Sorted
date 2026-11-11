import { useState } from 'react'

type Client = {
  id: string
  name: string
  email: string | null
  phone: string | null
  isArchived: boolean
}

export default function ClientsTest() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function loadClients() {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/clients')
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`)
      }
      const data: Client[] = await response.json()
      setClients(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button onClick={loadClients} disabled={loading}>
        {loading ? 'Loading...' : 'Load clients'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <ul>
        {clients.map((c) => (
          <li key={c.id}>
            {c.name} {c.email && `(${c.email})`}
          </li>
        ))}
      </ul>
    </div>
  )
}