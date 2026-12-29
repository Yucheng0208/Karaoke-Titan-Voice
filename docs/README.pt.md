[English](../README.md) | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Português** | [Tiếng Việt](README.vi.md)

# Cantástico (KTV)

Transforma vídeos do YouTube e as suas próprias músicas em uma sala de karaokê, no macOS, Windows e Linux. É um projeto próprio para ensino e um exemplo de código aberto que une vídeo da web, áudio em tempo real e separação de voz com IA. As músicas do YouTube tocam dentro do aplicativo; nada é baixado.

## Recursos

- **Músicas**: busque no aplicativo. Primeiro os seus arquivos, depois os clipes oficiais e então o resto. Também dá para colar um link.
- **Pedidos pelo celular**: escaneie o QR code e digite o PIN de quatro dígitos para buscar, adicionar, ordenar e pular músicas. Sem Wi-Fi em comum, conecte o computador e os celulares ao ponto de acesso de um celular. Dez PINs errados bloqueiam o celular por 15 minutos; o computador pode desbloquear. O celular também envia mensagens, dispara efeitos, mostra o clipe em sincronia e serve de microfone.
- **Remoção de voz com IA** em tempo real: original, guia, karaokê ou qualquer ponto entre eles.
- **Letras** do LRCLIB, alinhadas automaticamente à voz e preenchidas da esquerda para a direita; você pode colar as suas ou ajustar o tempo.
- **Duetos**: cores para homem, mulher e ambos.
- **Afinação**: a sua nota ao lado da melodia original, com cerca de três segundos de antecedência.
- **Som**: tom, velocidade, equalizador, eco e reverberação; microfone e fones à escolha.
- **Jogos**: adivinhe a música (por idioma, época ou cantor, cinco opções e três ajudas) e adivinhe a nota, com celulares e computador juntos.
- **Clima**: efeitos, sons, tela cheia, imagens de espera, aplausos, mensagens e cores.
- **Imagem**: qualidade à escolha e melhoria de vídeos ruins.

## Instalação

1. Baixe na página Releases: dmg para macOS (`arm64` para Apple silicon, `x64` para Intel), `setup.exe` para Windows, `AppImage` ou `deb` para Linux.
2. O macOS bloqueia a primeira abertura: permita em Ajustes do Sistema > Privacidade e Segurança > Abrir Mesmo Assim. No Windows, se o SmartScreen aparecer, escolha Mais informações > Executar assim mesmo.
3. Permita o microfone e a rede local quando solicitado (necessária para os celulares).
4. Use fones, ou o microfone vai captar a música.

## A sua pasta

`KTV` dentro da pasta de vídeos (`~/Movies/KTV` no macOS):

| | |
|---|---|
| `Songs` | as suas músicas (MP3, MP4, M4A, WAV, FLAC…); um `.lrc` com o mesmo nome traz a letra |
| `Ads` | imagens ou vídeos exibidos enquanto a música é preparada |
| `marquee.txt` | mensagens, uma por linha |
| outras imagens ou vídeos | tela de espera |

## No navegador, com Docker

Baixe este projeto e troque `192.168.1.23` pelo IP do seu computador na rede local:

```bash
mkdir -p KTV
```

```bash
KTV_ADDRESS=192.168.1.23 docker compose up -d --build
```

Abra <http://localhost:8080> no Chrome ou no Edge. Músicas, anúncios e `marquee.txt` ficam na pasta `KTV`, ao lado de `compose.yaml`.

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
