export function LoadingState({ label = 'Loading…', fullPage = false }) {
  return (
    <div className={fullPage ? 'state-box state-full' : 'state-box'} role="status">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box state-error" role="alert">
      <h3>Something went wrong</h3>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon = '📋', title, children, action }) {
  return (
    <div className="state-box">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

// Renders loading / error / content for a useAsync result.
export function AsyncView({ state, children, loadingLabel }) {
  if (state.loading && !state.data) return <LoadingState label={loadingLabel} />
  if (state.error)
    return <ErrorState message={state.error} onRetry={state.reload} />
  return children(state.data)
}
