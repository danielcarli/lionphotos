<div align="center">

<img src="../src/workbench/browser/media/logo.svg" width="96" height="96" alt="Logo do LionPhotos">

# LionPhotos

### Todas as fotos que você já tirou, encontradas em segundos.

O LionPhotos abre as pastas onde as suas fotos e vídeos já estão (o seu disco, um HD externo, uma pasta na nuvem) e deixa você encontrar, selecionar, descrever e entregar. Nada é importado, nada sai do seu computador, e é gratuito.

<sub>pela <b>LionPhotos Team</b> · criado e idealizado por <b>Daniel Michelon De Carli</b> · irmão do <a href="https://github.com/danielcarli/lionorganizer">LionOrganizer</a></sub>

[English](../README.md) · **Português (Brasil)** · [Português (Portugal)](README.pt-PT.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

<p>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe"><img src="https://img.shields.io/badge/Windows-Baixar%20.exe-0194b2?style=for-the-badge&labelColor=161214" alt="Windows .exe"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg"><img src="https://img.shields.io/badge/macOS-Baixar%20.dmg-0194b2?style=for-the-badge&labelColor=161214" alt="macOS .dmg"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb"><img src="https://img.shields.io/badge/Linux-Baixar%20.deb-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .deb"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm"><img src="https://img.shields.io/badge/Linux-Baixar%20.rpm-0194b2?style=for-the-badge&labelColor=161214" alt="Linux .rpm"></a>
  <a href="https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage"><img src="https://img.shields.io/badge/Linux-Baixar%20AppImage-0194b2?style=for-the-badge&labelColor=161214" alt="Linux AppImage"></a>
</p>

<a href="https://github.com/danielcarli/lionphotos/releases/latest"><img src="https://img.shields.io/github/v/release/danielcarli/lionphotos?label=vers%C3%A3o%20mais%20recente&color=e5307a&labelColor=161214" alt="versão mais recente"></a>

<sub><a href="https://github.com/danielcarli/lionphotos/releases">Todas as versões</a> · <a href="#baixar">Como instalar</a></sub>

<img src="screenshots/photos-grid.webp" alt="LionPhotos: a grade de fotos com a árvore de pastas e o painel de informações" width="900">

**Sem importar nada** · **Nada sai do seu computador** · **100 mil fotos rolam como 100** · **Gratuito e de código aberto**

![Versão 2.3.1](https://img.shields.io/badge/version-2.3.1-161214)
![Status: teste beta](https://img.shields.io/badge/status-beta%20test-e5307a)
![Licença: MIT](https://img.shields.io/badge/license-MIT-0194b2)
![Plataformas: Windows, macOS, Linux](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-161214)
![Electron](https://img.shields.io/badge/Electron-45-eecd25)
![Idiomas: 10](https://img.shields.io/badge/UI%20languages-10-e5307a)

</div>

> **Teste beta.** O LionPhotos já serve para o uso diário e é testado numa coleção real de cerca de 15 mil fotos e vídeos, mas ainda está em beta: podem aparecer arestas, e é bom ter um backup da coleção antes de reorganizá-la pela primeira vez. [O que beta quer dizer aqui](#teste-beta).

## O LionPhotos em um minuto

**Um organizador e um catálogo para quem fotografa muito.** Reúne o essencial de uma biblioteca de fotos (marcações, álbuns, descrições IPTC, RAW + JPEG, ajustes que nunca tocam no arquivo) e o que se espera de uma galeria moderna (pessoas, pets, lugares, pesquisa pelo que a foto mostra, pilhas de fotos parecidas).

**Feito a partir do uso real.** As funções nasceram de problemas reais: uma pasta na nuvem lenta, pares RAW + JPEG, a mesma foto em três lugares, comparar duas fotos antes de descartar uma.

**Testado numa coleção grande.** Mais de 70 mil fotos num HD externo USB 3.1 continuam fluidas de navegar; só as primeiras miniaturas da coleção inteira levam tempo.

## O que você faz com ele

As coleções crescem mais rápido do que alguém consegue organizar. Estas são as tarefas para as quais o LionPhotos foi feito.

### Abrir as suas pastas como elas são

Sem importar e sem copiar: o LionPhotos lê as pastas como estão, faz cada miniatura uma vez e só refaz quando o arquivo muda. 100 mil itens rolam como 100. O que você faz com as fotos (álbuns, pessoas, marcações, descrições, ajustes, recortes) também fica numa pasta oculta dentro da coleção, então o mesmo HD externo abre com tudo em outro computador. Cada pasta pode ganhar um apelido (*Dar um apelido…*, no menu dela no alto da barra lateral), mostrado onde ela aparece no lugar do fim do caminho — útil quando vários discos têm uma pasta chamada *Fotos*. A árvore inteira da pasta é lida; *Parar* (`Esc`) deixa o que já foi lido, e *Retomar* continua pelas pastas que faltam — também depois de fechar o programa.

<p align="center"><img src="screenshots/photos-timeline.webp" alt="Fotos" width="860"><br><sub><b>Fotos</b>: grade por mês, com os anos à mão na lateral</sub></p>

<p align="center"><img src="screenshots/photos-list.webp" alt="Lista" width="49%"> <img src="screenshots/photos-menu.webp" alt="O menu Mais" width="49%"><br><sub><b>Lista</b>: pasta, tipo, tamanho, data · <b>Mais</b>: um menu só, o mesmo do clique direito</sub></p>

### Encontrar qualquer foto

Pesquise por nome, pasta, câmera, autor, descrição, álbum, rótulo, projeto, pessoa, pet ou lugar, ou pelo que a foto mostra: digite *praia*, *cachorro* ou *aniversário*. Rostos, pets e cenas são reconhecidos no seu computador.

<p align="center"><img src="screenshots/search.webp" alt="Busca" width="860"><br><sub><b>Busca</b>: na barra de título, na coleção inteira</sub></p>

### Selecionar um ensaio em minutos

Marque enquanto navega: `1` ótima, `2` OK, `3` para o Limbo. *Empilhar fotos* (na barra do topo, ao lado do menu de categorias, com *Fotos parecidas*) junta as fotos que, na prática, são a mesma imagem e mostra a melhor de cada pilha; *Comparar* põe duas ou mais lado a lado. O que você descarta espera no Limbo, e só o Limbo manda arquivos para a Lixeira. A **Triagem** (`T`, ou o botão acima das fotos) mostra a seleção, ou as fotos à vista, uma de cada vez e em tamanho grande: uma marcação leva à próxima, `Espaço` pula, as já marcadas são puladas, e no fim aparece o que foi para onde. As marcações são o que o Lightroom lê: ótima = ★★★★★, OK = ★★★, Limbo = rejeitada, como dizem os botões de marcação; estrelas dadas no Lightroom que já significam a mesma marcação ficam como estão.

<p align="center"><img src="screenshots/highlights.webp" alt="Destaques" width="860"><br><sub><b>Destaques</b>: só as fotos marcadas como ótimas ou OK, como um portfólio</sub></p>

### Organizar sem mover um arquivo

Álbuns, os seus próprios rótulos, pessoas, pets, lugares e projetos ficam no catálogo: uma foto pode estar em vários, e os arquivos continuam onde estão. *Sugerir álbuns* agrupa as fotos como foram tiradas e dá nome pelo que elas mostram; os lugares se preenchem pelo GPS e aparecem num mapa-múndi desenhado no seu computador.

*Fotos* guarda também as coleções: os botões no alto levam a *Todas as fotos* · *Coleções* · *Álbuns* · *Pessoas e pets* · *Rótulos* · *Lugares* e a barra lateral tem as pastas e depois as coleções numa árvore só. *Coleções* junta álbuns, pessoas e pets, rótulos e lugares: *Tudo* mostra uma faixa de cada, com uma busca para todos e *Nova coleção* para criar qualquer um; os botões no alto levam a um tipo só, e a barra lateral lista todos numa árvore. *Ferramentas* é um ícone só: Visão geral, Arquivos repetidos, Organizar, Histórico da Lixeira e Configurações são abas no alto. *Arrumar rótulos* encontra rótulos que são a mesma palavra duas vezes, um dentro do outro ou nas mesmas fotos, e os junta; um rótulo de uma ou duas fotos pode ser juntado a outro, virar álbum ou ser tirado. *Conferir em lote*, em Pessoas, passa pelos rostos sugeridos uma pessoa de cada vez, a começar pelas que têm mais fotos: `Enter` confirma todos e segue.

<p align="center"><img src="screenshots/collections.webp" alt="Coleções" width="860"><br><sub><b>Coleções</b>: álbuns, pessoas e pets, rótulos e lugares numa aba só</sub></p>

<p align="center"><img src="screenshots/albums.webp" alt="Álbuns" width="49%"> <img src="screenshots/album.webp" alt="Dentro de um álbum" width="49%"><br><sub><b>Álbuns</b>: mosaico por ano · <b>Dentro de um álbum</b>: mosaico, grade uniforme, lista ou destaques</sub></p>

<p align="center"><img src="screenshots/places-map.webp" alt="Lugares" width="860"><br><sub><b>Lugares</b>: num mapa-múndi desenhado neste computador</sub></p>

### Um painel, quatro tarefas

Ao lado das fotos, um painel com quatro abas numa régua estreita: **Organização** (marcação, categoria, rótulos, álbuns, pessoas, lugares), **Ajustar**, **Descrever** e **Info** (o arquivo e a câmera). As teclas `O`, `E`, `D` e `I` abrem cada uma, e `H` recolhe o painel.

### Editar rápido, sem tocar no original

Exposição, cor, preto e branco, recorte, nivelamento, correções de lente e de perspectiva e revelação de RAW, ao vivo, na placa de vídeo. Tudo fica no catálogo: o arquivo nunca muda, e `\` mostra o original a qualquer momento. Num arquivo RAW, a chave **Revelar o RAW (16 bits)** passa os ajustes do JPG de 8 bits da câmera para os dados do sensor.

<p align="center"><img src="screenshots/viewer.webp" alt="Visualizador" width="49%"> <img src="screenshots/lens.webp" alt="Correção de lente" width="49%"><br><sub><b>Visualizador</b>: com o painel de edição · <b>Correção de lente</b>: perspectiva corrigida à mão</sub></p>

### Descrever e entregar

Título, descrição, audiodescrição, autor, lugar e palavras-chave para uma foto ou cem, salvos enquanto você digita e legíveis por outros programas (IPTC e XMP). Só são gravados nos arquivos quando você pede, depois de ver o que vai ser gravado. Os recortes vêm nos formatos de cada rede social, e as exportações têm nomes consistentes, tamanhos e os metadados que você escolher.

<p align="center"><img src="screenshots/metadata.webp" alt="Descrição" width="860"><br><sub><b>Descrição</b>: metadados IPTC, salvos enquanto você digita</sub></p>

<p align="center"><img src="screenshots/crop.webp" alt="Recorte" width="49%"> <img src="screenshots/export.webp" alt="Exportar fotos" width="49%"><br><sub><b>Recorte</b>: para Instagram, Stories, YouTube… · <b>Exportar fotos</b>: nomes consistentes, tamanhos para cada rede</sub></p>

### Liberar espaço e arrumar o disco, com desfazer

Arquivos repetidos são encontrados pelo conteúdo, e as cópias a mais vão para o Limbo. *Reorganizar a coleção* propõe uma estrutura de pastas clara (`2025/2025-12-24-Natal`) para revisar antes de qualquer coisa se mover. Toda mudança em arquivos mostra o plano, pede um código de 3 caracteres digitado e pode ser desfeita.

<p align="center"><img src="screenshots/duplicates.webp" alt="Arquivos repetidos" width="860"><br><sub><b>Arquivos repetidos</b>: encontrados pelo conteúdo</sub></p>

<p align="center"><img src="screenshots/reorganize.webp" alt="Reorganizar a coleção: a proposta, pasta por pasta, antes de qualquer coisa se mover" width="860"></p>

### Mantenha uma cópia em dia, em outro disco

*Sinc. e Backup*, aba própria logo depois do Limbo, compara duas pastas pelo conteúdo: as fotos que faltam no destino são copiadas para as mesmas subpastas, cada cópia conferida, nada substituído nem apagado. Álbuns, pessoas, marcações e descrições vão junto, uma simulação mostra tudo antes, e um relatório guarda o que cada sincronização fez. Os arquivos que o LionPhotos apagou na origem e que o destino ainda tem são encontrados pelo conteúdo, e ao final ele pergunta se você quer enviá-los também para o Limbo do destino. Cada par de pastas sincronizado fica no topo da página com a situação da última vez — em dia, ou faltando tantas fotos — e *Verificar de novo* refaz a análise com um clique; a aba mostra quantas cópias estão atrasadas.

<p align="center"><img src="screenshots/sync.webp" alt="Sincronização e Backup" width="49%"> <img src="screenshots/sync-report.webp" alt="Relatório da sincronização" width="49%"><br><sub><b>Sincronização e Backup</b>: a análise, de um cartão SD para a coleção · <b>Relatório da sincronização</b>: o que chegou, em círculos, meses e anos</sub></p>

**Pronto para reencontrar as suas fotos?** [Baixe o LionPhotos](#baixar) para Windows, macOS ou Linux: gratuito, sem conta, em 10 idiomas.

## Por que o LionPhotos

- **As suas pastas, como elas são.** Sem importar e sem biblioteca fechada: as fotos ficam onde você as pôs, e os seus outros programas continuam funcionando com elas.
- **Local e privado.** Sem conta e sem telemetria; só vai à internet quando você pede para procurar uma versão nova. Rostos, pets e cenas são reconhecidos no seu computador. O plugin Claude é o único caminho pelo qual fotos saem: só depois de você ligar a integração local dele, e só quando você pede ao Claude — o aplicativo Claude recebe cópias reduzidas do LionPhotos e as envia à Anthropic, na sua conta; o LionPhotos em si continua sem ir a lugar nenhum.
- **Rápido em qualquer tamanho.** A grade desenha só o que está na tela, e cada miniatura é feita uma vez. Coleções grandes em HDs externos continuam fluidas.
- **Todos os formatos.** JPEG, HEIC/HEIF, TIFF, PSD/PSB, RAW das principais marcas (CR3, CR2, NEF, ARW, RAF, DNG…) e vídeos (MP4, MOV, MTS, AVI…).
- **Seguro por projeto.** Toda mudança em arquivos mostra o plano antes, pede um código de 3 caracteres digitado e pode ser desfeita. Excluir passa pelo Limbo e depois pela Lixeira, nunca de vez.
- **O catálogo viaja com as fotos,** num formato JSON aberto e documentado que outros programas conseguem ler.
- **Organiza de verdade.** Álbuns, rótulos, projetos, pessoas, pets e lugares no catálogo e, quando você quiser, pastas e nomes de arquivo no disco, com o RAW, o JPEG e os arquivos auxiliares de uma foto sempre juntos.
- **Gratuito e de código aberto** (MIT), para Windows, macOS e Linux, em 10 idiomas.

## Para quem é

- **Fotógrafos, profissionais e entusiastas,** que guardam o trabalho em pastas e HDs externos, fotografam em RAW + JPEG e querem selecionar, encontrar e entregar sem importar tudo para um catálogo.
- **Equipes de comunicação e estúdios** que compartilham uma coleção entre computadores e pessoas, precisam de nomes consistentes, autoria e descrições acessíveis, e organizam o trabalho por projeto e cliente.
- **Famílias e quem tem anos de fotos de celular** espalhadas em pastas, e quer reencontrar pessoas, lugares e momentos e liberar espaço com segurança.
- **Quem se importa com privacidade:** nada é enviado, não há conta e nada passa pela rede.

## O que ele é, e o que não é

O LionPhotos é um **organizador e um catálogo**. O trabalho principal dele é pôr tudo em ordem: encontrar uma foto, selecionar um ensaio, montar álbuns e projetos e entregar o resultado.

Ele também **edita e corrige**, para o trabalho rápido e leve que a maioria das fotos precisa: exposição, cor, preto e branco, recorte e nivelamento, correções de lente, revelação de RAW.

**Não pretende substituir o Lightroom, o Photoshop ou outros editores dedicados à revelação de fotos.** Camadas, retoque local e composição ficam com esses programas; o LionPhotos abre a foto neles (*Abrir com*) e traz o resultado de volta para o catálogo.

## Baixar

Baixe o instalador do seu sistema. Os links apontam sempre para a **versão mais recente**, e todo arquivo é conferido (SHA-256 e procedência de build assinada).

- **Windows 10/11** (x64, ARM): um instalador com o programa completo dentro (cerca de 150 MB): nada é baixado durante a instalação, que leva segundos. → [`LionPhotos-Setup.exe`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup.exe) · [ARM](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-Setup-arm64.exe) · [`.zip` portátil, sem instalar](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-win-x64.zip)
- **macOS 11+** (Apple Silicon, Intel): abra o `.dmg` e arraste o LionPhotos para Aplicativos. → [`LionPhotos-mac-universal.dmg`](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-mac-universal.dmg)
- **Linux** (x64): `.deb` para Ubuntu, Debian, Mint…, `.rpm` para Fedora, RHEL, openSUSE…, ou o AppImage para qualquer distribuição, sem instalar. → [`.deb`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos_amd64.deb) · [`.rpm`](https://github.com/danielcarli/lionphotos/releases/latest/download/lionphotos.x86_64.rpm) · [AppImage](https://github.com/danielcarli/lionphotos/releases/latest/download/LionPhotos-x86_64.AppImage)

> Os instaladores ainda não são assinados com um certificado pago. Na primeira vez, o Windows pode mostrar "O Windows protegeu o computador" (**Mais informações › Executar assim mesmo**) e o macOS pede para liberar o app em **Ajustes do Sistema › Privacidade e Segurança › Abrir Mesmo Assim**.

**Prefere o terminal?** macOS e Linux:

```bash
curl -fsSL https://github.com/danielcarli/lionphotos/releases/latest/download/install.sh | bash
```

[Todas as versões](https://github.com/danielcarli/lionphotos/releases) · [Guia de instalação](INSTALL.md) (em inglês): detalhes, como ele se mantém seguro, como atualizar e desinstalar.

## Teste beta

O LionPhotos está em **beta**. Isso quer dizer:

- Ele é usado todos os dias numa coleção real, e cada versão passa por mais de 100 verificações automáticas de ponta a ponta, mas ainda não foi usado em muitos computadores e coleções diferentes.
- **Testado com uma coleção grande em um disco comum:** mais de 70 mil arquivos em um HD externo USB 3.1 — um HD comum, não um SSD. Nesse teste, o desempenho tem se mostrado satisfatório.
- Antes de organizar, renomear ou reorganizar uma coleção pela primeira vez, **tenha um backup dela** (“Sinc. e Backup”, a aba logo depois do Limbo, copia para outro disco). Toda operação pode ser desfeita e nada é apagado de vez, mas o backup é a rede mais segura.
- Os instaladores ainda não são assinados com um certificado pago (veja [Baixar](#baixar)).
- Um arquivo RAW é editado, por padrão, sobre o JPG que a câmera guardou dentro dele (8 bits), que abre na hora. A chave **Revelar o RAW (16 bits)**, em Ajustes, edita os dados do sensor, revelados neste computador com a LibRaw, com mais margem em altas luzes e sombras. É nova e ainda está em ajuste (as cores não são as da câmera nem as do Lightroom) e precisa de placa de vídeo com WebGL 2. O **?** ao lado da chave explica as duas formas ali mesmo.
- Achou um problema ou tem uma sugestão? Abra uma [issue](https://github.com/danielcarli/lionphotos/issues) com a versão (na barra de status) e o que você fez. O LionPhotos nunca envia nada sozinho.

## Recursos

| | |
|---|---|
| **Fotos** | Grade por mês ou lista com pasta, tipo, dimensões, tamanho, data e detalhes; seleção com clique, Ctrl e Shift; zoom; filtros por tipo, ano, marcação, categoria e subpastas, mostrados como etiquetas que saem com um clique. A árvore de pastas (ou os anos) à esquerda e o painel de informações à direita — os dois podem ser escondidos, ou tudo com o modo foco (`\`). **A busca na barra do título** (Ctrl+K ou Ctrl+F) procura em toda a coleção enquanto você digita — fotos, álbuns, projetos, pessoas, lugares, fotógrafos, câmeras, palavras-chave, pastas — e, quando os filtros escondem tudo, a página diz quais são, com um botão para tirar cada um. Dentro de um álbum, pessoa, pet, lugar ou projeto: mosaico, grade uniforme, lista ou destaques. Grade ou lista, tamanho e ordem ficam em **Exibição**; com fotos selecionadas, uma faixa oferece Marcar, Álbum, Comparar, Exportar, **Mais** (o mesmo menu do clique direito, com *Arquivo* ▸ para o que mexe no disco) e o Limbo por último. |
| **Visualizador** | Tamanho real na hora (a miniatura primeiro), arquivos RAW em tamanho real pelo JPEG que a câmera guardou neles, ← → para navegar, `I` para informações, zoom em tamanho real; vídeos tocam com controles. O controle de zoom vai do tamanho da tela a 400 %; a roda do mouse aproxima onde está o ponteiro, arrastar move a foto, `Z` alterna entre ajustar e tamanho real. *Editar* (ou `H`) mostra ou recolhe o mesmo painel de edição do painel de informações — categoria, álbuns, ajustes, descrição, autor e local; uma foto levada para uma categoria fora do filtro continua à vista, em cinza, com um aviso dizendo onde ela está agora. HEIC, HEIF e HIF também abrem em tamanho real; fotos HDR (PQ, HLG) são convertidas para a tela comum, no visualizador e nas miniaturas. Duplo clique dá zoom de 100 % no ponto clicado, e volta. Delete envia a foto ao Limbo com uma confirmação simples. O painel mostra uma tarefa por vez — Ajustar, Descrever, Info — e, numa janela de 1680 px ou mais, Descrever e Info à esquerda e Ajustar à direita; arraste a borda de um painel para alargá-lo. |
| **Ajustes** | Exposição, contraste, sombras e saturação no painel de informações, para uma foto ou várias, com histograma e prévia na hora (na placa de vídeo, ou no processador quando não há); copie e cole em outras fotos. O arquivo nunca muda: os ajustes ficam no catálogo (desfeitos com Ctrl+Z), as miniaturas e o visualizador os mostram (segure `\` para ver o original), e *Salvar cópia editada* grava um novo JPEG ao lado do original, com os metadados. *Exportar fotos* (Ctrl+E) gera arquivos novos das fotos editadas em qualquer pasta — JPEG, PNG ou TIFF, no tamanho de uma rede social ou de uma impressão, com nitidez de saída, nomes como `2026-07-24-Formatura-Ana-Souza-001.jpg`, com todos os metadados ou sem a localização e uma assinatura opcional — com o perfil sRGB; os originais nunca mudam. |
| **Edição** | Realces, brancos, pretos, balanço de branco (temperatura, matiz e conta-gotas), vibração, preto e branco com mistura por cor, vinheta e — na placa de vídeo — nitidez, textura e clareza; *Automático*, predefinições e antes e depois no visualizador (`Y`). **Recortar e endireitar** (`C`): livre ou numa proporção — as comuns e as das redes sociais (Instagram 4:5 e 3:4, Stories/Reels/TikTok 9:16, YouTube 16:9, link 1,91:1, Pinterest, capas do X e do LinkedIn) —, giros de 90° e endireitar traçando uma linha sobre o horizonte. Tudo fica no catálogo; o arquivo nunca muda. |
| **Correção de lente** | Distorção, cantos escuros e franjas de cor da lente desfeitos pelo perfil dela — toda a base do [Lensfun](https://lensfun.github.io), cerca de 1.600 lentes, achada pelo nome que a câmera gravou ou escolhida numa lista com busca — e à mão: distorção, perspectiva vertical e horizontal (prédios que tombam para trás), escala, cantos e franjas. Na placa de vídeo; o arquivo nunca muda. |
| **Histórico da Lixeira** | Ferramentas › *Histórico da lixeira* (`Ctrl+5`) lista cada arquivo que o LionPhotos enviou para a Lixeira — quando, qual, o tamanho e de onde veio (Limbo, Arquivos repetidos, seleção) — e mostra o espaço que o Limbo liberou: no total, no mês e mês a mês. |
| **Painel de informações** | Todos os metadados da seleção, a categoria, os álbuns, pessoas, pets, lugares e projetos em que ela está — adicionados ou tirados ali mesmo. |
| **Descrição e metadados** | Título, descrição, audiodescrição, autor e cargo, local (sublocal, cidade, estado, país), palavras-chave e instruções, para uma foto ou várias de uma vez — só o catálogo muda. O que o arquivo já diz (EXIF, IPTC, XMP, o `.xmp` de um RAW) aparece como dica e é usado nas exportações. *Gravar nos arquivos* (com o código digitado) grava dentro do próprio JPEG, com a versão anterior indo para a Lixeira, ou num `.xmp` ao lado dos outros arquivos. O JPEG também ganha o mesmo `.xmp` ao lado: os dados seguem com a foto quando ela é enviada e ficam legíveis ao lado dela. Toda alteração pode ser desfeita (Ctrl+Z) e refeita (Ctrl+Shift+Z); a gravação nos arquivos se desfaz pelo aviso ou pelas operações recentes, e os arquivos voltam byte a byte. **Em sincronia com os arquivos `.xmp`** (página Backup, ligada com o código digitado): o que é escrito no LionPhotos — descrição, local, palavras-chave, a marcação como estrelas — vai sozinho para o `.xmp` ao lado de cada foto, e o que o Lightroom, o digiKam ou o darktable gravarem lá volta; um campo alterado dos dois lados espera você escolher. Só os campos que o LionPhotos conhece são alterados num sidecar, e as fotos em si nunca são tocadas. |
| **Álbuns** | Capa, descrição e período; *Adicionar a álbum…* em qualquer seleção, *Tirar do álbum*, *Usar como capa*; **álbuns a partir das pastas** (o primeiro nível, as pastas com fotos ou as que você escolher), ligados à pasta inteira; apresentação em tela cheia. **Sugerir álbuns**: as fotos agrupadas como foram tiradas e nomeadas pelo que são — a pasta, o que as fotos mostram (lido neste computador a partir das miniaturas: praia, montanha, bolo, vestido de noiva, comida…), feriados pela data, o lugar, a pessoa — e álbuns de um assunto ao longo dos anos, para revisar antes de criar. **Juntar dois álbuns** em um (as fotos dos dois, com o nome que escolher; só o catálogo muda, e dá para desfazer). Exibidos em mosaico, grade uniforme (todas as capas do mesmo tamanho), lista ou destaques. |
| **Projetos, pessoas, pets, lugares** | Cada um na sua aba, em grade ou lista agrupada por ano. Abrir um mostra as fotos dele, na aba dele; uma foto pode ser tirada dele com um clique. O marcador de uma pasta vale para tudo dentro dela. Um projeto agrupa álbuns e tem uma ficha (situação, para quem, lugar, equipe, prazo) e um painel com o andamento: triadas, editadas, escolhidas nos álbuns, audiodescrições. Os lugares se preenchem sozinhos a partir das fotos (a posição do GPS ou o lugar escrito nelas) e aparecem num **mapa-múndi**, desenhado no próprio computador. |
| **Por editar** | O lápis na capa de um álbum ou projeto o coloca na aba **Por editar** (Ctrl+Shift+E), uma lista na ordem em que as coisas devem ser feitas: arraste as linhas, ou use as setas ou Alt+↑ ↓, para deixar primeiro o que vem primeiro. A posição na lista aparece na capa, um projeto mostra a data de entrega (em vermelho quando atrasado) e *Pronto* tira o lápis. Só o catálogo muda, e a lista vai junto com a coleção. |
| **Nome e logo** | *Configurações › Nome e logo* coloca seu próprio nome e logo (de uma agência, um estúdio, um curso) na barra de título, na página inicial e no título da janela, com prévia. Um nome seu sempre mostra **Powered by LionPhotos** ao lado; Sobre mantém os créditos. A logo (PNG, JPG, WebP, SVG) fica inteira num quadrado; *Voltar ao LionPhotos* desfaz. Fica guardado neste computador. Um plugin também pode defini-los enquanto estiver ligado (`brand` no `plugin.json` dele); os seus passam à frente. |
| **Rostos e pets** | face-api (TensorFlow.js) para rostos, COCO-SSD e MobileNet para animais, na placa de vídeo (WebGL). Grupos de rostos parecidos, sugestões que você confirma ou recusa, "não é" lembrado. Desligado por padrão; *Indexar agora* ou depois de cada varredura. Pessoas e pets ficam na mesma aba (com uma chave entre os dois) e num só reconhecimento: cada foto é decodificada uma vez, e seus rostos e animais são encontrados na mesma passada. Cada pessoa e cada pet aparece como um álbum, com o reconhecimento no canto (o que falta analisar ou conferir, e *Analisar de novo* para comparar outra vez os rostos não confirmados). A barra lateral lista as pessoas e os pets, com um campo de busca. |
| **Marcações e Limbo** | Ótima, OK, candidata a apagar — na miniatura, na lista, no visualizador e no painel de informações; teclas `1` `2` `3` `0`. O Limbo mostra todas as candidatas e quanto espaço ocupam, e as manda para a Lixeira de uma vez. **Destaques**: álbuns, pessoas, pets e projetos só com as fotos marcadas com estrela ou OK, um por linha — o nome grande, uma foto escolhida em destaque — como uma página de portfólio. Lugares também; e dentro de cada um, as fotos escolhidas em tamanho grande, uma por linha. |
| **Abrir com** | Os programas de fotos e vídeos do computador para os arquivos selecionados (Photoshop, Lightroom Classic, Bridge, Premiere Pro, Capture One, DxO PhotoLab, Affinity, darktable, GIMP, VLC…), os usados por último primeiro; no Windows, também todo programa registrado para o tipo de arquivo. |
| **Plugins** | Instale pacotes `.lionplugin` que exportam álbuns e projetos como uma página (HTML, CSS e JavaScript), com os nomes dos arquivos, as descrições e as audiodescrições; nada deles roda dentro do LionPhotos. Veja [PLUGINS.md](PLUGINS.md) (em inglês). Cada plugin ligado ganha uma aba depois de Por editar, com a página dele: escolha os álbuns e projetos e exporte. O LionPhotos também vem com o plugin **Claude** (a aba dele fica depois de Por editar) para organizar coleções grandes com o Claude: ligue a *integração local com cliente Claude*, adicione o LionPhotos ao aplicativo Claude uma vez e peça lá. O Claude olha as fotos sessão por sessão (cópias reduzidas e folhas de contato) e propõe títulos, descrições com audiodescrição, palavras-chave, álbuns, locais, rótulos e as melhores fotos; tudo espera na aba Claude, e nada é gravado antes de você confirmar. Cada foto que o Claude analisa ganha nos metadados que foi analisada com o Claude, quando e com qual versão do LionPhotos (isso vai para o arquivo junto com o resto); o que o Claude viu fica num índice local no seu computador, uma foto não é analisada de novo sem você pedir, e as perguntas depois são respondidas por esse índice — as fotos encontradas aparecem na sua tela, e as miniaturas nunca são enviadas. A aba Claude também pode pedir ao Claude ali mesmo, pelo Claude Code instalado no seu computador (com a sua conta, e só com as ferramentas do LionPhotos): escolha as fotos (a coleção inteira, uma data ou um intervalo de datas, um ou mais álbuns, um rótulo, a seleção; só as Ótimas, se quiser), marque o que o Claude preenche (título, descrição, audiodescrição, palavras-chave, local, rótulos, melhores fotos, álbuns novos) e acompanhe os passos ali — a análise é sempre completa. Sem um Claude Code instalado à parte, o LionPhotos também encontra o que vem com o aplicativo Claude ou com a extensão Claude Code de um editor, avisa com clareza quando não há nenhum (com como instalar) e pode copiar o pedido para colar no aplicativo Claude. Uma sugestão aberta em tamanho grande mostra o que ela diz ao lado da foto — Confirmar ou Recusar passa para a próxima — com Ótima · OK · Limbo, pessoal · profissional · indefinido, rótulos, álbuns e pessoas; os cartões também recebem álbuns e rótulos. As palavras-chave que o Claude propõe viram rótulos ao confirmar (e continuam gravadas nos arquivos como palavras-chave); na tela ampliada, Anterior e Pular percorrem as sugestões sem responder. |
| **Visão geral** | Itens, fotos, vídeos, tamanho e período; arquivos por tipo, por ano, formatos, câmeras, codecs; o cache de miniaturas. |
| **Organizar** | Pastas por data (`2024/2024-07`, `2024-07`, `2024`, `2024/2024-07-14` ou `2024-07-14-tema`), pastas por álbum (`2024/2024-07-14-álbum`), com `Raw/` e `Img/` dentro se quiser; *Mover para pasta* com subpastas por tipo; os arquivos do mesmo clique vão junto; operações recentes com desfazer. Os arquivos mudam de lugar de verdade no disco e também podem ser **renomeados** (`{data}-{álbum}-{fotógrafo}-{nº}` por padrão, numerados pela data; o RAW, o JPEG e o `.xmp` da mesma foto ficam com o mesmo nome), ou só renomeados onde estão. **Reorganizar a coleção** lê as pastas como estão e propõe uma estrutura única no disco — `2025/2025-12-24-Natal`, temas longos em `Temas/`, o que espera triagem em `_Entrada/`, testes de câmera em `_Equipamento/` — para revisar (renomear ou deixar de fora qualquer pasta, ver a árvore como vai ficar) antes de as pastas inteiras mudarem de lugar, com desfazer. **Arquivos relacionados soltos** (um `.xmp` ou `.dop` que ficou sozinho depois que a foto mudou de lugar) voltam para junto da foto, com o nome dela. **Duplicar** (Ctrl+D): uma cópia ao lado da foto, com os ajustes, o recorte, as marcações e os álbuns, com código digitado e desfazer. Pastas por data e *Mover* agem só sobre as fotos selecionadas; a coleção inteira tem um caminho, **Reorganizar**, revisado antes de qualquer coisa mudar de lugar. Quando pastas por data esvaziariam pastas de evento em pastas de mês, o LionPhotos pergunta antes e oferece Reorganizar. |
| **Arquivos repetidos** | SHA-256 em três etapas (tamanho → primeiros/últimos 64 KB → arquivo inteiro), lado a lado com as miniaturas. Cada cópia mostra a pasta onde está gravada, abre no LionPhotos ou no programa do computador, aparece na pasta ou tem o caminho copiado; *Comparar lado a lado* põe a cópia mantida ao lado de outra (vídeos abrem no programa do computador). Escolher outra cópia muda a marcação, não a ordem das cópias. Pastas que se repetem aparecem por inteiro, com *Manter aqui* para todos os seus arquivos. Selecione arquivos repetidos (um a um, um conjunto de pastas ou todos) e envie as cópias extras para o Limbo, pela barra no topo ou pelo botão no fim. |
| **Fotos parecidas** | Em qualquer dia, as fotos que na prática são a mesma imagem (uma sequência, a mesma pose algumas vezes) são agrupadas a partir das miniaturas, no próprio computador, com a mais nítida e mais bem exposta sugerida para ficar. Um clique mantém ou deixa ir cada foto; as outras vão juntas para o Limbo, o RAW e o JPG como uma só. Três níveis: quase iguais, parecidas, mesma cena. Também pela barra de Fotos, ao lado de *Fotos sem álbum*: as fotos mostradas — uma pasta, um ano, um álbum — entre vários dias. |
| **Busca pelo que a foto mostra** | Digite *praia*, *cachorro*, *aniversário* ou *pôr do sol* e encontre as fotos que mostram isso, seja qual for o nome do arquivo. Um modelo pequeno (TinyCLIP, MIT) lê cada miniatura no computador, pelo processador, enquanto “o que as fotos mostram” é analisado, e a compara com 605 tipos de cenas, eventos, objetos e lugares, com nomes nas dez línguas do app. O painel de informações mostra o que a foto mostra; cada nome busca por ele. Nada é baixado nem enviado. |
| **Sincronização e Backup** | *Sinc. e Backup*, aba própria logo depois do Limbo (`Ctrl+Shift+M`): escolha a pasta mestre e outra pasta. As fotos que faltam na mestre (comparadas pelo conteúdo) são copiadas para ela, nas mesmas pastas e subpastas em que estão, cada cópia conferida e nenhum arquivo substituído ou apagado. O que foi feito com elas no LionPhotos — álbuns, pessoas, rótulos, marcações, descrições, ajustes — é somado ao catálogo da mestre. Uma foto editada de formas diferentes nos dois lados é um **conflito de edição**: as duas edições são guardadas, a mais recente em uso; um triângulo de aviso na miniatura abre as duas lado a lado, só com o que é diferente, para usar a outra ou ficar com uma. |
| **Converter** | HEIC/HEIF → JPG ou PNG em resolução total, mantendo o EXIF e o perfil de cor, ao lado do original. |
| **Formatos** | Fotos: JPEG, PNG, GIF, WebP, AVIF, BMP, HEIC/HEIF, TIFF, PSD/PSB, RAW de câmera (CR3, CR2, NEF, NRW, ARW, SR2, ORF, RW2, RAF, SRW, PEF, DNG, 3FR, IIQ, ERF, RWL). Vídeos: MP4, MOV, M4V, 3GP, WebM, MKV, MTS/M2TS, AVI. |
| **10 idiomas** | English, Português (Brasil), Português (Portugal), Español, Français, Deutsch, Italiano, 简体中文, 日本語, 한국어 — detectado do sistema, trocável na barra de status. |
| **Temas** | Melancia (o azul-petróleo do logo, rosa e branco ), Azul cidade (azul cobalto, coral e branco, como uma planta urbana — o padrão), claro, escuro e automático. |

## Segurança em primeiro lugar

As mesmas regras do LionOrganizer:

- **Código de confirmação digitado.** Toda mudança em arquivos — Lixeira, organizar, mover, renomear, converter, desfazer, limpar o cache — mostra um código de 3 caracteres que precisa ser **digitado** (colar está desativado). O código é gerado e conferido pelo processo principal; cinco tentativas erradas cancelam.
- **Lixeira, não exclusão definitiva.**
- **Escopo limitado.** A interface chega aos arquivos só pelos identificadores da biblioteca da pasta aberta, nunca pelo caminho.
- **Só leitura por padrão.** Navegar, metadados, miniaturas, prévias, a busca de repetidos e o "Abrir com" nunca alteram seus arquivos. Álbuns, marcadores, marcações e rostos mudam só o catálogo do próprio LionPhotos. A única exceção: o que você faz com as fotos também é gravado, em JSON, numa pasta oculta `.lionphotos` dentro da coleção (só depois que algo foi feito; dá para desligar em Backup).

## Atalhos de teclado

| Atalho | Ação |
|---|---|
| `Ctrl+O` | Abrir uma pasta |
| `F5` | Procurar arquivos novos e alterados |
| `Ctrl+K` · `Ctrl+F` | Buscar em toda a coleção (barra do título) |
| `Ctrl+1` · `Ctrl+Shift+C` · `Ctrl+Shift+A` | Fotos · Coleções · Álbuns |
| `Ctrl+Shift+E` | Por editar |
| `Ctrl+6` … `Ctrl+9` | Projetos · Pessoas · Pets · Lugares |
| `Ctrl+L` | Limbo |
| `Ctrl+2` · `Ctrl+3` · `Ctrl+4` · `Ctrl+,` | Visão geral · Arquivos repetidos · Organizar · Configurações |
| `Alt+←` · `Alt+Home` | Voltar de um álbum, projeto ou pessoa · a coleção inteira, sem filtros |
| `Ctrl+B` · `\` | Mostrar/esconder a barra lateral · modo foco (só as fotos) |
| `1` `2` `3` · `0` | Marcar a seleção como ótima · OK · candidata a apagar · limpar |
| `T` | Triagem: a seleção (ou as fotos à vista) uma de cada vez, uma marcação e a próxima |
| `Ctrl+A` · `Enter` · `H` · `Delete` · `F2` · `Esc` | Selecionar tudo · abrir · painel de informações · Lixeira · renomear · limpar a seleção |
| `O` · `E` · `D` · `I` | Painel lateral em Organização · Ajustar · Descrever · Info (a mesma tecla de novo o recolhe) |
| `Ctrl+G` · `Ctrl+Shift+G` | Empilhar · desempilhar a seleção |
| `V` · `?` | Comparar lado a lado · Atalhos de teclado |
| `Ctrl+E` | Exportar fotos (a seleção, ou as fotos mostradas) |
| `←` `→` · `Espaço` · `Esc` | Visualizador: anterior/próxima · tocar/pausar · fechar |
| `↑` `↓` · `B` | Visualizador: as fotos de uma pilha (a faixa de baixo): próxima/anterior · definir como a melhor |
| `P` · `F` · `A` | Visualizador: apresentação · tela cheia · adicionar a álbum |

## Idiomas

| Idioma | Código | | Idioma | Código |
|---|---|---|---|---|
| English | `en` | | Deutsch | `de` |
| Português (Brasil) | `pt-BR` | | Italiano | `it` |
| Português (Portugal) | `pt-PT` | | 简体中文 | `zh-CN` |
| Español | `es` | | 日本語 | `ja` |
| Français | `fr` | | 한국어 | `ko` |

O idioma segue o do sistema e pode ser trocado na barra de status. Números e datas seguem o idioma escolhido. Os catálogos de textos são gerados de `tools/nls/*.py` para `src/nls/*.json`.

## Privacidade

O LionPhotos só se conecta à rede quando você pede: clicar na versão, no canto inferior direito, verifica se há uma nova versão no GitHub, e atualizar baixa o instalador do seu sistema, conferido (SHA-256) antes de ser usado. Sem conta, sem telemetria, nada sobre você ou suas fotos é enviado. O reconhecimento de rostos e de pets roda neste computador, com modelos que vêm dentro do app.

O catálogo e as miniaturas ficam num único arquivo no seu computador:

```
%APPDATA%\LionPhotos\library.sqlite
```

*Visão geral › Limpar cache* apaga as miniaturas. Suas fotos nunca são tocadas por isso.

## Primeiros passos

### Rodar a partir do código-fonte (Windows)

1. Instale o [Node.js LTS](https://nodejs.org).
2. Baixe ou clone este repositório.
3. Dê dois cliques em **`start.bat`** — a primeira execução instala as dependências.

Ou pelo terminal:

```powershell
npm install
npm start
```

### Gerar um instalador

Dê dois cliques em **`build-installer.bat`** (ou rode `npm run dist`). Os instaladores são criados em `dist/`. As versões publicadas são geradas pelo GitHub Actions quando uma tag `vX.Y.Z` é enviada.

## Como as miniaturas continuam rápidas

1. **Varredura** — só a pasta escolhida e as subpastas dela, apenas `readdir` + `stat`; o conteúdo de um arquivo nunca é aberto para listá-lo. 20 000 arquivos levam cerca de um segundo.
2. **Validade** — a miniatura é guardada com o tamanho e a data de modificação do arquivo; enquanto eles batem, ela é reaproveitada. Um arquivo movido ou renomeado fora do app mantém a miniatura.
3. **Ordem** — o que está na tela primeiro, depois o resto, do mais novo ao mais antigo; prévias só depois de todas as miniaturas.
4. **Motor** — uma página oculta, com prioridade menor, decodifica tudo com código do próprio LionPhotos: imagens em Web Workers, arquivos RAW pela prévia JPEG embutida, TIFF e PSD lendo só uma linha a cada n, HEIC com libheif em WebAssembly, vídeos com WebCodecs. O gerador de miniaturas do sistema nunca é chamado.
5. **Armazenamento** — miniaturas WebP de 320 px (8–25 KB) num único arquivo SQLite, sem arquivos órfãos.

## Arquitetura

As mesmas camadas do [LionOrganizer](https://github.com/danielcarli/lionorganizer) e do [Visual Studio Code](https://github.com/microsoft/vscode): `base` não conhece nada acima dela, `platform` oferece os serviços do processo principal, `workbench` monta a interface; a interface isolada (sandbox) só fala com o processo principal pela ponte `preload`.

```
src/
  base/            eventos, formatação, i18n, utilitários de DOM, ícones, gráficos
  platform/
    library/       catálogo SQLite, varredura de pastas, leitores de metadados (EXIF: JPEG, raw, HEIC, AVIF; PNG, MP4/MOV, Matroska)
    thumbs/        motor de miniaturas e prévias + a página oculta (workers, muxer WebM)
    media/         lionthumb:// e lionmedia:// (por id da biblioteca, com intervalos de bytes)
    faces/         reconhecimento de rostos e pets (página oculta na placa de vídeo, quem-é-quem no principal)
    labels/        álbuns, projetos, pessoas, pets, lugares, pessoal/profissional
    operations/    operações com código digitado: Lixeira, organizar, mover, renomear, desfazer, limpar cache
    openWith/      os programas de fotos e vídeos do computador
    duplicates/    busca por SHA-256 (compartilhada com o LionOrganizer)
  code/            ponto de entrada electron-main, ponte preload
  nls/             en.json … ko.json (gerados de tools/nls)
  workbench/       partes do layout, serviços e telas
```

Segurança: `contextIsolation` e `sandbox` ligados, sem `nodeIntegration`, uma Content Security Policy rígida, e todo pedido que altera arquivos é validado no processo principal.

## Desenvolvimento

| Comando | O que faz |
|---|---|
| `npm start` | Roda o app |
| `npm run dist` | Gera os instaladores |
| `npm run test:e2e` | Teste de ponta a ponta numa pasta **descartável** (`npm run fixtures` cria uma) |
| `npm run test:i18n` | Toda chave usada existe, todo idioma está completo, os marcadores batem |
| `npm run test:faces` | Quem-é-quem com rostos sintéticos |
| `npm run test:openwith` | "Abrir com": registro do Windows, arquivos `.desktop`, execução |
| `npm run test:plugins` | Pacotes de plugin (o que é recusado) e exportações |
| `npm run nls` | Gera `src/nls/*.json` a partir de `tools/nls/*.py` |
| `npm run release:assets` | Gera em `dist-release/` os arquivos de versão usados pelos instaladores |

```powershell
# o teste de ponta a ponta altera arquivos: aponte sempre para uma cópia descartável
$env:LIONPHOTOS_FOLDER="C:\temp\copia-fotos"; npm run test:e2e
```

## Histórico de versões

Veja o [CHANGELOG.md](../CHANGELOG.md) (em inglês) — versão atual: **2.3.1**.

## Créditos

O LionPhotos foi **criado e idealizado por Daniel Michelon De Carli**, estudante de arquitetura e urbanismo, e é mantido pela **LionPhotos Team** com seus colaboradores e tradutores.

## Licença

Copyright © 2026 LionPhotos Team.

O LionPhotos é código aberto sob a **[Licença MIT](../LICENSE)**: use, copie, modifique e distribua livremente, mantendo o aviso de copyright. Ele é fornecido **"como está", sem garantia** de qualquer tipo. Os componentes incluídos mantêm as próprias licenças: veja [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md).

Os componentes de terceiros incluídos mantêm suas próprias licenças:

| Componente | Licença | Onde |
|---|---|---|
| [libheif](https://github.com/strukturag/libheif) com libde265 (build WebAssembly do [libheif-js](https://github.com/catdad-experiments/libheif-js)) | GNU LGPL v3, sem modificações | `src/platform/thumbs/electron-sandbox/vendor/libheif` |
| [face-api](https://github.com/vladmandic/face-api) com TensorFlow.js e seus modelos de rostos | MIT | `src/platform/faces/electron-sandbox/vendor/face-api` |
| Modelos [COCO-SSD e MobileNet](https://github.com/tensorflow/tfjs-models) | Apache 2.0 | `src/platform/faces/electron-sandbox/vendor/pets` |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.22 and the [TinyCLIP ViT-61M/32](https://huggingface.co/wkcn/TinyCLIP-ViT-61M-32-Text-29M-LAION400M) model (Microsoft; built by `tools/models/build.py`) | MIT · MIT | `src/platform/faces/electron-sandbox/vendor/onnxruntime-web` · `models/tinyclip` |
| Fronteiras e nomes dos países do [Natural Earth](https://www.naturalearthdata.com) (1:50m) | Domínio público | `src/platform/geo` |
| [GeoNames](https://www.geonames.org) — cities15000 | CC BY 4.0 | `src/platform/geo/node/cities.json` |
| [LibRaw](https://www.libraw.org) 0.22 (raw development), in WebAssembly via [libraw-wasm](https://github.com/colorhythm/libraw-wasm) and [typed-cstruct](https://github.com/ssssota/typed-cstruct) | LGPL-2.1 or CDDL-1.0 · MIT · MIT | `src/platform/raw/electron-sandbox/vendor` |
| [Lensfun](https://lensfun.github.io) lens database (lens correction profiles), converted by `tools/lensfun/build.py` | CC BY-SA 3.0 (data only; none of Lensfun’s code) | `src/workbench/services/adjust/common/lensfun.json` |
| [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | SIL Open Font License 1.1 | fontes |

## Fotos das capturas de tela

As fotos das capturas de tela vêm do [WordPress Photo Directory](https://wordpress.org/photos/) e estão em domínio público ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)): não exigem crédito, e são creditadas aqui com agradecimento. As descrições, câmeras e datas são dos próprios fotógrafos; os lugares no mapa foram acrescentados para a demonstração.

- **Roma:** [Isabel Gutierrez](https://wordpress.org/photos/photo/53469e1c45/), [salsel](https://wordpress.org/photos/photo/2456557419/), [Jupa](https://wordpress.org/photos/photo/3816aaf093/), Bigul Malayi ([1](https://wordpress.org/photos/photo/17168efb07/), [2](https://wordpress.org/photos/photo/616857a90c/), [3](https://wordpress.org/photos/photo/33768dc862/), [4](https://wordpress.org/photos/photo/42268dc85f/)), [karolishostinger](https://wordpress.org/photos/photo/35766e9c63/)
- **Lisboa:** [Isabel Gutierrez](https://wordpress.org/photos/photo/35669e1d6f/), [MelissaH](https://wordpress.org/photos/photo/31968ae275/), KafleG ([1](https://wordpress.org/photos/photo/687685d279/), [2](https://wordpress.org/photos/photo/852685d283/), [3](https://wordpress.org/photos/photo/468685d28f/), [4](https://wordpress.org/photos/photo/667685d2c4/), [5](https://wordpress.org/photos/photo/501685d2ca/)), [Jeff Golenski](https://wordpress.org/photos/photo/3016a7fb59/)
- **Costa Rica:** [Harlyn Luna Brenes](https://wordpress.org/photos/photo/626af3dce8/), [Francisco Herrera](https://wordpress.org/photos/photo/18764e77d3/), wenmirandav ([1](https://wordpress.org/photos/photo/2786aefef5/), [2](https://wordpress.org/photos/photo/2776aefeba/), [3](https://wordpress.org/photos/photo/2016aeffe6/)), [alexandrachacaltana2303](https://wordpress.org/photos/photo/3846aeeac8/), [dmoreno2003](https://wordpress.org/photos/photo/4466af376b/), [dangrijal](https://wordpress.org/photos/photo/3516af7648/), [xbullscm](https://wordpress.org/photos/photo/7066af7fae/)
- **Lago de Garda:** xbullscm ([1](https://wordpress.org/photos/photo/836af4b8d6/), [2](https://wordpress.org/photos/photo/716af4b7c7/), [3](https://wordpress.org/photos/photo/1046af4b83/), [4](https://wordpress.org/photos/photo/8286af4b88/), [5](https://wordpress.org/photos/photo/3966af4b78/))
- **Arquitetura:** Joel Peralta ([1](https://wordpress.org/photos/photo/9656a6d336/), [2](https://wordpress.org/photos/photo/1866a70aeb/), [3](https://wordpress.org/photos/photo/8766a7044c/), [4](https://wordpress.org/photos/photo/9866a6d32f/), [5](https://wordpress.org/photos/photo/766a2f39b8/)), [Silvia Fernanda Marin Giraldo](https://wordpress.org/photos/photo/1656a972f2/), [dumanag](https://wordpress.org/photos/photo/7806a66cad/), [Manjil Aryal](https://wordpress.org/photos/photo/416a282c7f/), [Anup Kankale](https://wordpress.org/photos/photo/966a390efb/)
- **Céu noturno:** [shirishpoudel07](https://wordpress.org/photos/photo/8606a28c17/), Jeff Golenski ([1](https://wordpress.org/photos/photo/544620fdb6/), [2](https://wordpress.org/photos/photo/92361d465c/)), [vanessartavia](https://wordpress.org/photos/photo/3036ae9774/), [Natcha Boonroj](https://wordpress.org/photos/photo/512693d15a/), [Faisal Ahammad](https://wordpress.org/photos/photo/816ae8da24/)
- **Kyoto:** [Maruti Mohanty](https://wordpress.org/photos/photo/4746570441/), [Timi Wahalahti](https://wordpress.org/photos/photo/14766bbb55/), Wajari Velasquez ([1](https://wordpress.org/photos/photo/506a214832/), [2](https://wordpress.org/photos/photo/5236a216f0/), [3](https://wordpress.org/photos/photo/8366a216e4/), [4](https://wordpress.org/photos/photo/8976a21449/), [5](https://wordpress.org/photos/photo/296a2182a4/))
