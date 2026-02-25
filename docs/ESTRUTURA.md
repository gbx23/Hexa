# 📁 Estrutura do Projeto Hexa

## Visão Geral
App de música estilo Spotify, construído com React + Vite + Tailwind CSS + TypeScript, backend Lovable Cloud (Supabase).

---

## 📂 Estrutura de Pastas

```
src/
├── components/          # Componentes reutilizáveis
│   ├── layout/          # Layout principal (Sidebar, BottomNav, MainLayout)
│   ├── player/          # Player de música (MusicPlayer)
│   ├── songs/           # Cards e linhas de música (SongCard, SongRow)
│   ├── ui/              # Componentes shadcn/ui (Button, Input, etc.)
│   ├── NavLink.tsx      # Link de navegação
│   └── VerifiedBadge.tsx # Selo de artista verificado
│
├── contexts/            # Contextos React (estado global)
│   ├── AuthContext.tsx   # Autenticação do usuário
│   └── PlayerContext.tsx # Estado do player de música
│
├── hooks/               # Hooks customizados
│   ├── useSongs.ts      # Buscar músicas (todas, top, destaque, trending, lançamentos)
│   ├── useArtistVerified.ts # Verificar se artista tem selo
│   └── use-mobile.tsx   # Detectar dispositivo mobile
│
├── pages/               # Páginas da aplicação
│   ├── Index.tsx         # Home - página inicial
│   ├── SearchPage.tsx    # Busca de músicas
│   ├── LibraryPage.tsx   # Biblioteca do usuário
│   ├── LikedSongsPage.tsx # Músicas curtidas
│   ├── PlaylistPage.tsx  # Página de playlist
│   ├── ProfilePage.tsx   # Perfil do usuário/artista
│   ├── AdminPage.tsx     # Painel administrativo
│   ├── Auth.tsx          # Login e cadastro
│   └── NotFound.tsx      # Página 404
│
├── integrations/supabase/ # Configuração do backend
│   ├── client.ts         # Cliente Supabase (NÃO EDITAR)
│   └── types.ts          # Tipos do banco (NÃO EDITAR)
│
├── App.tsx              # Rotas da aplicação
├── main.tsx             # Ponto de entrada
└── index.css            # Estilos globais e tokens de design

public/
├── manifest.json        # Configuração PWA
├── sw.js                # Service Worker
├── icon-192.png         # Ícone PWA 192x192
└── icon-512.png         # Ícone PWA 512x512
```

---

## 🔑 Arquivos Importantes

| Arquivo | O que faz | Pode editar? |
|---------|-----------|--------------|
| `src/App.tsx` | Define todas as rotas | ✅ Sim |
| `src/contexts/AuthContext.tsx` | Login, cadastro, sessão | ✅ Sim |
| `src/contexts/PlayerContext.tsx` | Controle do player | ✅ Sim |
| `src/hooks/useSongs.ts` | Queries de músicas | ✅ Sim |
| `src/pages/AdminPage.tsx` | Painel admin | ✅ Sim |
| `src/integrations/supabase/client.ts` | Cliente Supabase | ❌ Auto-gerado |
| `src/integrations/supabase/types.ts` | Tipos do banco | ❌ Auto-gerado |
| `.env` | Variáveis de ambiente | ❌ Auto-gerado |
