# Administração do Embarque Viagem

Worker separado em admin.embarqueviagem.com. Nunca incluir em public ou dist. O painel exige Cloudflare Access com OTP por e-mail e política individual. O Worker valida assinatura, emissor, audiência, validade e o endereço do titular configurado em OWNER_EMAIL (secret). Sem acesso por workers.dev ou previews. Não registrar tokens, códigos ou dados de produtos.

Para preparar a publicação, execute na raiz com Node 24:

    node admin/build.mjs
    node --test admin/test.mjs tests/products.test.mjs

O build gera admin/panel.html a partir do editor offline. Não editar o HTML gerado. O catálogo online não lê o armazenamento local. Registros são carregados na abertura do painel. Reabra para ver alterações de outro dispositivo. Edições desatualizadas geram conflito. O histórico guarda título, estado, horário e revisão. Nenhum estado publica ofertas.

Infraestrutura inicial via Cloudflare API. Para reinstalar, criar primeiro o Access para o host inteiro, com uma única política de e-mail e provedor OTP, atualizar a audiência e o emissor, aplicar schema.sql no D1 dedicado, configurar OWNER_EMAIL no Worker e manter as prévias desativadas. O painel usa configuração própria em admin/wrangler.jsonc. Não alterar a configuração do portal. Só associar o domínio após validar a política. Para suspender, remover a permissão de acesso e desassociar o domínio administrativo mantendo o banco e o Access. Não excluir o D1.

Após implantação verificar acesso anônimo bloqueado na raiz e nas APIs, login do titular, gravação de rascunho, recarga e arquivamento. Nenhum envio de e-mail comercial ou integração com operadoras nesta etapa.

## 28-C • Vitrine e cotações privadas

Aplicar também quotes.sql no D1 administrativo antes de publicar. Usar o secret BUSINESS_WA com o número comercial internacional, somente dígitos. Nunca colocar número, login ou chaves no repositório. Todo o módulo commerce.mjs fica após a verificação de identidade. Não associar esse Worker ou suas páginas a um domínio público.

- Abrir um produto salvo e clicar em Abrir página salva. A prévia individual também permite visualizar rascunhos.
- Para exibir na vitrine interna, preencher os campos de revisão, selecionar Em revisão e escolher a exibição na categoria ou em destaque. A validade usa o calendário de São Paulo, incluindo o último dia. Arquivar ou voltar a rascunho remove a exibição na vitrine. O acesso do administrador à página individual continua disponível.
- /vitrine/pt, /vitrine/es e /vitrine/en permitem trocar o mercado. Um idioma ou mercado sem oferta tem formulário na página da categoria. Os destaques aparecem na página inicial da vitrine privada.
- /cotacoes mostra até 100 registros recentes, com filtros e controle de revisão. Simulações armazenam o itinerário, substituem nome e contato por exemplos e descartam observações. Os links de atendimento preparam mensagens para a equipe. Não há disparo automático. Não use dados reais em simulações.
- Para reverter, restaurar a versão anterior do Worker admin e manter as tabelas. Exportar dados novos antes de editar produtos em uma versão antiga.
- Antes de ativar publicamente será necessário aprovar os produtos e os fornecedores, configurar o canal público isolado, confirmar políticas de tratamento e retenção de dados e proteção contra abuso, e conectar o buscador público. Não publicar rascunhos nem usar os endpoints administrativos como APIs abertas.
