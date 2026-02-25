# 🎵 Como Modificar o App

## Trocar o Backend / Banco de Dados

Se quiser migrar para outro Supabase ou backend:

### 1. Variáveis de Ambiente
Edite o `.env` com as novas credenciais:
```
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sua-anon-key
```

### 2. Cliente Supabase
O arquivo `src/integrations/supabase/client.ts` é auto-gerado. Se migrar manualmente, crie:
```typescript
import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);
```

### 3. Recriar Tabelas
Use os SQLs em `docs/DATABASE.md` como referência para recriar as tabelas no novo projeto.

### 4. Storage Buckets
Crie os buckets `audio`, `covers` e `avatars` como públicos.

---

## Adicionar Nova Página

1. Crie o arquivo em `src/pages/NovaPagina.tsx`
2. Adicione a rota em `src/App.tsx`:
```tsx
<Route path="/nova-pagina" element={<NovaPagina />} />
```
3. Adicione o link no menu em `src/components/layout/Sidebar.tsx` e `BottomNav.tsx`

---

## Adicionar Novo Campo em Músicas

1. Adicione a coluna no banco (migration SQL)
2. O tipo será atualizado automaticamente em `types.ts`
3. Atualize `src/hooks/useSongs.ts` para incluir o novo campo
4. Atualize `src/components/songs/SongCard.tsx` e/ou `SongRow.tsx` para exibir

---

## Adicionar Novo Gênero

Gêneros são texto livre na coluna `genre` da tabela `songs`. Para adicionar novos:
- Edite a lista de gêneros em `src/pages/AdminPage.tsx` (array de gêneros no select)

---

## Mudar Cores / Tema

Edite `src/index.css` — as variáveis CSS em `:root` controlam todas as cores:
- `--primary` — Cor principal (verde Spotify)
- `--background` — Fundo
- `--foreground` — Texto
- `--card` — Fundo dos cards
- `--accent` — Cor de hover/destaque
