# Administração do Embarque Viagem

Worker separado em admin.embarqueviagem.com. Nunca incluir em public ou dist. O painel exige Cloudflare Access com OTP por e-mail e política individual. O Worker valida assinatura, emissor, audiência, validade e o endereço do titular configurado em OWNER_EMAIL (secret). Sem acesso por workers.dev ou previews. Não registrar tokens, códigos ou dados de produtos.

Para preparar a publicação, execute na raiz com Node 24:

    node admin/build.mjs
    node --test admin/test.mjs tests/products.test.mjs

O build gera admin/panel.html a partir do editor offline. Não editar o HTML gerado. O catálogo online não lê o armazenamento local. Registros são carregados na abertura do painel. Reabra para ver alterações de outro dispositivo. Edições desatualizadas geram conflito. O histórico guarda título, estado, horário e revisão. Nenhum estado publica ofertas.

Infraestrutura inicial via Cloudflare API. Para reinstalar, criar primeiro o Access para o host inteiro, com uma única política de e-mail e provedor OTP, atualizar a audiência e o emissor, aplicar schema.sql no D1 dedicado, configurar OWNER_EMAIL no Worker e manter as prévias desativadas. O painel usa configuração própria em admin/wrangler.jsonc. Não alterar a configuração do portal. Só associar o domínio após validar a política. Para suspender, remover a permissão de acesso e desassociar o domínio administrativo mantendo o banco e o Access. Não excluir o D1.

Após implantação verificar acesso anônimo bloqueado na raiz e nas APIs, login do titular, gravação de rascunho, recarga e arquivamento. Nenhum envio de e-mail comercial ou integração com operadoras nesta etapa.
