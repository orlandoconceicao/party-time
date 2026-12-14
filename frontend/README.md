# PartyTime frontend

Frontend em React, TypeScript e Vite. O React Router organiza as páginas:

- `/`: página inicial.
- `/parties`: consulta a lista de festas da API.
- `/parties/:id`: consulta uma festa pelo ID.

Configure `VITE_API_URL` em `.env` para apontar à origem da API; o valor padrão é `http://localhost:3000`. As chamadas usam o prefixo `/api/parties`.

## Desenvolvimento

```sh
npm install
npm run dev
```

Valide as alterações com `npm run typecheck`, `npm run lint` e `npm run build`.
