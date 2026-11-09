'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Dictionary, Locale } from '@/lib/i18n/client'

interface HouseholdMember {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string | null
  id_type: 'passport' | 'national_id' | null
  country_of_residence: string | null
}

const emptyForm = {
  first_name: '',
  last_name: '',
  date_of_birth: '',
  id_type: '' as 'passport' | 'national_id' | '',
  id_number: '',
  country_of_residence: '',
}

export default function GuestsClient({ dict }: { dict: Dictionary; locale: Locale }) {
  const g = dict.guests
  const [members, setMembers] = useState<HouseholdMember[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadMembers = useCallback(async () => {
    const res = await fetch('/api/guest-profiles')
    if (res.ok) setMembers(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { loadMembers() }, [loadMembers])

  function openAdd() {
    setEditingId(null)
    setForm(emptyForm)
    setError(null)
    setShowForm(true)
  }

  function openEdit(m: HouseholdMember) {
    setEditingId(m.id)
    setForm({
      first_name: m.first_name,
      last_name: m.last_name,
      date_of_birth: m.date_of_birth ?? '',
      id_type: m.id_type ?? '',
      id_number: '',
      country_of_residence: m.country_of_residence ?? '',
    })
    setError(null)
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const payload = {
      first_name: form.first_name,
      last_name: form.last_name,
      date_of_birth: form.date_of_birth || null,
      id_type: form.id_type || null,
      id_number: form.id_number || undefined,
      country_of_residence: form.country_of_residence || null,
    }

    const url = editingId ? `/api/guest-profiles/${editingId}` : '/api/guest-profiles'
    const method = editingId ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? g.failedToSave)
      setSaving(false)
      return
    }

    setShowForm(false)
    await loadMembers()
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm(g.removeConfirm)) return
    await fetch(`/api/guest-profiles/${id}`, { method: 'DELETE' })
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }

  return (
    <div className="px-6 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-ink">{g.title}</h1>
          <p className="text-sm text-stone mt-1">{g.description}</p>
        </div>
        {!showForm && (
          <button
            onClick={openAdd}
            className="btn-primary"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            {g.addGuest}
          </button>
        )}
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div className="card p-6 mb-6">
          <h2 className="text-base font-semibold text-ink mb-4">
            {editingId ? g.editGuest : g.newGuest}
          </h2>
          {error && (
            <div className="mb-4 rounded-lg bg-danger-wash p-3">
              <p className="text-sm text-danger">{error}</p>
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink-soft mb-1">{g.firstName} *</label>
              <input
                type="text" required
                value={form.first_name}
                onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))}
                className="block w-full rounded-lg border-line-strong shadow-sm focus:border-tan focus:ring-tan/40 sm:text-sm border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-soft mb-1">{g.lastName} *</label>
              <input
                type="text" required
                value={form.last_name}
                onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))}
                className="block w-full rounded-lg border-line-strong shadow-sm focus:border-tan focus:ring-tan/40 sm:text-sm border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-soft mb-1">{g.dateOfBirth}</label>
              <input
                type="date"
                value={form.date_of_birth}
                onChange={(e) => setForm((p) => ({ ...p, date_of_birth: e.target.value }))}
                className="block w-full rounded-lg border-line-strong shadow-sm focus:border-tan focus:ring-tan/40 sm:text-sm border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-soft mb-1">{g.countryOfResidence} *</label>
              <input
                type="text" required
                value={form.country_of_residence}
                onChange={(e) => setForm((p) => ({ ...p, country_of_residence: e.target.value }))}
                placeholder={g.countryPlaceholder}
                className="block w-full rounded-lg border-line-strong shadow-sm focus:border-tan focus:ring-tan/40 sm:text-sm border px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-soft mb-1">{g.idType}</label>
              <select
                value={form.id_type}
                onChange={(e) => setForm((p) => ({ ...p, id_type: e.target.value as typeof form.id_type }))}
                className="block w-full rounded-lg border-line-strong shadow-sm focus:border-tan focus:ring-tan/40 sm:text-sm border px-3 py-2"
              >
                <option value="">{g.selectPlaceholder}</option>
                <option value="passport">{g.passport}</option>
                <option value="national_id">{g.nationalId}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-soft mb-1">
                {g.idNumber}{' '}
                {editingId && <span className="text-stone-light font-normal">{g.idNumberEdit}</span>}
              </label>
              <input
                type="text"
                value={form.id_number}
                onChange={(e) => setForm((p) => ({ ...p, id_number: e.target.value }))}
                className="block w-full rounded-lg border-line-strong shadow-sm focus:border-tan focus:ring-tan/40 sm:text-sm border px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2 flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-medium text-ink-soft bg-white border border-line-strong rounded-lg hover:bg-paper-sunken"
              >
                {g.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary"
              >
                {saving ? g.saving : editingId ? g.saveChanges : g.addGuest}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Guest list */}
      {loading ? (
        <p className="text-stone text-sm">{g.loading}</p>
      ) : members.length === 0 ? (
        <div className="card p-8 text-center">
          <svg className="mx-auto h-10 w-10 text-line-strong" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p className="mt-3 text-stone text-sm">{g.noGuests}</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="min-w-full divide-y divide-line">
            <thead className="bg-paper-sunken">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-stone uppercase tracking-wider">{g.tableNameHeader}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-stone uppercase tracking-wider">{g.tableDobHeader}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-stone uppercase tracking-wider">{g.tableCountryHeader}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-stone uppercase tracking-wider">{g.tableIdHeader}</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-paper-sunken">
                  <td className="px-6 py-4 text-sm font-medium text-ink">
                    {m.first_name} {m.last_name}
                  </td>
                  <td className="px-6 py-4 text-sm text-stone">
                    {m.date_of_birth ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-stone">
                    {m.country_of_residence ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-stone">
                    {m.id_type ? m.id_type.replace('_', ' ') : '—'}
                  </td>
                  <td className="px-6 py-4 text-right text-sm">
                    <button
                      onClick={() => openEdit(m)}
                      className="text-tan-deep hover:text-ink font-medium mr-4"
                    >
                      {g.edit}
                    </button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="text-red-500 hover:text-red-400 font-medium"
                    >
                      {g.remove}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
