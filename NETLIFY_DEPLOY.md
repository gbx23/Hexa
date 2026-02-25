# 🚀 Deploy no Netlify

## Problema Resolvido
O aplicativo estava ficando preso na tela "Carregando..." devido a:
1. **Falta do arquivo `_redirects`** - Necessário para SPAs no Netlify
2. **Service Worker PWA** - Temporariamente desabilitado para evitar conflitos
3. **Variáveis de ambiente** - Verificação adicionada

## ✅ Correções Aplicadas
- ✅ Arquivo `_redirects` criado na pasta `public/`
- ✅ PWA temporariamente desabilitado
- ✅ Debug de variáveis de ambiente adicionado

## 📋 Instruções para Deploy no Netlify

### 1. Configurar Variáveis de Ambiente
No painel do Netlify, vá em **Site settings > Environment variables** e adicione:

```
VITE_SUPABASE_URL=https://lyqnsloednqbokirvczi.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx5cW5zbG9lZG5xYm9raXJ2Y3ppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5NTM2MzcsImV4cCI6MjA4NzUyOTYzN30.yKaF2WHnQfs0EtaAq42DfhFuZLcSBDtNv2sRIKnL4yk
```

### 2. Deploy da Pasta `dist`
- Faça upload apenas da pasta `dist/` gerada pelo `npm run build`
- OU configure o build command como `npm run build` e publish directory como `dist`

### 3. Verificar Deploy
Após o deploy, abra o console do navegador (F12) e verifique se aparece:
```
Environment check: {
  SUPABASE_URL: "https://lyqnsloednqbokirvczi.supabase.co",
  SUPABASE_KEY: "Present",
  NODE_ENV: "production"
}
```

## 🔧 Troubleshooting

### Se ainda ficar carregando:
1. **Verifique as variáveis de ambiente** no Netlify
2. **Limpe o cache do navegador** (Ctrl+F5)
3. **Verifique o console** por erros de rede/CORS

### Se der erro 404 em rotas:
- O arquivo `_redirects` deve estar na raiz do site (não em subpastas)

### Para reabilitar PWA:
Após confirmar que funciona, remova os comentários do `VitePWA` no `vite.config.ts`

## 📞 Suporte
Se ainda tiver problemas, verifique o console do navegador e os logs do Netlify.