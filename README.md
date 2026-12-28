# Rhythmé — protótipo inicial

## Rodar localmente
Abra `index.html` no navegador. Para testar melhor, sirva a pasta pelo VS Code (Live Server) ou:
`python -m http.server 8000`
Depois acesse http://localhost:8000.

## Publicar gratuitamente no GitHub Pages
1. Crie uma conta no GitHub e um repositório público chamado `rhythme`.
2. Envie `index.html` e este README para a raiz do repositório.
3. Vá em Settings → Pages.
4. Em Build and deployment, escolha Deploy from a branch.
5. Selecione `main` e `/ (root)`, depois Save.
6. O endereço será `https://SEU-USUARIO.github.io/rhythme/`.

## Formato .her
O arquivo `.her` neste protótipo é JSON. Exemplo:
```json
{
  "format": "her",
  "version": 1,
  "title": "Minha música",
  "artist": "Artista",
  "bpm": 120,
  "offset": 0,
  "notes": [
    {"time": 1000, "lane": 0},
    {"time": 1500, "lane": 2, "special": true}
  ]
}
```
`time` é milissegundo desde o início da música; `lane` é 0..4.

## Biblioteca comunitária grátis
GitHub Pages é hospedagem estática: não tem banco de dados nem upload multiusuário. Opção sem custo inicial mais simples: criar um repositório separado `rhythme-charts` público e receber charts por Issues/PR (os jogadores submetem arquivos e você aprova). O jogo pode depois listar charts via GitHub API. Para uploads diretamente pelo site, é necessário um backend/database e autenticação, por exemplo Supabase free tier; ainda assim há limites e mudanças de plano, portanto não é garantia eterna de custo zero.

## Separação de stems
Este protótipo analisa o espectro da música via Web Audio API para pulsar luzes magenta (graves), verde (frequências altas) e amarelo (faixa média). Isso **não** separa vocal, guitarra e bateria de verdade. Separação real é um modelo de source separation (ex. Demucs), muito pesado para rodar dentro do browser em celulares comuns. Uma abordagem gratuita realista é executar a separação offline com Python quando chart/áudio é preparado, ou integrar um modelo ONNX no cliente em fase futura. A música original continua como um único MP3 para gameplay.

## O que ainda é protótipo
- Timing/editor de 20 segundos por tela, sem timeline rolável.
- Input PC básico A/S/D/F/G; remapeamento ainda não foi implementado.
- Touch: toque nas lanes/targets.
- Star power simples, não é ainda sistema completo de notas especiais.
- Charts comunitárias online não integradas; README explica workflow.
- Sistema de pontuação, efeitos e detecção musical são base inicial.
