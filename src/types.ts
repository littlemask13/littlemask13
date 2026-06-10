export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  created_at: string
}

export interface Author {
  username: string
  avatar_url: string | null
}

export interface Post {
  id: string
  user_id: string
  content: string
  image_url: string | null
  created_at: string
  author: Author | null
  likeCount: number
  liked: boolean
  commentCount: number
}

export interface Comment {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
  author: Author | null
}
