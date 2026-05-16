import { getServerSession } from 'next-auth/next'
import { signIn, useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { authOptions } from '../lib/auth'

export default function Admin({ authorized }) {
  const { data: session, status } = useSession()
  const [tiers, setTiers] = useState([])
  const [name, setName] = useState('')
  const [users, setUsers] = useState([])
  const [selectedTier, setSelectedTier] = useState(null)
  const [error, setError] = useState('')
  const loadingSession = status === 'loading'

  useEffect(() => {
    if (!authorized) return

    fetch('/api/tiers', { credentials: 'include' })
      .then(async (r) => {
        if (!r.ok) {
          const data = await r.json().catch(() => ({}))
          throw new Error(data.error || '티어를 불러오지 못했습니다.')
        }
        return r.json()
      })
      .then(setTiers)
      .catch((e) => setError(e.message))

    fetch('/api/users', { credentials: 'include' })
      .then(async (r) => {
        if (!r.ok) return []
        return r.json()
      })
      .then(setUsers)
      .catch(() => setUsers([]))
  }, [authorized])

  async function addTier(e) {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/tiers', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    })
    const body = await res.json().catch(() => ({}))
    if (res.ok) {
      setName('')
      setTiers(t => [...t, body])
      setSelectedTier(body)
    } else {
      setError(body.error || '추가 실패')
      alert(body.error || '추가 실패')
    }
  }

  async function removeTier(id) {
    if (!confirm('정말 삭제할까요?')) return
    setError('')
    const res = await fetch(`/api/tiers/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    })
    if (res.ok) setTiers(t => t.filter(x => x.id !== id))
    else {
      const body = await res.json().catch(() => ({}))
      setError(body.error || '티어 삭제 실패')
      alert(body.error || '티어 삭제 실패')
    }
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <div className="rounded-[2rem] border border-white/10 bg-slate-900/90 p-10 shadow-2xl shadow-slate-950/40 backdrop-blur-xl text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-rose-300/80">권한 없음</p>
            <h1 className="mt-4 text-4xl font-extrabold text-white">관리자 권한이 필요합니다</h1>
            <p className="mt-4 text-slate-300">이 페이지에 접근할 수 있는 권한이 없습니다. 관리자 계정으로 로그인했는지 확인해주세요.</p>
            {loadingSession ? (
              <p className="mt-6 text-slate-400">세션 정보를 불러오는 중입니다...</p>
            ) : (
              <button
                onClick={() => signIn()}
                className="mt-8 rounded-3xl bg-violet-500 px-6 py-4 text-base font-semibold text-white transition hover:bg-violet-400"
              >
                로그인하기
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="rounded-[2rem] border border-white/10 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-violet-300/80">관리자 대시보드</p>
              <h1 className="mt-3 text-4xl font-extrabold text-white">관리자 페이지</h1>
              <p className="mt-2 max-w-2xl text-slate-300">티어와 애니 목록을 관리하고 로그인 사용자를 확인할 수 있습니다.</p>
            </div>
            <div className="rounded-3xl bg-slate-800/90 px-4 py-3 text-sm text-slate-300 ring-1 ring-white/10">
              현재 티어 수: {tiers.length}
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-3xl bg-rose-500/10 px-5 py-4 text-sm text-rose-200 ring-1 ring-rose-500/20">
              {error}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div className="space-y-6">
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-inner shadow-slate-950/30">
                <h2 className="text-xl font-semibold text-white mb-4">티어 관리</h2>
                <form onSubmit={addTier} className="flex flex-col gap-3 mb-4">
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="새 티어 이름"
                    className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
                  />
                  <button className="rounded-2xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400">
                    티어 추가
                  </button>
                </form>
                <div className="space-y-3">
                  {tiers.map(t => (
                    <div key={t.id} className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedTier(t)}
                        className={`flex-1 rounded-3xl border px-4 py-4 text-left transition ${selectedTier?.id === t.id ? 'border-violet-400 bg-violet-500/10 text-white shadow-lg shadow-violet-500/10' : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-slate-400/60 hover:bg-slate-900/80'}`}>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold">{t.name}</span>
                          {selectedTier?.id === t.id && <span className="text-xs text-violet-200">선택됨</span>}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeTier(t.id); }}
                        className="rounded-2xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-500 transition"
                        aria-label={`Delete tier ${t.name}`}
                      >
                        삭제
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-inner shadow-slate-950/30">
                <h2 className="text-xl font-semibold text-white mb-4">사용자 목록</h2>
                <ul className="space-y-2 text-slate-300">
                  {users.map(u => (
                    <li key={u.id} className="rounded-2xl bg-slate-900/80 px-4 py-3">
                      <div className="flex items-center justify-between gap-4 text-sm">
                        <span>{u.email}</span>
                        <span className="text-slate-400">{u.isAdmin ? '관리자' : '일반'}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              {selectedTier ? (
                <TierEditor tier={selectedTier} onUpdate={(updated) => { setTiers(t => t.map(x => x.id === updated.id ? updated : x)); setSelectedTier(updated) }} />
              ) : (
                <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/80 p-10 text-slate-400 text-center">
                  <p className="text-lg font-medium text-white">편집할 티어를 선택해주세요.</p>
                  <p className="mt-2 text-sm">왼쪽에서 티어를 선택하면 상세 편집 패널이 표시됩니다.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TierEditor({ tier, onUpdate }) {
  const [animes, setAnimes] = useState([])
  const [animeTitle, setAnimeTitle] = useState('')
  const [description, setDescription] = useState(tier.description || '')
  const [scenes, setScenes] = useState(tier.scenes || '')
  const [editorError, setEditorError] = useState('')

  useEffect(() => {
    setDescription(tier.description || '')
    setScenes(tier.scenes || '')
    fetch(`/api/animes?tierId=${tier.id}`).then(r => r.json()).then(setAnimes)
  }, [tier])

  async function addAnime(e) {
    e.preventDefault()
    setEditorError('')
    const res = await fetch('/api/animes', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: animeTitle, tierId: tier.id })
    })
    const body = await res.json().catch(() => ({}))
    if (res.ok) {
      setAnimeTitle('')
      setAnimes(a => [body, ...a])
    } else {
      setEditorError(body.error || '애니 추가 실패')
      alert(body.error || '애니 추가 실패')
    }
  }

  async function removeAnime(id) {
    setEditorError('')
    const res = await fetch(`/api/animes/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    })
    if (res.ok) setAnimes(a => a.filter(x => x.id !== id))
    else {
      const body = await res.json().catch(() => ({}))
      setEditorError(body.error || '삭제 실패')
      alert(body.error || '삭제 실패')
    }
  }

  async function saveTierInfo() {
    setEditorError('')
    const res = await fetch(`/api/tiers/${tier.id}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: tier.name, description, scenes })
    })
    const body = await res.json().catch(() => ({}))
    if (res.ok) {
      onUpdate(body)
    } else {
      setEditorError(body.error || '저장 실패')
      alert(body.error || '저장 실패')
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-inner shadow-slate-950/30">
        <h3 className="text-2xl font-semibold text-white mb-4">{tier.name} 편집</h3>
        {editorError && (
          <div className="mb-4 rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
            {editorError}
          </div>
        )}
        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-4">
            <h4 className="font-semibold text-white mb-3">애니 추가</h4>
            <form onSubmit={addAnime} className="flex flex-col gap-3 sm:flex-row">
              <input
                value={animeTitle}
                onChange={e => setAnimeTitle(e.target.value)}
                placeholder="애니 제목"
                className="flex-1 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
              />
              <button className="rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400">
                추가
              </button>
            </form>
            <ul className="space-y-2 mt-4">
              {animes.map(a => (
                <li key={a.id} className="flex items-center justify-between rounded-3xl bg-slate-900/80 px-4 py-3 text-slate-200">
                  <span>{a.title}</span>
                  <button onClick={() => removeAnime(a.id)} className="text-rose-400 text-sm hover:text-rose-300">
                    삭제
                  </button>
                </li>
              ))}
            </ul>
            {animes.length === 0 && <p className="text-slate-400 text-sm mt-3">추가된 애니가 없습니다.</p>}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-4">
              <h4 className="font-semibold text-white mb-3">설명</h4>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="티어 설명을 입력하세요"
                className="h-28 w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
              />
            </div>
            <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-4">
              <h4 className="font-semibold text-white mb-3">추천 장면</h4>
              <textarea
                value={scenes}
                onChange={e => setScenes(e.target.value)}
                placeholder="추천 장면을 입력하세요"
                className="h-28 w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
              />
            </div>
          </div>
        </div>
      </div>

      <button onClick={saveTierInfo} className="w-full rounded-3xl bg-violet-500 px-6 py-4 text-lg font-semibold text-white transition hover:bg-violet-400">
        저장하기
      </button>
    </div>
  )
}

export async function getServerSideProps(ctx) {
  const session = await getServerSession(ctx.req, ctx.res, authOptions)
  return {
    props: {
      authorized: Boolean(session?.user?.isAdmin)
    }
  }
}
