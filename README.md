<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Winterlake VTT – Guia completo

O projeto agora está pronto para multiplayer em tempo real com banco de dados no Firebase, painel do DM com compartilhamento de mesa e todos os assets do Material NV (imagens, trilhas ambience do YouTube e mapa) já integrados. Abaixo está o passo-a-passo detalhado – em português – para você preparar tudo e colocar no ar sem dor de cabeça.

## 🆕 Principais novidades
- **Multiplayer em tempo real via Firebase Firestore.** Todo mundo vê as mesmas atualizações instantaneamente (jogadores, DM, chat, mapas, inventário etc.).
- **Fluxo de mesas:** o DM cria uma mesa com senha, gera um link e compartilha com os jogadores. Os jogadores só precisam informar o código para entrar.
- **Painel do DM reforçado:** mostra status da mesa, link de convite, assets com imagens & áudios prontos, botão de copiar link, avisos de sincronização e editor completo.
- **Assets oficiais do Material NV:** 41 locais já com imagens padronizadas e playlists ambience (links diretos do YouTube). O mapa principal também foi substituído pelo mapa fornecido.
- **Mapa e ambientações exibidos para os jogadores**, inclusive com o título da trilha sonora ativa.

## ✅ O que você precisa antes de começar
- [Node.js](https://nodejs.org/) (recomendado 18+)
- Uma conta Google para criar o projeto no Firebase

## 🔧 Passo-a-passo: preparando o backend (Firebase)
1. **Crie o projeto no Firebase**
   - Acesse [console.firebase.google.com](https://console.firebase.google.com/) e clique em “Adicionar projeto”.
   - Dê um nome (ex.: `winterlake-vtt`) e finalize o assistente.

2. **Habilite o Firestore**
   - Dentro do projeto, vá em *Firestore Database* → *Criar banco de dados*.
   - Escolha o modo **Produção** e selecione a região mais próxima (ex.: `us-central1`).
   - As regras podem ficar liberadas durante os testes (`allow read, write: if true;`). *Importante:* isso deixa o banco aberto; no final do arquivo há uma seção com sugestões de segurança.

3. **Registre o app web para obter as chaves**
   - Ainda no console, clique em *Visão geral do projeto* → ícone `</>` (Adicionar app web).
   - Dê um apelido (ex.: `winterlake-web`) e marque “Também configurar Firebase Hosting” apenas se quiser usar o hosting do Firebase.
   - Ao finalizar, copie o bloco de configuração (contém `apiKey`, `projectId`, etc.).

4. **Crie o arquivo `.env`**
   - Na pasta `projetão oficial`, copie `.env.example` para `.env` e preencha os valores com o que o Firebase forneceu:

     ```bash
     cp .env.example .env
     ```

   - Ajuste `VITE_DEFAULT_GAME_ID` para o código padrão da sua mesa (ex.: `winterlake-principal`). Esse código é mostrado no menu inicial e pode ser trocado pelo usuário.

5. **(Opcional) Ajuste regras do Firestore**
   - Enquanto não há autenticação real, o mais simples é manter regras liberadas apenas durante a sessão de jogo com pessoas de confiança:

     ```
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /games/{gameId} {
           allow read, write: if true;
         }
       }
     }
     ```

   - Para um jogo público, considere adicionar autenticação do Firebase ou restringir as regras (por exemplo, exigindo um token secreto). Se quiser evoluir depois, basta adicionar novas checagens sem alterar o frontend.

## 💻 Rodando o projeto localmente
1. Abra a pasta `projetão oficial` no terminal.
2. Instale as dependências:

   ```bash
   npm install
   ```

3. Rode em modo desenvolvimento:

   ```bash
   npm run dev
   ```

4. Abra o endereço indicado (normalmente `http://localhost:5173/`).

## 🕹️ Como utilizar após conectado ao Firebase
1. **Menu principal**
   - Informe o código da mesa (ex.: `winterlake-principal`) e clique em “Conectar”.
   - Se quiser mudar de mesa, clique em “Sair” e entre com outro código.

2. **DM criando uma nova mesa**
   - Vá em “Sou DM” → aba *Criar nova mesa*.
   - Informe código, senha do DM e (opcional) um nome amigável.
   - Ao salvar, você será levado ao painel com o link pronto para compartilhar. O link usa hash (`#/character-select?mesa=codigo`) – basta enviar para os jogadores.

3. **DM entrando em mesa existente**
   - Na aba *Entrar em mesa existente*, digite o código e a senha cadastrada anteriormente.
   - O painel mostra status da sincronização, botão para copiar link e lista completa de jogadores/locais.

4. **Jogadores**
   - No menu principal, informe o código que o DM passou e clique em “Sou Player”.
   - Escolha ou crie o personagem. Toda alteração (HP, inventário, movimentação) é salva automaticamente no Firestore.

5. **Painel do DM**
   - Botão “Apply Changes” grava o estado editado diretamente no Firestore.
   - Cada local já vem com imagem e link ambiente (YouTube). É possível editar, trocar imagem ou título e salvar.
   - O painel mostra erros de sincronização caso falhe alguma gravação – normalmente por falta de conexão ou regras do banco.

## 🚀 Deploy sugerido
1. **Firebase Hosting** (opção mais simples se já está usando o Firebase):
   - Instale a CLI: `npm install -g firebase-tools`
   - Faça login: `firebase login`
   - No diretório `projetão oficial`, execute `firebase init hosting` e escolha o projeto criado.
   - Rode o build: `npm run build`
   - Publique: `firebase deploy --only hosting`

2. **Outras opções**: Vercel, Netlify, Render ou qualquer hospedagem de SPA. Basta gerar o build (`npm run build`) e publicar a pasta `dist/`.

## 🔐 Observações de segurança
- O jogo funciona sem autenticação graças à senha do DM, mas isso **não protege o banco** caso alguém conheça o ID do projeto. Use regras abertas somente com pessoas de confiança.
- Para reforçar a proteção, considere ativar autenticação do Firebase posteriormente (e então restringir as regras para `request.auth != null`).

## 🧭 Próximos passos sugeridos
- Adicionar autenticação real (Firebase Auth) para proteger a mesa.
- Personalizar as ações/rumores em cada local – o painel já traz campos para isso.
- Criar rotinas de backup/exportação do estado do jogo usando o próprio Firestore (ex.: exportar coleções).

Divirta-se em Winterlake! Se precisar ajustar algo, o projeto agora está estruturado para acelerar qualquer melhoria futura.
