import { getCurrentUser } from '../../api/auth'
import PageHeader from '../../components/PageHeader'
import { AsyncView } from '../../components/PageState'
import useAsync from '../../utils/useAsync'
import { formatDate, initials, titleCase } from '../../utils/format'

function Profile() {
  const state = useAsync(() => getCurrentUser(), [])

  return (
    <>
      <PageHeader title="My Profile" subtitle="Your account details. To change them, contact the clinic admin." />
      <AsyncView state={state} loadingLabel="Loading profile…">
        {(p) => (
          <section className="panel profile-card">
            <div className="profile-avatar big">{initials(p.fullName)}</div>
            <dl className="detail-list wide">
              <div><dt>Full name</dt><dd>{p.fullName}</dd></div>
              <div><dt>Email</dt><dd>{p.email}</dd></div>
              {p.phone && <div><dt>Phone</dt><dd>{p.phone}</dd></div>}
              {p.dateOfBirth && <div><dt>Date of birth</dt><dd>{formatDate(p.dateOfBirth)}</dd></div>}
              {p.gender && <div><dt>Gender</dt><dd>{titleCase(p.gender)}</dd></div>}
              <div><dt>Role</dt><dd>{titleCase(p.role)}</dd></div>
              {p.createdAt && <div><dt>Member since</dt><dd>{formatDate(p.createdAt)}</dd></div>}
            </dl>
          </section>
        )}
      </AsyncView>
    </>
  )
}

export default Profile
