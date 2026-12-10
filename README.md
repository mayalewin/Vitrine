# Vitrine

Plataforma para organizar um negócio e manter o marketing andando. Começou com a EMMY.

## Onde está cada coisa

| Arquivo | O que tem |
|---|---|
| `src/vitrine/engine.js` | As telas e o que acontece em cada clique (veio do protótipo) |
| `src/vitrine/constants.js` | Textos fixos: modelos de ideias, termos de Finanças, desafios da semana |
| `src/vitrine/storage.js` | Onde os dados ficam salvos. Hoje no navegador; na etapa 2, no banco |
| `src/vitrine/ai.js` | Ligação com a IA. Hoje desligada (usa modelos prontos); na etapa 3, no servidor |
| `src/vitrine/demo.js` | Dados de exemplo da EMMY |
| `src/app/globals.css` | Todo o visual: cores, fontes, espaçamentos |
| `vitrine-prototipo.html` | O protótipo original, para consulta |
| `HANDOFF.md` | O plano do projeto |

## Rodar no computador

Precisa do Node.js instalado.

```bash
npm install
```

```bash
npm run dev
```

Depois abra http://localhost:3000 no navegador.

## Etapas

- [x] 1. Projeto com o visual e as telas do protótipo, com dados de teste
- [ ] 2. Login e banco de dados (Supabase)
- [ ] 3. IA pelo servidor
- [ ] 4. Upload de fotos e vídeos para a nuvem
- [ ] 5. Resumo da semana com dados reais
- [ ] 6. Agentes
- [ ] 7. Assinatura paga
- [ ] 8. Instagram
