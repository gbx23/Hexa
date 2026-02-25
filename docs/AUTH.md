# 🔐 Autenticação e Permissões

## Como funciona

O sistema usa email + senha para login/cadastro. Ao criar conta:
1. Um perfil é criado automaticamente (`profiles`)
2. A role `user` é atribuída automaticamente (`user_roles`)

## Roles (Funções)

| Role | Pode fazer |
|------|-----------|
| `user` | Ouvir músicas, curtir, criar playlists, seguir |
| `artist` | Tudo de `user` + fazer upload de músicas. Recebe selo de verificado ✓ |
| `admin` | Tudo + gerenciar músicas, conceder roles, deletar conteúdo |

## Como conceder role de artista

1. Acesse o painel admin (`/admin`)
2. Vá na aba "Funções"
3. Digite o nome de exibição do usuário
4. Clique em "Conceder Artista"

O selo de verificado aparece automaticamente em todos os lugares.

## Arquivos relacionados

- `src/contexts/AuthContext.tsx` — Login, cadastro, sessão
- `src/pages/Auth.tsx` — Página de login/cadastro
- `src/pages/AdminPage.tsx` — Painel admin (gerenciar roles)
- `src/hooks/useArtistVerified.ts` — Hook para verificar selo

## Políticas RLS

Todas as tabelas usam Row Level Security. A função `has_role()` é usada nas policies para verificar permissões sem recursão.

Exemplo de policy:
```sql
CREATE POLICY "Artists and admins can insert songs"
ON public.songs FOR INSERT
WITH CHECK (
  auth.uid() = artist_id
  AND (has_role(auth.uid(), 'artist') OR has_role(auth.uid(), 'admin'))
);
```
