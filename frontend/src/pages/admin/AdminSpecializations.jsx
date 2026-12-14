import { useState } from 'react'
import { createSpecialization, deleteSpecialization, getSpecializations, updateSpecialization } from '../../api/doctors'
import ConfirmDialog from '../../components/ConfirmDialog'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState } from '../../components/PageState'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import { asList } from '../../utils/format'

const specId = (s) => s.id ?? s.specializationId

function AdminSpecializations() {
  const toast = useToast()
  const [editing, setEditing] = useState(null) // null | 'new' | spec
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const state = useAsync(async () => asList(await getSpecializations()), [])

  function openEditor(target) {
    setEditing(target)
    setName(target === 'new' ? '' : target.name)
    setError('')
  }

  async function save() {
    if (!name.trim()) return setError('Enter a name.')
    setSaving(true)
    try {
      if (editing === 'new') await createSpecialization({ name: name.trim() })
      else await updateSpecialization(specId(editing), { name: name.trim() })
      toast.success(editing === 'new' ? 'Specialization added.' : 'Specialization updated.')
      setEditing(null)
      state.reload()
    } catch (err) {
      setError(err.status === 409 ? 'A specialization with this name already exists.' : err.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    setBusy(true)
    try {
      await deleteSpecialization(specId(deleting))
      toast.success('Specialization deleted.')
      setDeleting(null)
      state.reload()
    } catch (err) {
      toast.error(err.message)
      setDeleting(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Specializations" subtitle="Each doctor has exactly one specialization."
        action={<button type="button" className="btn btn-primary" onClick={() => openEditor('new')}>+ Add specialization</button>} />
      <AsyncView state={state} loadingLabel="Loading specializations…">
        {(specs) => specs.length === 0 ? <EmptyState icon="🏷️" title="No specializations yet">Add one so doctors can be assigned to it.</EmptyState> : (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Name</th><th></th></tr></thead>
              <tbody>
                {specs.map((s) => (
                  <tr key={specId(s)}>
                    <td>{s.name}</td>
                    <td className="cell-actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditor(s)}>Rename</button>
                      <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setDeleting(s)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AsyncView>

      {editing && (
        <Modal title={editing === 'new' ? 'Add specialization' : 'Rename specialization'} onClose={() => setEditing(null)}
          footer={<>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          </>}>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="form-field">
            <label htmlFor="spec-name">Name</label>
            <input id="spec-name" value={name} onChange={(e) => { setName(e.target.value); setError('') }} />
          </div>
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog title="Delete this specialization?" confirmLabel="Yes, delete" danger busy={busy} onConfirm={remove} onCancel={() => setDeleting(null)}>
          <p>“{deleting.name}” will be removed. This fails if doctors still use it.</p>
        </ConfirmDialog>
      )}
    </>
  )
}

export default AdminSpecializations
