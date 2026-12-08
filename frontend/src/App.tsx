import './App.css'

function App() {
  return (
    <div className="app-shell">
      <header className="top-bar">
        <a className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          Product Catalogue
        </a>
        <span className="environment-label">Local demo</span>
      </header>

      <main className="welcome">
        <p className="eyebrow">PRODUCT MANAGEMENT</p>
        <h1>Your catalogue starts here.</h1>
        <p className="intro">
          The frontend is ready to connect to the local product service.
        </p>
        <div className="backend-card">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <p className="backend-title">Backend development proxy</p>
            <code>/api → localhost:8080</code>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
