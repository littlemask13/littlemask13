import { useRef, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'

export default function NewPost({ onPosted }: { onPosted: () => void }) {
  const { user, profile } = useAuth()
  const [content, setContent] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  function pickFile(f: File | null) {
    setFile(f)
    setPreview(f ? URL.createObjectURL(f) : null)
  }

  function reset() {
    setContent('')
    setFile(null)
    setPreview(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    if (!content.trim() && !file) {
      setError('Écris quelque chose ou ajoute une photo.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      let imageUrl: string | null = null
      if (file) {
        const ext = file.name.split('.').pop()
        const path = `${user.id}/${Date.now()}.${ext}`
        const { error: upErr } = await supabase.storage
          .from('photos')
          .upload(path, file, { upsert: false })
        if (upErr) throw upErr
        const { data } = supabase.storage.from('photos').getPublicUrl(path)
        imageUrl = data.publicUrl
      }

      const { error: insErr } = await supabase.from('posts').insert({
        user_id: user.id,
        content: content.trim(),
        image_url: imageUrl,
      })
      if (insErr) throw insErr

      reset()
      onPosted()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publication impossible')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="composer card" onSubmit={handleSubmit}>
      <textarea
        placeholder={`Quoi de neuf, ${profile?.username ?? ''} ?`}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
      />
      {preview && (
        <div className="preview">
          <img src={preview} alt="aperçu" />
          <button type="button" className="remove" onClick={() => pickFile(null)}>
            Retirer
          </button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      <div className="composer-actions">
        <label className="photo-btn">
          📷 Photo
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Publication...' : 'Publier'}
        </button>
      </div>
    </form>
  )
}
