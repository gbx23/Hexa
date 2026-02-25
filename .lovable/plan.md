

# 🎵 Hexa — App de Música Estilo Spotify

## Visão Geral
App de streaming de música com visual escuro estilo Spotify, funcionando como PWA (instalável no celular direto do navegador). Usuários podem ouvir músicas, seguir artistas, curtir faixas, criar playlists e ver contagens de plays. Admin controla uploads e permissões.

---

## 🔧 Backend (Lovable Cloud / Supabase)

### Autenticação & Perfis
- Cadastro/login por email e senha
- Cada usuário tem um perfil com nome, foto, bio
- Sistema de roles: admin, artista (pode fazer upload), usuário comum
- Admin inicial: gabrielsm7109@gmail.com (receberá role de admin no banco)

### Banco de Dados
- **profiles** — nome, avatar, bio, dados do perfil
- **user_roles** — controle de permissões (admin, artista, usuário)
- **songs** — título, artista, capa, arquivo de áudio, duração, contagem de plays
- **playlists** — nome, descrição, capa, dono
- **playlist_songs** — relação playlist ↔ música (com ordem)
- **likes** — curtidas do usuário em músicas
- **follows** — quem segue quem
- **play_counts** — registro de reproduções para contagem

### Storage
- Bucket para arquivos de áudio (MP3)
- Bucket para capas de álbuns/músicas
- Bucket para fotos de perfil

### Edge Functions
- Incrementar contagem de plays ao reproduzir uma música
- Validações de permissão para upload

---

## 🎨 Design & Interface

### Tema Visual
- Fundo escuro (preto/cinza escuro) estilo Spotify
- Destaques em verde vibrante
- Cards com bordas sutis e sombras
- Tipografia moderna e limpa

### Navegação Principal (Sidebar + Bottom Bar mobile)
- **Home** — feed com músicas populares, recentes, recomendadas
- **Buscar** — pesquisa por músicas, artistas, playlists
- **Biblioteca** — playlists do usuário, músicas curtidas, artistas seguidos
- **Perfil** — página do usuário com suas playlists e atividade

### Player de Música
- Barra fixa no rodapé com controles (play/pause, próxima, anterior)
- Barra de progresso da música
- Mini player que expande para tela cheia
- Controle de volume
- Exibição de capa, título e artista

---

## 📱 Páginas & Funcionalidades

### 1. Tela de Login/Cadastro
- Login e registro com email/senha
- Design limpo e escuro

### 2. Home / Feed
- Seções: "Adicionadas recentemente", "Mais ouvidas", "Playlists populares"
- Cards de música com capa, nome, artista e **contagem de plays** ao lado

### 3. Página da Música
- Capa grande, nome, artista
- Botão de play, curtir, adicionar à playlist
- Número de reproduções visível

### 4. Página do Artista/Perfil
- Foto, nome, bio, número de seguidores
- Lista de músicas do artista
- Botão de seguir/deixar de seguir

### 5. Playlists
- Criar, editar, excluir playlists
- Adicionar/remover músicas
- Capa personalizada
- Playlists públicas ou privadas

### 6. Biblioteca do Usuário
- Músicas curtidas
- Playlists criadas
- Artistas seguidos

### 7. Busca
- Buscar por nome de música, artista ou playlist
- Resultados categorizados

### 8. Painel Admin
- Dashboard com estatísticas (total de músicas, usuários, plays)
- Gerenciar usuários — ver todos, dar/remover permissão de upload
- Gerenciar músicas — ver, editar, excluir qualquer música
- Upload de músicas — formulário com título, artista, capa, arquivo MP3
- Gerenciar permissões — definir quem pode fazer upload (por email)

---

## 📲 PWA (App Instalável)
- Configuração de PWA para instalar no celular direto do navegador
- Ícones e splash screen personalizados
- Funciona offline para músicas já carregadas
- Página `/install` com instruções de instalação

---

## 🚀 Resumo das Features
1. ✅ Auth completa (cadastro, login, perfil)
2. ✅ Player de música funcional com controles
3. ✅ Upload de músicas (admin e usuários autorizados)
4. ✅ Playlists personalizadas
5. ✅ Curtir músicas
6. ✅ Seguir outros usuários
7. ✅ Contagem de plays em cada música
8. ✅ Busca por músicas, artistas e playlists
9. ✅ Painel admin com controle total
10. ✅ PWA instalável no celular
11. ✅ Design escuro estilo Spotify

