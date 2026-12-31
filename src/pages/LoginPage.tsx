import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'

export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  role: 'customer' | 'admin'
}

interface AuthContextValue {
  user: User | null
  profile: Profile | null
  profileProblem: string | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileProblem, setProfileProblem] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // Следим за сессией: вошёл / вышел
  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      },
    )
    return () => subscription.subscription.unsubscribe()
  }, [])

  // Загружаем профиль текущего пользователя (роль!) и ВСЕГДА показываем причину сбоя
  useEffect(() => {
    if (!supabase || !user) {
      setProfile(null)
      setProfileProblem(null)
      return
    }
    let cancelled = false
    supabase
      .from('profiles')
      .select('id, full_name, phone, role')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          setProfile(null)
          setProfileProblem('Ошибка чтения профиля: ' + error.message)
          return
        }
        if (!data) {
          setProfile(null)
          setProfileProblem(
            'Вход выполнен, но строка профиля не найдена в таблице profiles',
          )
          return
        }
        setProfile(data as Profile)
        setProfileProblem(null)
      })
    return () => {
      cancelled = true
    }
  }, [user])

  const signIn = async (
    email: string,
    password: string,
  ): Promise<string | null> => {
    if (!supabase) return 'Supabase не подключён'
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      return error ? humanizeAuthError(error.message) : null
    } catch (exception) {
      return (
        'Сбой сети при входе: ' +
        (exception instanceof Error ? exception.message : String(exception))
      )
    }
  }

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider
      value={{ user, profile, profileProblem, loading, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}

function humanizeAuthError(message: string): string {
  if (message.includes('Invalid login credentials'))
    return 'Неверный email или пароль'
  if (message.includes('Email not confirmed'))
    return 'Email не подтверждён в настройках Supabase'
  return message
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth можно использовать только внутри AuthProvider')
  }
  return ctx
}
