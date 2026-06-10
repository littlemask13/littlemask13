import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import type { Comment } from '../types'
import { initials, timeAgo } from '../lib/time'

export default function Comments({
  postId,
  onCountChange,
}: {
  postId: string
  onCountChange: (delta: number) => void
}) {
  const { user } = useAuth()
  const [comments, setComments] = useState<Comment[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('comments')
      .select('id, post_id, user_id, content, created_at, author:profiles(username, avatar_url)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
    setComments((data as unknown as Comment[]) ?? [])
    setLoading(false)
  }, [postId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!user || !text.trim()) return
    setBusy(true)
    const { error } = await supabase.from('comments').insert({
      post_id: postId,
      user_id: user.id,
      content: text.trim(),
    })
    setBusy(false)
    if (!error) {
      setText('')
      onCountChange(1)
      load()
    }
  }

  return (
    <div className="comments">
      {loading ? (
        <p className="muted small">Chargement...</p>
      ) : (
        comments.map((c) => (
          <div key={c.id} className="comment">
            <div className="avatar small">{initials(c.author?.username)}</div>
            <div className="comment-body">
              <span className="comment-author">{c.author?.username ?? 'Utilisateur'}</span>
              <span className="comment-text">{c.content}</span>
              <span className="muted small">{timeAgo(c.created_at)}</span>
            </div>
          </div>
        ))
      )}
      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Écrire un commentaire..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={busy || !text.trim()}>
          Envoyer
        </button>
      </form>
    </div>
  )
}
