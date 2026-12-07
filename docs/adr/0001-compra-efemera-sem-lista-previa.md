# 0001 — Compra efêmera, sem lista prévia, conferida sobre a mesma lista

## Contexto

O app anterior (`mercado-compras` / confereLISTA) usava três etapas: **Previsto** (lista montada antes), **Pago** (linhas do cupom digitadas ou importadas da NFC-e) e **Comparar** (pareamento por nome entre as duas listas). Na prática, era ruim de usar no mercado:

- cada produto era digitado duas vezes (no Previsto e no Pago);
- a conferência só acontecia depois de passar tudo no caixa;
- importar a NFC-e exigia ~8 passos (portal, captcha, copiar/colar);
- o pareamento por nome errava e corrigir era escondido;
- item de peso não tinha preço por kg.

## Decisão

- Não existe lista prévia: o **Item** nasce na gôndola, quando o produto vai para o carrinho.
- A **Conferência** acontece sobre os mesmos Itens: o cliente marca ✅ ou digita o Preço cobrado em cada um, além de comparar o Total cobrado com o Total esperado. Não há segunda lista, nem pareamento por nome.
- Só existe uma **Compra** por vez, e ela é descartada ao limpar: sem histórico, sem comparação entre mercados.
- Tudo fica no próprio celular (PWA estática, offline); sem backend.

## Alternativas consideradas

- **Manter Previsto/Pago com importação da NFC-e**: automatiza o cobrado, mas só depois de pagar, com fluxo longo e pareamento frágil. Descartado para o MVP; o parser de NFC-e do app antigo pode voltar como evolução.
- **Histórico de compras / comparação entre mercados**: útil, mas não resolve a dor (contestar na hora) e aumenta a superfície. Descartado.

## Consequências

- Não dá para planejar a compra em casa nem reaproveitar listas.
- Sem histórico, uma Compra limpa por engano se perde — mitigado com confirmação + desfazer.
- O valor cobrado é digitado à mão na conferência; não há leitura do cupom.
