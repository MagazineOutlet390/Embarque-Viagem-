# Embarque Viagem · Catálogo local 28-A

Na raiz, execute `node tools/catalog/build.mjs` e abra Embarque-Catalogo.html no Chrome ou Edge. Rode `node --test tests/products.test.mjs` para validar as regras. O HTML gerado é independente do build Vite. Mantenha-o fora de public e dist.

Este protótipo local permite editar produtos e restaurar um backup completo. Nenhuma chamada de rede, sincronização, publicação ou cobrança. Use um perfil privado de computador de confiança, fora do modo anônimo. O armazenamento para file:// depende do navegador, perfil e caminho do arquivo. Antes de mover ou substituir o HTML, exporte um backup. O JSON contém dados internos em texto simples. Guarde-o em local protegido fora do repositório. A restauração substitui todos os registros após confirmação. Não insira dados de viajantes nem credenciais.

Categorias e códigos de mercado seguem o catálogo de afiliados. Cada registro representa uma oferta em um idioma e mercado. O preço informado é por pessoa ou grupo em uma única moeda. O campo vazio indica sob consulta. A URL da foto é apenas uma referência. A revisão é interna. A prévia não inclui comissão ou fornecedor, mas os campos de texto são livres.

## Próxima integração

Antes de conectar ao portal, implementar autenticação e autorização no servidor, armazenamento persistente e auditoria. Validar novamente todos os dados no Worker. Exigir aprovação individual, fornecedor habilitado, regularização comercial, validade e disponibilidade antes de devolver qualquer oferta. Nunca servir backups ou campos internos. Nenhum estado local equivale a aprovação. A operação pública continua desativada.

Para reverter, retirar tools/catalog e tests/products.test.mjs. O portal não importa esses módulos.
