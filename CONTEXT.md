# Contexto de domínio

App para anotar o preço visto na gôndola durante uma compra no mercado e conferir, no caixa, se o valor cobrado bate — tendo a prova em mãos para contestar na hora. Uso real: celular, de pé no mercado, uma mão.

## Glossário

**Compra**
Uma ida ao mercado. Contém os Itens anotados e, na conferência, o total cobrado pelo caixa. Só existe uma Compra por vez; ela dura até o cliente **limpar** (não há histórico — terminada a conferência, a Compra é descartada).
_Evitar:_ lista, carrinho, sessão.

**Item**
Um produto anotado durante a Compra, com nome curto, Preço da gôndola e quantidade (todos obrigatórios) e, opcionalmente, a Foto da etiqueta e uma Observação. O mesmo Item é usado na conferência — não existe segunda digitação.
_Evitar:_ previsto, produto (quando se refere à anotação).

**Preço da gôndola**
O preço que o cliente viu exposto na prateleira/etiqueta. É a referência contra a qual o caixa é conferido.
_Evitar:_ preço anunciado, preço previsto, preço da etiqueta.

**Item por peso**
Item vendido a granel/por kg. O Preço da gôndola é o preço por kg; o peso é opcional (vem da etiqueta da balança). Sem peso, a conferência compara preço por kg cobrado com o anotado.

**Observação**
Texto livre opcional no Item para registrar condições que o app não calcula (ex.: "leve 3 pague 2", "preço no cartão do mercado"). Serve como argumento na contestação.

**Foto da etiqueta**
Foto opcional da etiqueta da gôndola anexada ao Item. É a prova mostrada ao atendente ao contestar.

**Preço cobrado**
O valor que o caixa registrou para o Item.
_Evitar:_ preço pago, valor do cupom.

**Total esperado**
Soma de Preço da gôndola × quantidade de todos os Itens da Compra.

**Total cobrado**
O total que o caixa apresentou para a Compra.

**Divergência**
Quando o Preço cobrado (de um Item) ou o Total cobrado (da Compra) é maior que o esperado, com tolerância de R$ 0,01. Também é Divergência a quantidade cobrada maior que a anotada e o Item não anotado. É o que o cliente contesta.
_Evitar:_ erro, diferença (genérico).

**A seu favor**
Quando o caixa cobrou menos que o esperado — preço menor que o da gôndola ou menos unidades que as anotadas. É mostrado discretamente; não é Divergência.

**Item não anotado**
Item que o caixa cobrou mas o cliente não tinha anotado (ex.: produto passado duas vezes, produto de outra pessoa). Registrado durante a Conferência.
_Evitar:_ fora da lista, excedente.

**Conferência**
O momento, no caixa, em que o cliente compara o Total cobrado com o Total esperado e, se houver Divergência, confere Item a Item para achar a causa.
