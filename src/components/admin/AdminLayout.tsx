import { useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Car, LogOut, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'

// Этот компонент — ворота CRM.
// Не админ сюда не попадёт: проверка роли + политики RLS в базе.
export default function AdminLayout() {
  const { user, profile, loading, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && (!user || profile?.role !== 'admin')) {
      navigate('/login', { replace: true })
    }
  }, [loading, user, profile, navigate])

  if (loading || !user || profile?.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Проверка доступа…
      </div>
    )
  }

  const logout = async () => {
    await signOut()
    navigate('/')
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
      isActive
        ? 'bg-primary text-primary-foreground'
        : 'text-muted-foreground hover:bg-card hover:text-foreground',
    )

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <Link
            to="/admin/products"
            className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary"
          >
            <Car className="h-5 w-5" />
            CRM
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/admin/products" className={navClass}>
              <Package className="h-4 w-4" />
              Товары
            </NavLink>
            <NavLink to="/" className={navClass}>
              На сайт
            </NavLink>
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              aria-label="Выйти"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
