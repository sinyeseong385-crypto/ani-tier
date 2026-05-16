import { useEffect, useState } from 'react'
import { signIn, signOut, useSession } from 'next-auth/react'

export default function Home() {
  const { data: session } = useSession()
  const [tiers, setTiers] = useState([])
  const [selected, setSelected] = useState(null)
  const [animes, setAnimes] = useState([])
  const [visible, setVisible] = useState(null) // 'tiers' | 'description' | 'scenes'

  useEffect(() => {
    fetch('/api/tiers').then(r => r.json()).then(data => {
      setTiers(data)
      if (data.length) setSelected(data[0])
    })
  }, [])

  useEffect(() => {
    if (!selected) {
      setAnimes([])
      return
    }

    fetch(`/api/animes?tierId=${selected.id}`).then(r => r.json()).then(setAnimes)
  }, [selected])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <header className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex rounded-full bg-violet-500/15 px-4 py-1 text-sm font-semibold uppercase tracking-[0.24em] text-violet-200">Anime Tier</span>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">애니 티어표</h1>
              <p className="text-slate-300">
                친구들과 함께 애니를 평가하고, 깔끔하게 정리한 티어를 빠르게 확인해보세요. 관리자 기능은 안전하게 분리되어 있습니다.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <button onClick={() => setVisible(v => v === 'tiers' ? null : 'tiers')} className={`rounded-3xl border px-5 py-4 text-left transition ${visible === 'tiers' ? 'border-violet-400 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10' : 'border-white/10 bg-white/5 text-slate-200 hover:border-violet-300/40 hover:bg-white/10'}`}>
                티어표
              </button>
              <button onClick={() => setVisible(v => v === 'description' ? null : 'description')} className={`rounded-3xl border px-5 py-4 text-left transition ${visible === 'description' ? 'border-violet-400 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10' : 'border-white/10 bg-white/5 text-slate-200 hover:border-violet-300/40 hover:bg-white/10'}`}>
                티어 설명
              </button>
              <button onClick={() => setVisible(v => v === 'scenes' ? null : 'scenes')} className={`rounded-3xl border px-5 py-4 text-left transition ${visible === 'scenes' ? 'border-violet-400 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10' : 'border-white/10 bg-white/5 text-slate-200 hover:border-violet-300/40 hover:bg-white/10'}`}>
                추천 장면
              </button>
              <a href="/admin" className="rounded-3xl border px-5 py-4 text-left transition border-white/10 bg-white/5 text-slate-200 hover:border-violet-300/40 hover:bg-white/10">
                관리자
              </a>
            </div>
          </div>
        </header>

        <main className="mt-10 grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="space-y-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-950/30 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">티어 선택</p>
                <h2 className="text-2xl font-semibold text-white">현재 선택된 티어</h2>
              </div>
              <span className="rounded-full bg-violet-500/15 px-3 py-1 text-sm font-semibold text-violet-200">{selected?.name ?? '없음'}</span>
            </div>

            <div className="space-y-3">
              {tiers.map(t => (
                <button
                  key={t.id}
                  onClick={() => { setSelected(t); setVisible('tiers') }}
                  className={`w-full rounded-3xl border px-4 py-4 text-left transition ${selected?.id === t.id ? 'border-violet-400 bg-violet-500/15 text-white shadow-lg shadow-violet-500/10' : 'border-white/10 bg-white/5 text-slate-200 hover:border-violet-300/40 hover:bg-white/10'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{t.name}</span>
                    {selected?.id === t.id && <span className="text-sm text-violet-200">선택됨</span>}
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <section className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-xl shadow-slate-950/30 backdrop-blur-xl">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-3xl font-semibold text-white">
                    {visible === 'tiers' ? '티어 내용' : visible === 'description' ? '티어 설명' : visible === 'scenes' ? '추천 장면' : '시작하기'}
                  </h2>
                  <p className="mt-2 max-w-2xl text-slate-400">
                    {visible === 'tiers'
                      ? '선택한 티어의 애니 목록을 확인하세요. 왼쪽에서 티어를 선택하면 해당 내용을 보여줍니다.'
                      : visible === 'description'
                      ? '선택한 티어의 상세 설명을 여기에서 확인할 수 있습니다.'
                      : visible === 'scenes'
                      ? '선택한 티어에 추천된 장면이 표시됩니다.'
                      : '상단 버튼을 눌러 티어 정보, 설명 또는 추천 장면을 확인해보세요.'}
                  </p>
                </div>
                <div className="rounded-3xl bg-slate-900/80 px-4 py-3 text-sm text-slate-300 ring-1 ring-white/10">
                  전체 티어 수: {tiers.length}
                </div>
              </div>

              <div className="mt-8 space-y-5">
                {visible === 'tiers' && (
                  <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 text-slate-200">
                    <h3 className="text-2xl font-semibold text-white">{selected ? `${selected.name} 티어 내용` : '티어를 선택하세요'}</h3>
                    {selected ? (
                      <>
                        <p className="mt-3 text-slate-400">선택된 티어에 속한 애니 목록입니다.</p>
                        {animes.length > 0 ? (
                          <ul className="mt-5 space-y-3">
                            {animes.map(a => (
                              <li key={a.id} className="rounded-3xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100">
                                {a.title}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-5 text-slate-400">해당 티어에 추가된 애니가 없습니다.</p>
                        )}
                      </>
                    ) : (
                      <p className="mt-5 text-slate-400">왼쪽에서 티어를 선택하면 해당 티어 내용을 확인할 수 있습니다.</p>
                    )}
                  </div>
                )}

                {visible === 'description' && (
                  <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 text-slate-200">
                    {selected ? selected.description || '설명이 아직 없습니다.' : '왼쪽에서 티어를 선택해 주세요.'}
                  </div>
                )}

                {visible === 'scenes' && (
                  <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 text-slate-200">
                    {selected ? selected.scenes || '추천 장면 정보가 없습니다.' : '왼쪽에서 티어를 선택해 주세요.'}
                  </div>
                )}

                {!visible && (
                  <div className="rounded-3xl border border-dashed border-white/10 bg-slate-900/70 p-10 text-slate-300">
                    <p className="text-lg font-medium">지금 바로 원하는 메뉴를 선택하여 티어표를 탐색하세요.</p>
                    <p className="mt-3 text-slate-400">티어표, 설명, 추천 장면을 버튼으로 빠르게 전환할 수 있습니다.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {session?.user ? (
                <>
                  <div className="rounded-3xl border border-white/10 bg-white/5 px-6 py-5 text-center text-slate-100">
                    <p className="text-sm text-slate-400">로그인됨</p>
                    <p className="mt-2 font-semibold text-white">{session.user.name || session.user.email}</p>
                  </div>
                  <button onClick={() => signOut({ callbackUrl: '/' })} className="rounded-3xl bg-slate-100 px-6 py-5 text-center font-semibold text-slate-950 transition hover:bg-white">
                    로그아웃
                  </button>
                </>
              ) : (
                <>
                  <a href="/admin" className="rounded-3xl bg-violet-500 px-6 py-5 text-center font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400">
                    관리자 페이지로 이동
                  </a>
                  <button onClick={() => signIn()} className="rounded-3xl border border-white/10 bg-white/5 px-6 py-5 text-center font-semibold text-slate-100 transition hover:bg-white/10">
                    로그인
                  </button>
                </>
              )}
            </div>
          </section>
        </main>

        <ShowUsersButton />
      </div>
    </div>
  )
}

function ShowUsersButton() {
  const [open, setOpen] = useState(false)
  const [users, setUsers] = useState(null)

  async function toggle() {
    if (!open) {
      const res = await fetch('/api/users')
      if (res.status === 403) {
        alert('사용자 목록을 보려면 관리자 권한이 필요합니다.')
        return
      }
      const data = await res.json()
      setUsers(data)
    }
    setOpen(o => !o)
  }

  return (
    <div className="mt-10 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-950/20 backdrop-blur-xl">
      <button onClick={toggle} className="rounded-3xl bg-slate-900/80 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-slate-800/90">
        로그인한 사용자 보기
      </button>
      {open && users && (
        <div className="mt-4 max-h-56 overflow-auto rounded-3xl border border-white/10 bg-slate-950/90 p-4 text-sm text-slate-200 shadow-inner shadow-slate-950/20">
          <ul className="space-y-2">
            {users.map(u => (
              <li key={u.id} className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                <span>{u.email}</span>
                <span className="text-xs text-slate-400">{u.isAdmin ? '관리자' : '일반'}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
