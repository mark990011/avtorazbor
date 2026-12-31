// ФАЙЛ: LoginPage.tsx — страница входа
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/lib/auth'

export default function LoginPage() {
  const { signIn, user, profile, profileProblem } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (user && profile) {
      navigate(profile.role === 'admin' ? '/admin/products' : '/', {
        replace: true,
      })
    }
  }, [user, profile, navigate])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    const result = await signIn(email, password)
    setSubmitting(false)
    if (result) setError(result)
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-16">
      <h1 className="text-2xl font-bold">Вход</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Для покупателей и администратора магазина
      </p>

      <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
        <Input
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Input
          type="password"
          required
          autoComplete="current-password"
          placeholder="Пароль"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && (
          <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {user && !profile && (
          <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {profileProblem ?? 'Вход выполнен, ждём профиль…'}
          </p>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Входим…' : 'Войти'}
        </Button>
      </form>

      <Link
        to="/"
        className="mt-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        ← Вернуться на сайт
      </Link>
    </div>
  )
}
// КОНЕЦ ФАЙЛА LoginPage.tsx
