import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import type { Post } from '../types'
import { initials, timeAgo } from '../lib/time'
import Comments from './Comments'

export default function PostCard({
  post,
  onDeleted,
}: {
  post: Post
  onDeleted: (id: string) => void
}) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(post.liked)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [commentCount, setCommentCount] = useState(post.commentCount)
  const [showComments, setShowComments] = useState(false)
  const [busy, setBusy] = useState(false)

  async function toggleLike() {
    if (!user || busy) return
    setBusy(true)
    // optimistic update
    const nextLiked = !liked
    setLiked(nextLiked)
    setLikeCount((c) => c + (nextLiked ? 1 : -1))
    if (nextLiked) {
      const { error } = await supabase
        .from('likes')
        .insert({ post_id: post.id, user_id: user.id })
      if (error) {
        setLiked(false)
        setLikeCount((c) => c - 1)
      }
    } else {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('post_id', post.id)
        .eq('user_id', user.id)
      if (error) {
        setLiked(true)
        setLikeCount((c) => c + 1)
      }
    }
    setBusy(false)
  }

  async function handleDelete() {
    if (!user) return
    if (!confirm('Supprimer ce post ?')) return
    const { error } = await supabase.from('posts').delete().eq('id', post.id)
    if (!error) onDeleted(post.id)
  }

  return (
    <article className="card post">
      <header className="post-head">
        <div className="avatar">{initials(post.author?.username)}</div>
        <div>
          <div className="post-author">{post.author?.username ?? 'Utilisateur'}</div>
          <div className="muted small">{timeAgo(post.created_at)}</div>
        </div>
        {user?.id === post.user_id && (
          <button className="delete-btn" onClick={handleDelete} title="Supprimer">
            ✕
          </button>
        )}
      </header>

      {post.content && <p className="post-content">{post.content}</p>}
      {post.image_url && (
        <img className="post-image" src={post.image_url} alt="post" loading="lazy" />
      )}

      <div className="post-actions">
        <button
          className={liked ? 'action liked' : 'action'}
          onClick={toggleLike}
          disabled={busy}
        >
          {liked ? '❤️' : '🤍'} {likeCount}
        </button>
        <button className="action" onClick={() => setShowComments((s) => !s)}>
          💬 {commentCount}
        </button>
      </div>

      {showComments && (
        <Comments
          postId={post.id}
          onCountChange={(delta) => setCommentCount((c) => c + delta)}
        />
      )}
    </article>
  )
}
