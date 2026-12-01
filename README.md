# ZOOM G5n · Patch Lab

Interface estilo hardware da G5n + patches para **Strato Seven SGT-207 NT** (single-coil).

## Destaques
- Overview + 4 Unit Displays + Footswitches + Pedal
- Até 9 efeitos, localStorage, busca de efeitos
- Banco de patches em **carrossel horizontal** (deslize)
- Layout responsivo até 360px (2 colunas nos cards)

## Patches principais (Louvor / Corinhos / Solos / Bases)

| # | Nome | Uso |
|---|------|-----|
| 001 | **BASE CLN** | Clean sólido para base / verso |
| 002 | **CORINHO** | Corinho de fogo / ritmo presente |
| 003 | **BASE CRNCH** | Crunch leve para base energética |
| 004 | **SOLO LOUV** | Solo clássico de louvor |
| 005 | **SOLO PES** | Solo mais pesado / moderno |
| 006 | **ADORACAO** | Ballad / momento de adoração |
| 007 | **SOLO SWEL** | Solo com volume swell / ambiente |
| 008 | CLEAN BRT | Clean brilhante Strat |
| 009 | CRUNCH GP | Crunch gospel |
| 010 | PERC CLN | Clean percussivo |

### Outros úteis
- CLEAN ARPG, STRINGS, LEAD BGN, GILMOUR, THE EDGE, BLUES TX, ACOUSTIC, HARD ROCK, COUNTRY, LOOPER JAM

## Dica para single-coil
- Comp ou ZNR no início da cadeia
- Drive externo antes da G5n (se usar)
- Delay/Reverb dentro da G5n
- Twin Reverb (FD TWNR) funciona muito bem com Strat

Abra o `index.html` no navegador.  
Patches salvam no localStorage.

**Importante:** não limpe o localStorage sem backup: isso apaga seus patches personalizados. Novos presets são adicionados pelo mecanismo de seed.

## Patches pesados (021–026)

| # | Nome | Inspiração | Uso |
|---|------|-----------|-----|
| 021 | **SLIPKNOT BASE** | Groove pesado, médios escavados, gate firme | Base de riff pesado |
| 022 | **SLIPKNOT SOLO** | Solo com ganho alto e presença | Solo pesado |
| 023 | **MAIDEN BASE** | Crunch Marshall com gallop nítido | Base de heavy metal clássico |
| 024 | **MAIDEN SOLO** | Solo com delay de tempo e reverb de sala | Solo melódico de duas guitarras |
| 025 | **SOAD BASE** | Riff percussivo com stack e gate | Base de riff rápido |
| 026 | **SOAD SOLO** | Booster + Mesa com reverb de salão | Solo expressivo |

São aproximações com os efeitos da G5n, não cópias dos equipamentos dos artistas. Ajuste pelo ouvido.

## Fidelidade e estabilidade

O editor preserva o bypass ON/OFF ao salvar. Os controles auxiliares de saída são virtuais, não processam áudio nem correspondem a parâmetros de cada efeito físico.

ParaEQ: FREQ 20–20000 Hz; Q 0,5–16. Patches legados com escala 0–100 recebem valores iniciais de 1000 Hz e Q 1 ao abrir, sem conversão presumida; revise antes de salvar. A granularidade do controle é uma aproximação de interface, não uma reprodução confirmada de todos os passos físicos.

Referência: [Zoom Effect Types and Parameters, p. 5](https://www.zoom.co.jp/sites/default/files/products/downloads/pdfs/E_G5n_G3n_G3Xn_FX-list_0.pdf#page=5).

### Verificação manual antes do merge

- Desligar um efeito, salvar, trocar de patch, voltar e recarregar a página: deve permanecer desligado.
- Abrir PERC CLN (ParaEQ legado), conferir novos limites e ajustar Q com valores fracionários.
- Selecionar um efeito no overview e conferir o painel auxiliar.
- Cancelar exclusão e limpeza; verificar que a cadeia permanece intacta.
- Em um perfil de navegador descartável, excluir todos os patches e recarregar: deve abrir um editor vazio, sem erro.

A revisão integral do catálogo e os testes com hardware ainda estão pendentes.

### Saída geral do patch
Master, Boost e Tone são salvos em `patch.out`, independentes dos efeitos. Patches antigos sem esse campo iniciam em 70/0/50; valores legados por efeito são preservados, mas ignorados. O botão SALVAR PATCH persiste os ajustes. Ainda não há integração com o motor Live Guitar.
