function PageHeader({ title, subtitle, action }) {
  return (
    <section className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </section>
  )
}

export default PageHeader
