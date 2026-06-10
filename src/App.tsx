import { useAuth } from './lib/AuthContext'
import Auth from './pages/Auth'
import Feed from './pages/Feed'

export default function App() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="splash">
        <h1 className="brand">Lumora</h1>
        <p className="muted">Chargement...</p>
      </div>
    )
  }

  return session ? <Feed /> : <Auth />
}
