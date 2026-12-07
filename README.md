# Confere Preço

Anote o preço da gôndola enquanto compra e confira, no caixa, se o valor cobrado bate — com a prova (foto da etiqueta) à mão para contestar.

- **Anotar**: preço, nome, quantidade (ou preço/kg + peso opcional), foto e observação opcionais.
- **Conferir no caixa**: total cobrado × total esperado; item a item ✓/≠; "cobrado e não anotei".
- **Mostrar ao atendente**: tela grande com os dois preços, a foto e a base legal.
- **Limpar compra** ao terminar (com desfazer por 5 s).

Domínio em [CONTEXT.md](CONTEXT.md); decisões em [docs/adr/](docs/adr/).

## Rodar

```sh
npm install
npm run dev        # desenvolvimento
npm test           # regras em src/core
npm run typecheck
npm run build      # gera dist/ (PWA)
```

## Onde ficam os dados

Só no navegador do celular (IndexedDB). Não há servidor, conta nem banco. Publicado como site estático no GitHub Pages pela Action em `.github/workflows/deploy.yml` (roda typecheck, testes e build antes de publicar). No celular, abra o site e use "Adicionar à tela inicial" — depois funciona offline.

## Estrutura

- `src/core/` — regras puras (centavos/gramas, conferência), com testes.
- `src/storage/` — IndexedDB (Compra + fotos).
- `src/ui/` — telas em Preact.
