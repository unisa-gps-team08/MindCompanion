# Test

I test usano `node:test` e partono tutti con `pnpm test`. `pnpm test:integration`
esegue solo `tests/integration/`.

| Cartella             | Contenuto                                                         |
| -------------------- | ----------------------------------------------------------------- |
| `tests/unit/`        | Test di unità sui moduli TypeScript di `src/` (generatore, `lib`) |
| `tests/integration/` | Test di integrazione: API di Next.js con MongoDB                  |
| `tests/helpers/`     | Moduli comuni a tutti i test                                      |
| `tests/fixtures/`    | Dati fittizi aggiunti dai test dopo il reset con il seed          |

## Eseguire i test in locale

I test di integrazione avviano `next start`, quindi serve prima una build, e
creano un database a parte per ogni file a partire da `MONGODB_URI`. Ogni
file elimina il proprio database alla fine, anche se un test fallisce. I test
di unità non hanno bisogno né di MongoDB né della build.

**Con Docker Compose**, il modo più semplice: build e test girano nel
container `web`, che raggiunge il MongoDB di `compose.yaml` sulla rete
interna.

```sh
docker compose run --build --rm -T web sh -c 'pnpm build && pnpm test'