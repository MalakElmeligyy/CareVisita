import { Link } from 'react-router-dom'
import { EmptyState } from '../components/PageState'

function NotFound() {
  return (
    <EmptyState
      icon="🧭"
      title="Page not found"
      action={<Link to="/" className="btn btn-primary">Go to the home page</Link>}
    >
      The page you're looking for doesn't exist or has moved.
    </EmptyState>
  )
}

export default NotFound
