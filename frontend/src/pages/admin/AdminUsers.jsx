import { useMemo, useState } from 'react'
import { getAllUsers, resetUserPassword, setUserStatus, updateUser } from '../../api/users'
import ConfirmDialog from '../../components/ConfirmDialog'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState } from '../../components/PageState'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import { asList, formatDate, titleCase } from '../../utils/format'
import { validateEmail, validateFullName, validatePassword, validatePhone, PASSWORD_RULES } from '../../utils/validation'

const isActive = (u) => u.active ?? u.isActive ?? true

function EditUserModal({ user, onClose, onSaved }) {
  const toast = useToast()
  const patient = user.role === 'PATIENT'
  const [form, setForm] = useState({ fullName: user.fullName || '', email: user.email || '', phone: user.phone || '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    const next = {
      fullName: validateFullName(form.fullName),
      email: validateEmail(form.email),
      phone: patient ? validatePhone(form.phone) : '',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    setSaving(true)
    try {
      const body = { fullName: form.fullName.trim(), email: form.email.trim() }
      if (patient) body.phone = form.phone.trim()
      await updateUser(user.userId, body)
      toast.success('Account updated.')
      onSaved()
    } catch (err) {
      if (err.errors) setErrors((c) => ({ ...c, ...err.errors }))
      setFormError(err.message)
      setSaving(false)
    }
  }

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({ ...errors, [k]: '' }) }

  return (
    <Modal title={`Edit ${titleCase(user.role)} account`} onClose={onClose}
      footer={<>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
      </>}>
      {formError && <div className="form-error" role="alert">{formError}</div>}
      <div className="form-field"><label htmlFor="eu-name">Full name</label><input id="eu-name" value={form.fullName} onChange={set('fullName')} />{errors.fullName && <span className="field-error">{errors.fullName}</span>}</div>
      <div className="form-field"><label htmlFor="eu-email">Email</label><input id="eu-email" type="email" value={form.email} onChange={set('email')} />{errors.email && <span className="field-error">{errors.email}</span>}</div>
      {patient && <div className="form-field"><label htmlFor="eu-phone">Phone</label><input id="eu-phone" value={form.phone} onChange={set('phone')} />{errors.phone && <span className="field-error">{errors.phone}</span>}</div>}
    </Modal>
  )
}

function ResetPasswordModal({ user, onClose }) {
  const toast = useToast()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    const problem = validatePassword(password)
    if (problem) return setError(problem)
    setSaving(true)
    try {
      await resetUserPassword(user.userId, password)
      toast.success(`Password reset for ${user.fullName}.`)
      onClose()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal title="Reset password" onClose={onClose}
      footer={<>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Resetting…' : 'Reset password'}</button>
      </>}>
      <p className="muted">Set a temporary password for {user.fullName}. Share it with them securely.</p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-field">
        <label htmlFor="rp-pass">New password</label>
        <input id="rp-pass" type="text" autoComplete="off" value={password} onChange={(e) => { setPassword(e.target.value); setError('') }} />
      </div>
      <ul className="password-rules">
        {PASSWORD_RULES.map((r) => <li key={r.id} className={r.test(password) ? 'met' : ''}>{r.label}</li>)}
      </ul>
    </Modal>
  )
}

function AdminUsers() {
  const toast = useToast()
  const [role, setRole] = useState('ALL')
  const [term, setTerm] = useState('')
  const [editing, setEditing] = useState(null)
  const [resetting, setResetting] = useState(null)
  const [toggling, setToggling] = useState(null)
  const [busy, setBusy] = useState(false)
  const state = useAsync(async () => asList(await getAllUsers()), [])

  const rows = useMemo(() => {
    const t = term.trim().toLowerCase()
    return (state.data || []).filter((u) =>
      (role === 'ALL' || u.role === role) &&
      (!t || u.fullName?.toLowerCase().includes(t) || u.email?.toLowerCase().includes(t)))
  }, [state.data, role, term])

  async function handleToggle() {
    setBusy(true)
    try {
      await setUserStatus(toggling.userId, !isActive(toggling))
      toast.success(isActive(toggling) ? 'Account deactivated.' : 'Account activated.')
      setToggling(null)
      state.reload()
    } catch (err) {
      toast.error(err.message)
      setToggling(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Users" subtitle="Patient, doctor and admin accounts." />
      <div className="toolbar">
        <input type="search" aria-label="Search users" placeholder="Search by name or email…" value={term} onChange={(e) => setTerm(e.target.value)} />
        <select aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="ALL">All roles</option>
          <option value="PATIENT">Patients</option>
          <option value="DOCTOR">Doctors</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      <AsyncView state={state} loadingLabel="Loading users…">
        {() => rows.length === 0 ? <EmptyState icon="👥" title="No users found">Try a different search or role.</EmptyState> : (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.userId}>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>{titleCase(u.role)}</td>
                    <td><span className={isActive(u) ? 'badge badge-green' : 'badge badge-grey'}>{isActive(u) ? 'Active' : 'Inactive'}</span></td>
                    <td>{u.createdAt ? formatDate(u.createdAt) : '—'}</td>
                    <td className="cell-actions">
                      {u.role !== 'ADMIN' && (
                        <>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(u)}>Edit</button>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setResetting(u)}>Reset password</button>
                          <button type="button" className={isActive(u) ? 'btn btn-danger-outline btn-sm' : 'btn btn-primary btn-sm'} onClick={() => setToggling(u)}>
                            {isActive(u) ? 'Deactivate' : 'Activate'}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AsyncView>

      {editing && <EditUserModal user={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); state.reload() }} />}
      {resetting && <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />}
      {toggling && (
        <ConfirmDialog
          title={isActive(toggling) ? 'Deactivate this account?' : 'Activate this account?'}
          confirmLabel={isActive(toggling) ? 'Yes, deactivate' : 'Yes, activate'}
          danger={isActive(toggling)}
          busy={busy}
          onConfirm={handleToggle}
          onCancel={() => setToggling(null)}
        >
          <p>{toggling.fullName} ({toggling.email}){isActive(toggling) ? " won't be able to log in until you activate the account again." : ' will be able to log in again.'}</p>
        </ConfirmDialog>
      )}
    </>
  )
}

export default AdminUsers
