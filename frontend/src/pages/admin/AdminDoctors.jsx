
import { useState } from 'react'
import { createDoctorAccount, getAllUsers } from '../../api/users'
import { createDoctorProfile, getDoctors, getSpecializations, updateDoctorProfile } from '../../api/doctors'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState } from '../../components/PageState'
import { RatingSummary } from '../../components/Stars'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import { asList, formatMoney } from '../../utils/format'
import { PASSWORD_RULES, validateEmail, validateFullName, validatePassword } from '../../utils/validation'

const specId = (s) => s.id ?? s.specializationId

function DoctorFormModal({ doctor, existingUser, specializations, onClose, onSaved }) {
  const toast = useToast()
  const editing = !!doctor
  const completing = !!existingUser

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    specializationId: doctor?.specializationId ?? '',
    consultationFee: doctor?.consultationFee ?? '',
    bio: doctor?.bio ?? '',
    active: doctor?.active ?? true,
  })

  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value })
    setErrors({ ...errors, [k]: '' })
  }

  const currentSpecId = form.specializationId !== ''
    ? form.specializationId
    : specializations.find((s) => s.name === doctor?.specialization)?.id ?? ''

  async function save() {
    const next = {
      fullName: editing || completing ? '' : validateFullName(form.fullName),
      email: editing || completing ? '' : validateEmail(form.email),
      password: editing || completing ? '' : validatePassword(form.password),
      specializationId: currentSpecId === '' ? 'Choose a specialization.' : '',
      consultationFee:
        form.consultationFee !== '' && Number(form.consultationFee) > 0
          ? ''
          : 'Enter a fee greater than 0.',
    }

    setErrors(next)
    if (Object.values(next).some(Boolean)) return

    setSaving(true)
    setFormError('')

    const profile = {
      specializationId: Number(currentSpecId),
      consultationFee: Number(form.consultationFee),
      bio: form.bio.trim(),
    }

    try {
      if (editing) {
        await updateDoctorProfile(doctor.doctorId, {
          ...profile,
          active: !!form.active,
        })
        toast.success('Doctor profile updated.')
      } else if (completing) {
        await createDoctorProfile({
          userId: existingUser.userId,
          fullName: existingUser.fullName,
          ...profile,
        })
        toast.success('Missing doctor profile created.')
      } else {
        const account = await createDoctorAccount({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
        })

        try {
          await createDoctorProfile({
            userId: account.userId,
            fullName: account.fullName || form.fullName.trim(),
            ...profile,
          })
        } catch (err) {
          setFormError(
            `The login account for ${account.fullName || form.fullName} was created, but its doctor profile could not be created. Do not create another account. Close this dialog and use "Complete missing profile" to finish this account. Details: ${err.message}`
          )
          setSaving(false)
          return
        }

        toast.success('Doctor account and profile created.')
      }

      onSaved()
    } catch (err) {
      if (err.errors) {
        setErrors((current) => ({ ...current, ...err.errors }))
      }

      setFormError(
        err.status === 409
          ? 'A user or doctor profile with this information already exists.'
          : err.message
      )
      setSaving(false)
    }
  }

  const err = (k) => errors[k] && <span className="field-error">{errors[k]}</span>

  const modalTitle = editing
    ? `Edit ${doctor.fullName}`
    : completing
      ? `Complete profile for ${existingUser.fullName}`
      : 'Create doctor account'

  const submitLabel = saving
    ? 'Saving...'
    : editing
      ? 'Save changes'
      : completing
        ? 'Create profile'
        : 'Create doctor'

  return (
    <Modal
      wide
      title={modalTitle}
      onClose={saving ? () => {} : onClose}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={save}
            disabled={saving}
          >
            {submitLabel}
          </button>
        </>
      }
    >
      {formError && <div className="form-error" role="alert">{formError}</div>}

      {completing && (
        <p>
          This login account already exists. You are only creating its missing
          doctor profile; no new login account will be created.
        </p>
      )}

      <div className="form-grid">
        {!editing && !completing && (
          <>
            <div className="form-field">
              <label htmlFor="d-name">Full name</label>
              <input
                id="d-name"
                value={form.fullName}
                onChange={set('fullName')}
              />
              {err('fullName')}
            </div>

            <div className="form-field">
              <label htmlFor="d-email">Login email</label>
              <input
                id="d-email"
                type="email"
                value={form.email}
                onChange={set('email')}
              />
              {err('email')}
            </div>

            <div className="form-field span-2">
              <label htmlFor="d-pass">Temporary password</label>
              <input
                id="d-pass"
                type="text"
                autoComplete="off"
                value={form.password}
                onChange={set('password')}
              />
              {err('password')}
              <ul className="password-rules">
                {PASSWORD_RULES.map((r) => (
                  <li
                    key={r.id}
                    className={r.test(form.password) ? 'met' : ''}
                  >
                    {r.label}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        <div className="form-field">
          <label htmlFor="d-spec">Specialization</label>
          <select
            id="d-spec"
            value={currentSpecId}
            onChange={set('specializationId')}
          >
            <option value="" disabled>Select...</option>
            {specializations.map((s) => (
              <option key={specId(s)} value={specId(s)}>
                {s.name}
              </option>
            ))}
          </select>
          {err('specializationId')}
        </div>

        <div className="form-field">
          <label htmlFor="d-fee">Consultation fee (EGP)</label>
          <input
            id="d-fee"
            type="number"
            min="0"
            step="1"
            value={form.consultationFee}
            onChange={set('consultationFee')}
          />
          {err('consultationFee')}
        </div>

        <div className="form-field span-2">
          <label htmlFor="d-bio">Biography</label>
          <textarea
            id="d-bio"
            rows={3}
            value={form.bio}
            onChange={set('bio')}
          />
        </div>

        {editing && (
          <label className="check span-2">
            <input
              type="checkbox"
              checked={!!form.active}
              onChange={(e) =>
                setForm({ ...form, active: e.target.checked })
              }
            />
            Profile is active and visible to patients
          </label>
        )}
      </div>
    </Modal>
  )
}

function AdminDoctors() {
  const [modal, setModal] = useState(null)

  const state = useAsync(async () => {
    const [doctors, specs, users] = await Promise.all([
      getDoctors({ includeInactive: true }),
      getSpecializations(),
      getAllUsers(),
    ])

    return {
      doctors: asList(doctors),
      specs: asList(specs).map((s) => ({ ...s, id: specId(s) })),
      users: asList(users),
    }
  }, [])

  function reloadAndClose() {
    setModal(null)
    state.reload()
  }

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Create doctor accounts and manage professional profiles."
        action={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setModal({ type: 'create' })}
          >
            + Create doctor
          </button>
        }
      />

      <AsyncView state={state} loadingLabel="Loading doctors...">
        {({ doctors, specs, users }) => {
          const profileUserIds = new Set(
            doctors.map((doctor) => Number(doctor.userId))
          )

          const pendingAccounts = users.filter(
            (user) =>
              user.role === 'DOCTOR' &&
              user.active === true &&
              !profileUserIds.has(Number(user.userId))
          )

          return (
            <>
              <section className="section">
                <h2>Accounts awaiting doctor profiles</h2>
                <p>
                  These active doctor login accounts do not have a doctor
                  profile yet. Complete their profiles without creating
                  duplicate accounts.
                </p>

                {pendingAccounts.length === 0 ? (
                  <p className="muted">
                    No active doctor accounts are missing profiles.
                  </p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Doctor account</th>
                          <th>Email</th>
                          <th>User ID</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingAccounts.map((user) => (
                          <tr key={user.userId}>
                            <td>{user.fullName}</td>
                            <td>{user.email}</td>
                            <td>{user.userId}</td>
                            <td className="cell-actions">
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  setModal({
                                    type: 'complete',
                                    user,
                                  })
                                }
                              >
                                Complete profile
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="section">
                <h2>Doctor profiles</h2>

                {doctors.length === 0 ? (
                  <EmptyState
                    icon="🩺"
                    title="No doctors yet"
                  >
                    Create the first doctor account to get started.
                  </EmptyState>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Doctor</th>
                          <th>Specialization</th>
                          <th>Fee</th>
                          <th>Rating</th>
                          <th>Status</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {doctors.map((d) => (
                          <tr key={d.doctorId}>
                            <td>{d.fullName}</td>
                            <td>{d.specialization}</td>
                            <td>{formatMoney(d.consultationFee)}</td>
                            <td>
                              <RatingSummary rating={d.averageRating} />
                            </td>
                            <td>
                              <span
                                className={
                                  d.active === false
                                    ? 'badge badge-grey'
                                    : 'badge badge-green'
                                }
                              >
                                {d.active === false ? 'Inactive' : 'Active'}
                              </span>
                            </td>
                            <td className="cell-actions">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() =>
                                  setModal({ type: 'edit', doctor: d })
                                }
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {modal && (
                <DoctorFormModal
                  doctor={modal.type === 'edit' ? modal.doctor : null}
                  existingUser={
                    modal.type === 'complete' ? modal.user : null
                  }
                  specializations={specs}
                  onClose={reloadAndClose}
                  onSaved={reloadAndClose}
                />
              )}
            </>
          )
        }}
      </AsyncView>
    </>
  )
}

export default AdminDoctors
