# Security Specification — VitrineGestor

## 1. Data Invariants
1. Somente administradores verificados (`email_verified == true` e e-mail bootstrap `vitdias90@gmail.com` ou documento em `/admins/{uid}`) podem ler, listar ou alterar `clients`, `plans`, `sites`, `payments` e `meta`.
2. Nenhum dado administrativo privado (`clients`, `payments`, `sites.notes`, `sites.setupFee`, `document` CPF/CNPJ) é exposto publicamente.
3. A coleção `/publicSites/{slug}` expõe exclusivamente leitura individual (`get`) quando `published == true`. Listagem pública (`list`) é negada.
4. Todo `Site` criado deve referenciar um `clientId` existente (`existsAfter`), e todo `Payment` deve referenciar `siteId` e `clientId` existentes (`existsAfter`).
5. Os campos `ownerId` e `createdAt` são imutáveis após a criação. `createdAt` e `updatedAt` exigem `request.time`.
6. Todo array `services` é estritamente limitado a `<= 6` itens, validando o tipo do primeiro elemento quando não vazio.
7. Todos os IDs seguem `^[a-zA-Z0-9_\-]+$` (máx. 128) e slugs seguem `^[a-z0-9\-]+$` (3–64).

## 2. The "Dirty Dozen" Payloads (Rejected with PERMISSION_DENIED)
1. **Unauthenticated read of `/clients`** — sem token de auth -> negado.
2. **Email spoof without verification** — `email == 'vitdias90@gmail.com'`, `email_verified: false` -> negado.
3. **Non-admin user listing `/payments`** — usuário autenticado comum -> negado.
4. **Shadow field on `/clients` create** — payload válido + `isAdmin: true` -> negado por `hasOnly`.
5. **OwnerId spoofing on `/sites` create** — `ownerId: 'other-uid'` != `request.auth.uid` -> negado.
6. **Orphaned `/sites` create** — `clientId: 'missing-client'` -> negado por `existsAfter`.
7. **Orphaned `/payments` create** — `siteId: 'missing-site'` -> negado por `existsAfter`.
8. **Oversized ID poisoning** — `clientId` com 200 caracteres -> negado por `isValidId`.
9. **Client-supplied timestamp on create** — `createdAt` diferente de `request.time` -> negado.
10. **Immutable `ownerId` mutation on update** — tentativa de alterar `ownerId` -> negado.
11. **Oversized `services` array on `/sites`** — 8 serviços (> 6) -> negado por `services.size() <= 6`.
12. **Public `list` scraping on `/publicSites`** — visitante não autenticado tentando listar todas as vitrines -> negado.

## 3. Tesouraria & Depósitos da Plataforma de Jogos (`/jogos` e `/admin-cassino`)
1. Jogadores só podem criar registros em `/casino_deposits` com `status == 'pending_pix'` e em `/casino_player_withdrawals` com `status == 'pending'`, ambos com carimbo de tempo `request.time`.
2. Somente o administrador verificado (`email_verified == true` e `vitdias90@gmail.com` ou `/admins/{uid}`) pode ler, listar, aprovar/cancelar `/casino_deposits` e `/casino_player_withdrawals`, ou gerenciar `/casino_treasury_withdrawals`.
3. Nenhum token ou segredo de API de gateway PSP é armazenado no Firestore ou enviado ao navegador. `/casino_gateway_config` contém exclusivamente chave Pix pública, titular e modo operacional.

## 4. Central de Sites Salvos (`/saved_sites` e `/meus-sites`)
1. Somente o administrador verificado (`isAdmin()`) com `ownerId == request.auth.uid` pode ler, listar, criar, atualizar ou excluir registros na coleção `/saved_sites/{siteEntryId}`.
2. Todos os campos são validados por `isValidSavedSite()` com `hasAll` e `hasOnly`, `ownerId` e `createdAt` imutáveis após criação e timestamps validados com `request.time`.
