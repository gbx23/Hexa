# 🗄️ Banco de Dados - Tabelas e Relacionamentos

## Tabelas

### `songs` - Músicas
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | ID único |
| `title` | text | Título da música |
| `artist_id` | uuid | ID do usuário que fez upload |
| `audio_url` | text | URL do arquivo de áudio (bucket `audio`) |
| `cover_url` | text | URL da capa (bucket `covers`) |
| `duration` | integer | Duração em segundos |
| `genre` | text | Gênero musical |
| `play_count` | integer | Contador de reproduções |
| `is_featured` | boolean | Destaque na home |
| `is_trending` | boolean | Em alta na home |
| `is_new_release` | boolean | Lançamento na home |
| `created_at` | timestamp | Data de criação |

**RLS:** Qualquer um pode ver. Artistas/admins podem inserir. Dono/admin pode atualizar. Admin pode deletar.

---

### `profiles` - Perfis de Usuário
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | ID único |
| `user_id` | uuid | Referência ao auth.users |
| `display_name` | text | Nome exibido |
| `avatar_url` | text | URL do avatar (bucket `avatars`) |
| `bio` | text | Biografia |

**RLS:** Qualquer um pode ver. Usuário edita o próprio. Admin pode deletar.

---

### `user_roles` - Permissões
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | ID único |
| `user_id` | uuid | ID do usuário |
| `role` | app_role | `admin`, `artist` ou `user` |

**RLS:** Somente admins podem inserir/atualizar/deletar. Usuário vê as próprias roles.

**Importante:** Quando um admin concede a role `artist`, o selo de verificado aparece automaticamente.

---

### `playlists` - Playlists
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | ID único |
| `name` | text | Nome da playlist |
| `owner_id` | uuid | Dono da playlist |
| `is_public` | boolean | Visível para todos |
| `cover_url` | text | Capa da playlist |
| `description` | text | Descrição |

---

### `playlist_songs` - Músicas nas Playlists
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `playlist_id` | uuid | FK → playlists |
| `song_id` | uuid | FK → songs |
| `position` | integer | Ordem na playlist |

---

### `likes` - Curtidas
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `user_id` | uuid | Quem curtiu |
| `song_id` | uuid | Música curtida |

---

### `follows` - Seguidores
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `follower_id` | uuid | Quem segue |
| `following_id` | uuid | Quem é seguido |

---

### `play_history` - Histórico de Reprodução
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `user_id` | uuid | Quem ouviu |
| `song_id` | uuid | Música ouvida |
| `played_at` | timestamp | Quando |

---

## 📦 Storage Buckets

| Bucket | Público | Uso |
|--------|---------|-----|
| `audio` | ✅ | Arquivos de áudio das músicas |
| `covers` | ✅ | Capas das músicas |
| `avatars` | ✅ | Fotos de perfil |

---

## 🔒 Funções do Banco

### `has_role(user_id, role)`
Verifica se um usuário tem uma role específica. Usada nas políticas RLS.

### `handle_new_user()`
Trigger: ao criar conta, cria perfil + atribui role `user` automaticamente.

### `update_updated_at_column()`
Trigger: atualiza `updated_at` automaticamente ao editar registro.
