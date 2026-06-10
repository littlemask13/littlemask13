import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import type { Post } from '../types'
import NewPost from '../components/NewPost'
import PostCard from '../components/PostCard'
import { initials } from '../lib/time'

interface RawPost {
  id: string
  user_id: string
  content: string
  image_url: string | null
  created_at: string
  author: { username: string; avatar_url: string | null } | null
  likes: { user_id: string }[]
  comments: { id: string }[]
}

export default function Feed() {
  const { user, profile, signOut } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  const loadPosts = useCallback(async () => {
    const { data, error } = await supabase
      .from('posts')
      .select(
        'id, user_id, content, image_url, created_at, author:profiles(username, avatar_url), likes(user_id), comments(id)',
      )
      .order('created_at', { ascending: false })

    if (!error && data) {
      const raw = data as unknown as RawPost[]
      setPosts(
        raw.map((p) => ({
          id: p.id,
          user_id: p.user_id,
          content: p.content,
          image_url: p.image_url,
          created_at: p.created_at,
          author: p.author,
          likeCount: p.likes.length,
          liked: user ? p.likes.some((l) => l.user_id === user.id) : false,
          commentCount: p.comments.length,
        })),
      )
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPosts()
  }, [loadPosts])

  function handleDeleted(id: string) {
    setPosts((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <h1 className="brand small">Lumora</h1>
        <div className="topbar-right">
          <div className="avatar">{initials(profile?.username)}</div>
          <span className="username">{profile?.username}</span>
          <button className="ghost" onClick={signOut}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="feed">
        <NewPost onPosted={loadPosts} />

        {loading ? (
          <p className="muted center">Chargement du fil...</p>
        ) : posts.length === 0 ? (
          <p className="muted center">Aucun post pour le moment. Sois le premier à publier !</p>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} onDeleted={handleDeleted} />
          ))
        )}
      </main>
    </div>
  )
}
