# Lumora — réseau social

Un petit réseau social construit avec **React + Vite + TypeScript** et **Supabase**
(authentification, base de données Postgres, stockage de fichiers).

## Fonctionnalités

- Création de compte / connexion (email + mot de passe)
- Publication de posts : texte et/ou photo (upload dans Supabase Storage)
- Like / unlike des posts
- Commentaires sur les posts
- Fil d'actualité commun, sécurisé par Row Level Security (RLS)

## Stack

- React 19 + Vite + TypeScript
- `@supabase/supabase-js`
- Supabase : Auth, Postgres, Storage

## Configuration

1. Copie `.env.example` vers `.env` et renseigne tes clés Supabase :

   ```
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<clé publishable / anon>
   ```

2. Crée le schéma de base de données : ouvre **Supabase Dashboard → SQL Editor**,
   colle le contenu de [`supabase/schema.sql`](supabase/schema.sql) et exécute-le.
   Cela crée les tables (`profiles`, `posts`, `likes`, `comments`), le bucket de
   stockage `photos`, les règles RLS et un trigger qui crée automatiquement un
   profil à l'inscription.

## Développement

```bash
npm install
npm run dev      # serveur de dev (http://localhost:5173)
npm run build    # build de production
npm run lint     # eslint
npm run preview  # prévisualiser le build
```

## Structure

```
src/
  lib/
    supabase.ts      # client Supabase
    AuthContext.tsx  # contexte d'authentification
    time.ts          # helpers (timeAgo, initials)
  pages/
    Auth.tsx         # connexion / inscription
    Feed.tsx         # fil d'actualité
  components/
    NewPost.tsx      # composer (texte + photo)
    PostCard.tsx     # affichage d'un post + likes
    Comments.tsx     # commentaires
supabase/
  schema.sql         # schéma SQL à exécuter dans Supabase
```

> Remarque : la clé `anon`/`publishable` est destinée au navigateur — la sécurité
> est assurée côté base par les politiques RLS. Ne mets jamais la clé `service_role`
> dans le code front-end.
