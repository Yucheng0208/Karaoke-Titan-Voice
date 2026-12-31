[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Português** | [Tiếng Việt](README.vi.md)

<p align="center"><img src="../src/ui/logo.png" width="180" alt="Cantástico"></p>

# Cantástico (KTV)

Transforma vídeos do YouTube e as suas próprias músicas em uma sala de karaokê, no macOS, Windows e Linux. É um projeto próprio para ensino e um exemplo de código aberto que une vídeo da web, áudio em tempo real e separação de voz com IA. As músicas do YouTube tocam dentro do aplicativo; nada é baixado.

## Recursos

- **Músicas**: busque no aplicativo. Primeiro os seus arquivos, depois os clipes oficiais e então o resto. Também dá para colar um link.
- **Pedidos pelo celular**: escaneie o QR code e digite o PIN de quatro dígitos para buscar, adicionar, ordenar e pular músicas. Sem Wi-Fi em comum, conecte o computador e os celulares ao ponto de acesso de um celular. Dez PINs errados bloqueiam o celular por 15 minutos; o computador pode desbloquear. O celular também envia mensagens, dispara efeitos e serve de microfone.
- **Remoção de voz com IA** em tempo real: original, guia, karaokê ou qualquer ponto entre eles.
- **Letras** do LRCLIB, alinhadas automaticamente à voz e preenchidas da esquerda para a direita; escolha o idioma e a versão, cole as suas (mesmo sem tempos), ajuste o tempo ou desligue em **Legendas**.
- **Duetos**: cores para homem, mulher e ambos.
- **Afinação**: a sua nota ao lado da melodia original, com cerca de três segundos de antecedência.
- **Som**: tom, velocidade, equalizador, eco e reverberação; microfone e fones à escolha.
- **Jogos**: adivinhe a música (por idioma, época ou cantor, cinco opções e três ajudas) e adivinhe a nota, com celulares e computador juntos.
- **Clima**: efeitos, sons, tela cheia, imagens de espera, aplausos, mensagens e cores.
- **Imagem**: qualidade à escolha e melhoria de vídeos ruins.

## Instalação

1. Baixe na página [Releases](https://github.com/Yucheng0208/Karaoke-Titan-Voice/releases/latest): dmg para macOS (`arm64` para Apple silicon, `x64` para Intel), `setup.exe` para Windows, `AppImage` ou `deb` para Linux.
2. O macOS bloqueia a primeira abertura: permita em Ajustes do Sistema > Privacidade e Segurança > Abrir Mesmo Assim. No Windows, se o SmartScreen aparecer, escolha Mais informações > Executar assim mesmo.
3. Permita o microfone e a rede local quando solicitado (necessária para os celulares).
4. Use fones, ou o microfone vai captar a música.

## Como usar

1. **Escolher uma música.** Digite um título, artista ou link no campo do topo e clique em **Buscar**. Em um resultado, **Adicionar** coloca no fim da fila e **Tocar depois** deixa para a próxima. A primeira começa sozinha.
2. **Pedir pelo celular.** Escaneie o QR code no canto inferior direito e digite o PIN de quatro dígitos abaixo dele. Se um celular for bloqueado, clique no QR code do computador e em **Desbloquear**. Fora isso, um clique mostra o código grande por alguns segundos.
3. **Cantar.** Ative **Microfone** e escolha **Original**, **Guia** ou **Karaokê**. Mude **Tom** e **Velocidade** com − e +.
4. **Ordem.** **Recomeçar** volta ao início e **Pular** passa para a próxima. Em **Na fila**, arraste o botão de grade para reordenar, ou remova músicas.
5. **Letra.** Em **Letra**, ajuste com **Tempo da letra**, cole a sua ou toque nas linhas para dividir o dueto. **Legendas** mostra ou esconde a letra; se estiver errada, mude **Idioma da letra** ou **Versão da letra**.
6. **Som.** Em **Som**, escolha o microfone e os fones e ajuste volume, eco e reverberação.
7. **Jogos.** Clique em **Jogos**, escolha **Adivinhe a música** ou **Adivinhe a nota** e depois **Começar**. Os celulares entram pelo mesmo QR code; **Sair do jogo** volta às músicas.
8. **Clima.** **Efeitos** e **Aplausos** para animar, **Tela cheia** para ver em tamanho grande.
9. **Ajustes.** Em **Ajustes** ficam idioma, qualidade do vídeo, mensagens e cores. **Abrir pasta** abre a pasta das suas músicas e imagens.

## A sua pasta

`KTV` dentro da pasta de vídeos (`~/Movies/KTV` no macOS):

| | |
|---|---|
| `Songs` | as suas músicas (MP3, MP4, M4A, WAV, FLAC…); um `.lrc` com o mesmo nome traz a letra |
| `Ads` | imagens ou vídeos exibidos enquanto a música é preparada |
| `marquee.txt` | mensagens, uma por linha |
| outras imagens ou vídeos | tela de espera |

## No navegador, com Docker

1. Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop/) e abra-o.
2. Baixe o projeto:

   ```bash
   git clone https://github.com/Yucheng0208/Karaoke-Titan-Voice.git
   ```

   ```bash
   cd Karaoke-Titan-Voice
   ```

3. Crie nessa pasta um arquivo de texto chamado `.env` com o IP do computador na rede local (macOS: Ajustes do Sistema > Wi-Fi > Detalhes; Windows: `ipconfig`):

   ```text
   KTV_ADDRESS=192.168.1.23
   ```

4. Crie a pasta das músicas, depois compile e inicie. A primeira vez leva alguns minutos:

   ```bash
   mkdir KTV
   ```

   ```bash
   docker compose up -d --build
   ```

5. Abra <http://localhost:8080> no Chrome ou no Edge e clique no botão de começar. Músicas, anúncios e `marquee.txt` ficam na pasta `KTV`.

Parar:

```bash
docker compose down
```

Atualizar para a versão mais nova:

```bash
git pull
```

```bash
docker compose up -d --build
```

Se algo não funcionar, veja as mensagens:

```bash
docker compose logs
```

- As suas músicas: tudo o que o aplicativo oferece, inclusive a remoção de voz com IA.
- Músicas do YouTube: tocam no player incorporado do YouTube, com fila, letras, celulares e jogos. O navegador não dá acesso ao som, então não há remoção de voz, mudança de tom nem linha de afinação; pode haver anúncios, e alguns vídeos não permitem incorporação. O aplicativo para computador não tem esses limites.
- A tela de karaokê só abre no próprio computador. Para abrir em outros, remova `127.0.0.1:` em `compose.yaml`, defina `KTV_PASSWORD` e acesse `https://<IP>:8081`; o navegador avisa uma vez por causa do certificado próprio.

## Limites

- Depois de começar ou saltar há uma espera de 4,5 segundos.
- Coros e muita reverberação podem permanecer.
- Depende do layout das páginas do YouTube, que pode mudar.
- Versões instrumentais não têm voz, então não há prévia da melodia, contagem nem alinhamento automático da letra.

Funcionamento e desenvolvimento: [versão em inglês](../README.md#how-it-works).

## Aviso legal

Somente para estudo pessoal, ensino e pesquisa. O aplicativo não tem ligação com YouTube, Google, KKBOX, LRCLIB ou qualquer gravadora. Você é responsável pelos direitos autorais, pelos termos dos sites usados e por todas as consequências do mau uso. Fornecido como está, sem garantia. O texto completo está na página de informações do aplicativo.

## Licença

[GNU General Public License v3](../LICENSE)
