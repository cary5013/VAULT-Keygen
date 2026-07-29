# VAULT KeyGen

Plataforma premium de segurança e privacidade — geração de passwords, passphrases, usernames, chaves de API, hashing, encoding, QR codes, verificação de fugas de dados e um cofre local encriptado. 100% offline, sem telemetria, sem tracking.

Construído com **Electron + React + TypeScript + Vite + TailwindCSS + Zustand + Framer Motion**.

---

## ✅ Estado atual

Este projeto já foi validado neste ambiente:

- `npm install` — concluído sem erros
- `npx tsc -b --noEmit` — 0 erros de TypeScript
- `npm run build` (Vite) — build de produção do renderer concluído com sucesso
- `npm run build:electron` — processo principal do Electron compilado e verificado sintaticamente

**O que isto significa:** o código compila e está estruturalmente correto. O que **não** foi possível fazer neste ambiente (sandbox Linux sem interface gráfica) é abrir a janela Electron e testar visualmente a interação, nem gerar o `.exe` final assinado — isso requer correr `electron-builder` numa máquina Windows (ou macOS/Linux com Wine) ou via GitHub Actions. Instruções abaixo.

---

## 📁 O que está implementado

| Módulo | Estado |
|---|---|
| Dashboard (estatísticas, estado do sistema, atalhos) | ✅ Completo |
| Password Generator (comprimento, símbolos, emoji, unicode, lote, histórico, favoritos) | ✅ Completo |
| Passphrase / Diceware Generator (PT/EN) | ✅ Completo |
| Username Generator (Discord, Steam, GitHub, Instagram, TikTok, Kick, YouTube, Twitch, X) | ✅ Completo |
| API Key / JWT / OAuth / Session / UUID / License / Activation Generator | ✅ Completo |
| Random Generator (nomes, datas, cores, MAC, IPv4/IPv6, JSON, lorem ipsum) | ✅ Completo |
| Encoding (Base64, URL, HEX, ASCII, Binary, Unicode) — encode e decode | ✅ Completo |
| Hash Generator (MD5, SHA1, SHA256, SHA512, Bcrypt, Argon2id) | ✅ Completo |
| QR Code (gerar, exportar PNG e SVG) | ✅ Completo |
| File Hash Checker (SHA1/256/512, comparação) | ✅ Completo |
| Password Strength (entropia, força, tempo de quebra, sugestões, Password Evolution) | ✅ Completo |
| Leak Checker (HIBP via k-anonimato — a password nunca sai da máquina) | ✅ Completo |
| Clipboard Manager (histórico com expiração automática) | ✅ Completo |
| Secure Notes (encriptadas localmente com AES-256-GCM) | ✅ Completo |
| Vault (passwords, PIN, licenças, chaves — AES-256-GCM + PBKDF2 200k) | ✅ Completo |
| Password Policy Builder (modelos, teste em tempo real, export/import) | ✅ Completo |
| **Atualizações** (histórico interno por versão/categoria/hora + verificação externa via GitHub Releases) | ✅ Completo |
| HMAC (HMAC-SHA256/512) | ✅ Completo |
| Presets rápidos no Password Generator (Wi-Fi, Banca, Jogos, PIN, Máxima segurança) | ✅ Completo |
| Chaves estilo SaaS (sk_live_/sk_test_/pk_test_/whsec_) | ✅ Completo |
| Vault com etiquetas e pesquisa | ✅ Completo |
| Command Palette estilo Spotlight (⌘K / Ctrl+K) | ✅ Completo |
| Sistema de notificações (toasts) | ✅ Completo |
| Temas Black Edition / Graphite / Obsidian | ✅ Completo |
| Auto-updater (GitHub Releases, changelog, download e reinício controlados pelo utilizador) | ✅ Estrutura completa (requer publicar um release real para testar) |
| Backup/Restauro | ⚠️ Exportação funcional; importação valida o ficheiro mas ainda não faz merge de dados |
| Password Policy Builder, Sistema de plugins | 🔜 Não implementado — arquitetura modular preparada para os adicionar |

---

## 🚀 Correr em modo desenvolvimento

Requisitos: Node.js 20+.

```bash
npm install
npm run dev
```

Isto arranca o Vite (porta 5173) e o Electron ao mesmo tempo, com hot-reload no renderer.

---

## 📦 Gerar o instalador Windows (.exe)

**Importante:** o `electron-builder` só consegue empacotar de forma fiável para Windows a partir de uma máquina Windows, ou a partir de Linux/macOS com Wine instalado. Este sandbox não tem nenhum dos dois, por isso este passo tem de ser feito por si, numa das seguintes formas:

### Opção A — na sua máquina Windows
```bash
npm install
npm run dist:win
```
O instalador `.exe` (NSIS) fica em `release/`.

### Opção B — GitHub Actions (recomendado, gera e publica automaticamente)
Crie `.github/workflows/build.yml`:

```yaml
name: Build
on:
  push:
    tags: ["v*"]
jobs:
  build:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm install
      - run: npm run dist:win
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```
Ao criar uma tag (`git tag v1.0.0 && git push --tags`), o workflow compila e publica o `.exe` automaticamente num GitHub Release — que é exatamente o que o auto-updater (`electron-updater`) vai consultar.

### Antes de gerar o instalador
1. Substitua `SEU_UTILIZADOR_GITHUB` em `package.json` (`build.publish`) pelo seu utilizador/repositório reais.
2. Coloque os ícones em `build/icon.ico` (Windows), `build/icon.icns` (macOS), `build/icon.png` (Linux) — ver `build/README-ICONS.txt`.
3. Sem certificado de assinatura de código, o Windows/SmartScreen vai mostrar um aviso de "editor desconhecido" — normal para apps gratuitas sem certificado EV, não impede a instalação.

---

## 🆕 Nova categoria: Atualizações

Esta é a peça central deste pedido: uma categoria própria na sidebar ("Atualizações") com duas partes independentes:

1. **Histórico interno** (`src/lib/changelog.ts`) — cada versão da app lista as suas alterações, organizadas por categoria (Password Generator, Hash, Vault, Dashboard, etc.), com o tipo de mudança (Nova funcionalidade / Correção / Melhoria / Segurança), data e hora exatas. É pesquisável e filtrável por tipo, e o Dashboard mostra um resumo das últimas alterações. Para adicionar uma entrada nova no futuro, basta acrescentar um objeto a `CHANGELOG` nesse ficheiro — a interface atualiza-se sozinha.

2. **Atualização externa para a comunidade** — painel que liga diretamente à infraestrutura `electron-updater` já existente: botão "Verificar atualizações agora", download e instalação controlados pelo utilizador, e um link direto para os GitHub Releases públicos do projeto, para quem preferir descarregar manualmente. É a mesma distribuição pública descrita na secção "Gerar o instalador Windows" — esta página é a face visível dela dentro da app.

## 🛠️ Outras funcionalidades novas nesta iteração

- **HMAC** (HMAC-SHA256/512) na categoria Hashing, com mensagem e chave secreta configuráveis.
- **Presets rápidos** no Password Generator (Wi-Fi Router, Banca, Jogos, PIN numérico, Máxima segurança).
- **Chaves estilo SaaS** na categoria API & Chaves (`sk_live_`, `sk_test_`, `pk_test_`, `whsec_`), para preencher ambientes de desenvolvimento.
- **Etiquetas e pesquisa no Vault** — organize passwords, PIN, licenças e chaves por etiqueta livre (ex: "trabalho", "email") e filtre por etiqueta ou título.
- **Definições** ganhou: atalhos de teclado, estatísticas reais de armazenamento local (nº de itens e tamanho estimado por categoria), atalho direto para Atualizações, e uma "Zona de perigo" com reposição total da aplicação (com confirmação em dois passos).



Após feedback, o visual foi ajustado de um estilo "Liquid Glass" translúcido para um **design flat profissional** (mais próximo de dashboards como Linear/Vercel/Stripe): superfícies sólidas (`--surface`, `--surface-2`), bordas finas bem definidas, cantos a 12-18px, cartões com leve elevação e hover de profundidade (`translateY(-2px)`), botões e inputs com estados de foco nítidos (anel de 4px na cor de destaque).

A aplicação foi também rebrandada como **VAULT KeyGen — by VAULT Interactive**, com a assinatura visível na sidebar e no rodapé das Definições.

**Cor de destaque (accent) real e funcional** continua disponível em `Definições → Cor de destaque`, com 10 tons à escolha — aplica-se instantaneamente a botões, toggles, sliders, badges, navegação ativa e seleções em toda a app via uma única CSS custom property, persistida localmente.

**Sistema de notificações (toasts)** — novo: ações como copiar para a área de transferência agora mostram feedback visual consistente no canto inferior direito, em vez de depender de texto inline por página.

**Nova funcionalidade: Password Policy Builder** — crie políticas de password personalizadas (comprimento, complexidade, entropia mínima, padrões proibidos), teste em tempo real contra uma password de exemplo, e exporte/importe como JSON. Inclui 4 modelos prontos: Padrão VAULT, NIST 800-63B, Corporativa Rígida e Alta Segurança.

## 🐛 Correção: categoria Random não funcionava

O componente `Row` da página *Random Generator* estava a ser **declarado dentro da função da página**, o que faz o React tratá-lo como um tipo de componente novo a cada re-render — a subárvore inteira era desmontada e remontada a cada clique, e os botões pareciam não responder. Foi movido para fora do componente (nível de módulo), o que resolve o problema de raiz. Também foi adicionado um botão "Gerar tudo novamente" para regenerar todos os valores da página de uma só vez.

## 🔐 Notas de segurança


- Todo o processamento acontece localmente — nenhuma password, chave ou nota sai do computador.
- O único pedido de rede da aplicação é o **Leak Checker**, que usa o modelo *k-anonymity* da API pública Pwned Passwords: apenas os primeiros 5 caracteres de um hash SHA-1 são enviados, nunca a password em si.
- O Vault usa AES-256-GCM com chave derivada por PBKDF2 (200 000 iterações) a partir da master password. Se perder a master password, o conteúdo não pode ser recuperado — por desenho.
- CSP restritivo definido em `index.html`; `contextIsolation` e `sandbox` ativos no Electron; navegação para domínios externos bloqueada no processo principal.

---

## 🗂️ Arquitetura

```
vault-keygen/
├── electron/           # Processo principal (Electron) — main, preload, updater
├── src/
│   ├── lib/crypto/      # Motor de geração e hashing (puro TS, sem dependência de UI)
│   ├── lib/vault/       # Encriptação AES-256-GCM do cofre
│   ├── store/           # Estado global (Zustand) com persistência local
│   ├── components/      # Design system (ui/) e layout (layout/)
│   └── pages/            # Uma página por módulo funcional
```

Separação total entre o motor criptográfico (`lib/crypto`), o estado (`store`) e a interface (`pages`/`components`) — qualquer novo gerador ou ferramenta pode ser adicionado sem tocar no resto.
