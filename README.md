# Mussy Beats Marketplace

Crie um site completo, responsivo e profissional chamado Mussy, uma loja de beats autorais de um único produtor. A referência funcional é uma loja de beats de produtor como a página pública da Airbit que compartilhei: catálogo direto, audição rápida, licenças claras, carrinho simples e compra sem obrigar o cliente a criar conta. Use a referência apenas para entender o tipo de experiência. Não copie marca, identidade visual, textos, layout exato ou elementos proprietários de Airbit, BeatStars ou qualquer concorrente. Crie uma identidade própria para Mussy.

1. Objetivo do produto

O site deve permitir que qualquer visitante encontre e ouça beats, pesquise e filtre o catálogo, escolha uma licença, adicione uma ou mais licenças ao carrinho e conclua a compra sem criar conta. Depois da confirmação de pagamento, o cliente deve receber acesso seguro aos arquivos incluídos na licença comprada e receber um e-mail com o resumo da compra e os links de download.

O dono do site é um único produtor. Ele precisa de um painel privado para cadastrar, editar, publicar, despublicar e organizar os beats, subir arquivos de áudio e atualizar preços, tags e licenças. Não crie marketplace, perfil de outros produtores, recursos sociais complexos ou cadastro de usuários compradores.

2. Restrições técnicas obrigatórias

•
Não use Supabase em nenhuma parte do projeto.

•
Use Firebase como infraestrutura: Firebase Authentication somente para o acesso do administrador, Firestore para dados, Firebase Storage para arquivos e Cloud Functions (ou outro endpoint server-side seguro compatível com Lovable) para operações privilegiadas e integração de pagamento.

•
Não exponha credenciais privadas, chaves secretas, tokens de pagamento nem links permanentes para os arquivos masters no navegador ou no código do frontend.

•
Se Firebase ainda não estiver configurado, crie a estrutura de integração e explique com clareza quais variáveis e configurações o proprietário precisa adicionar. Não finja que uploads, pagamentos ou e-mails estão funcionando sem configuração real.

•
Os compradores não precisam de conta. Apenas o proprietário entra no admin, por autenticação segura e lista/controle de acesso do administrador. Não disponibilize cadastro público de administradores.

•
O público principal são compradores internacionais. Use inglês como idioma padrão da loja e ofereça português do Brasil como idioma alternativo, com seletor de idioma. Traduza corretamente navegação, checkout, mensagens, e-mails e licenças; não misture idiomas na mesma tela.

•
Exiba os preços e cobre em USD (US$) por padrão, com duas casas decimais. Use formatação consistente, como $29.00, e armazene/calculе valores em centavos inteiros (por exemplo, 2900), nunca em ponto flutuante. Não converta automaticamente para moeda local no MVP. Avise no checkout que o banco ou emissor do cartão do comprador pode aplicar conversão ou taxas próprias.

•
Deixe moeda, idioma, nome do artista, links de redes sociais, país da conta comercial e informações de contato fáceis de ajustar. A moeda em que o provedor liquida/paga o vendedor pode ser diferente de USD; informe que isso depende do país da conta e das configurações de saque, sem prometer recebimento em USD na conta bancária.

•
Crie uma arquitetura simples e organizada, com componentes reutilizáveis, estados de carregamento, tratamento de erros e validação de formulários.

•
Não use dados ou botões falsos que pareçam funcionar. Se uma integração depender de configuração externa, mostre um estado informativo e documente a pendência.

3. Identidade visual e direção de arte

Crie uma estética premium, contemporânea e autoral, adequada a um produtor musical. A interface deve parecer uma loja real e refinada, não um template genérico de dashboard.

•
Nome e wordmark: Mussy. Use tipografia expressiva para títulos e uma fonte sans-serif muito legível para a interface.

•
Direção visual: base escura em grafite/preto, superfícies em tons carvão, texto claro e um acento de cor marcante e consistente, como verde-lima ou âmbar. Garanta contraste acessível. Evite excesso de gradientes, brilhos, cards com aparência genérica ou efeitos exagerados.

•
Use bastante espaço, hierarquia clara, linhas divisórias discretas, capas de beat consistentes e microinterações rápidas e sutis.

•
Crie uma identidade própria: não reproduza logotipos, cores exclusivas, ilustrações, ícones, organização pixel a pixel ou textos da referência.

•
Os controles de áudio devem ser visualmente claros e fáceis de operar em telas pequenas.

•
Inclua estados vazios, resultados de busca sem correspondência, erros de carregamento, upload em andamento e confirmação de ações.

•
A interface precisa funcionar com teclado, foco visível, rótulos acessíveis e contraste adequado.

4. Estrutura de páginas

Implemente estas páginas e rotas:

1.

Início / catálogo (/) — página pública principal com destaque da marca, busca, filtros, lista de beats, player persistente e acesso ao carrinho.

2.

Detalhe do beat (/beat/:slug) — página compartilhável com informações do beat, player, tags e opções de licença.

3.

Carrinho (/carrinho) — resumo dos itens e licenças escolhidas, alteração de quantidade/remoção, subtotal e continuação para checkout.

4.

Checkout (/checkout) — formulário de compra sem conta, seleção/revisão de licença, dados mínimos do comprador, pagamento e confirmação.

5.

Confirmação (/pedido/:id) — resumo e downloads autorizados somente após confirmação de pagamento.

6.

Licenças (/licencas) — explicação legível de cada tipo de licença e link para os termos completos.

7.

Sobre (/sobre) — seção curta sobre o produtor, com conteúdo editável no admin.

8.

Admin (/admin/login, /admin) — login privado e painel administrativo, sem link de cadastro público.

9.

Páginas simples de Termos de Uso, Privacidade e Contato, com textos editáveis e avisos para revisão pelo proprietário antes de publicar.

5. Cabeçalho e experiência do catálogo

No cabeçalho, mostre o wordmark Mussy, links para catálogo, licenças e sobre, além de ícone de carrinho com contador. O cabeçalho deve adaptar-se a celular e permanecer compacto durante a rolagem.

Na página inicial, incluir:

•
Um hero curto e autoral com uma chamada, por exemplo: “Beats para dar forma à sua próxima faixa”, subtítulo breve e botão que leva ao catálogo.

•
Campo de pesquisa em destaque que busca pelo nome do beat, tags, gênero, vibe e BPM.

•
Filtros funcionais por gênero/vibe/tags, faixa de BPM, faixa de preço, tonalidade quando disponível e mais recentes/populares. Disponibilize também ordenação por lançamento, BPM e preço.

•
Chips de tags selecionáveis e botão “Limpar filtros”. Mostre filtros aplicados e total de resultados.

•
Uma seção de beats em destaque administrável.

•
Um catálogo em lista ou cards compactos, otimizado para comparar beats rapidamente. Cada item deve apresentar capa, título, BPM, tonalidade, tags principais, duração, botão play/pause, ação de compartilhar, preço inicial e botão para ver/comprar licenças.

•
Um estado de catálogo vazio claro quando não houver beats publicados. Não misture beats de demonstração com o catálogo real. Caso crie conteúdo inicial de demonstração para visualizar o site, marque-o como demo no admin e permita removê-lo.

6. Player de áudio

Crie um player global persistente, fixo na parte inferior da tela, disponível durante a navegação no catálogo e nas páginas de detalhe. Deve exibir capa, nome do beat, produtor, play/pause, barra de progresso com tempo atual e duração, controle de volume e botão para abrir o beat. No celular, compacte os controles e respeite a área segura da tela.

•
Deve haver apenas uma reprodução ativa por vez. Ao tocar outro beat, interrompa o anterior.

•
A lista de beats precisa permitir iniciar e pausar a prévia sem abrir outra página.

•
O player deve funcionar com arquivos de prévia autorizados, em formatos compatíveis com navegador.

•
Não permita baixar o arquivo master pela URL pública nem use o master como arquivo aberto de prévia. Use uma prévia de qualidade reduzida e, preferencialmente, com marca d'água sonora adicionada pelo produtor. Deixe o campo de prévia separado dos arquivos de compra.

•
Trate falha de reprodução com mensagem discreta e opção de tentar novamente.

7. Detalhe de cada beat e compartilhamento

A página do beat deve conter capa, título, descrição, gênero/vibe, BPM, tonalidade, duração, tags, player e lista clara das licenças disponíveis com preço e resumo. Cada licença terá botão “Adicionar ao carrinho” e opção de compra imediata se simples de implementar sem confundir o fluxo.

Implemente compartilhamento com Web Share API em celulares compatíveis e fallback de copiar link com feedback “Link copiado”. O slug/URL deve ser estável e fácil de compartilhar. Considere metadados Open Graph por beat, com título, descrição e capa, para melhorar a prévia nas redes sociais.

8. Licenças e termos

Crie licenças editáveis pelo administrador. Inicie com exemplos configuráveis, sem tratar os números ou condições de exemplo como aconselhamento jurídico:

•
MP3 Lease — licença não exclusiva, arquivo MP3.

•
WAV Lease — licença não exclusiva, WAV de alta qualidade e, quando aplicável, MP3.

•
Trackout / Stems — licença não exclusiva com stems/trackouts, além dos arquivos indicados pelo admin.

•
Unlimited — licença com limites e direitos definidos pelo proprietário.

•
Exclusive — licença exclusiva, apenas se ativada pelo admin. Ao confirmar a venda exclusiva, o beat deve ser automaticamente despublicado ou marcado como indisponível, conforme configuração.

Para cada licença, mostre: preço, arquivos incluídos, direitos concedidos, limites de uso, limites de streams/vendas, regras de crédito obrigatório, monetização permitida, restrições, entrega e texto completo dos termos. Não invente condições jurídicas definitivas. Deixe o administrador editar todo o texto e exiba um aviso de que o proprietário deve revisar os termos antes de disponibilizar para venda.

9. Carrinho e checkout sem conta

O cliente deve conseguir comprar sem cadastro e sem login. O carrinho deve persistir durante a navegação e, se tecnicamente seguro, entre sessões no mesmo dispositivo. Mostre claramente o beat, a licença selecionada, o preço e os arquivos incluídos. Não permita adicionar duas vezes a mesma combinação beat/licença sem explicar; permita remover itens e voltar ao catálogo.

No checkout, pedir apenas os dados necessários para a compra e entrega: nome, e-mail e, se exigido pelo provedor, dados adicionais. Não solicite senha nem crie conta de comprador. Antes do pagamento, exiba o total, moeda, licença e aceite explícito dos termos aplicáveis.

Pagamento internacional: mantenha uma camada de integração que permita selecionar o provedor conforme o país em que o proprietário pode abrir e manter uma conta comercial. Para o MVP, prepare Stripe Checkout como opção principal para cobrar em USD, se o Stripe aceitar a conta comercial do proprietário na jurisdição dele. Permita PayPal Business como alternativa opcional, não como requisito. Não presuma que um provedor aceita saques em USD para todos os países.

Gere a sessão/preferência de pagamento exclusivamente no servidor. Envie o valor em USD calculado no backend, validando novamente os preços e a licença cadastrados; nunca confie no valor vindo do navegador. Use webhook assinado do provedor para confirmar o pagamento. Nunca considere uma compra paga apenas pelo retorno do navegador, query string ou URL de sucesso. Não armazene dados de cartão.

O checkout da loja Mussy não deve exigir que o comprador crie conta. Prefira pagamento por cartão no checkout hospedado pelo provedor. Se o PayPal for ativado, ofereça-o como opção adicional; o pagamento com cartão sem conta PayPal depende da elegibilidade e das regras do próprio PayPal para a transação, localização e risco, portanto não prometa que essa opção aparecerá para todos.

Mostre o preço final em USD antes de redirecionar ao pagamento. Considere informar que a cobrança será processada pelo provedor escolhido e que o emissor do cartão do comprador pode aplicar conversão ou tarifas. Mostre mensagens e e-mails em inglês por padrão e em português se o comprador selecionar esse idioma.

Se as credenciais do gateway ainda não estiverem configuradas, ofereça no desenvolvimento um modo sandbox claramente identificado ou deixe o botão de pagamento desativado com instruções de configuração. Não simule pagamento real em produção. Registre pedidos com estados: pendente, pago, falhou, cancelado e reembolsado.

Após confirmação server-side, disponibilize downloads dos arquivos comprados por URL temporária/autorizada ou outro mecanismo de curta duração, vinculada ao pedido. Envie e-mail transacional com resumo e links de download se o serviço de e-mail estiver configurado. Informe claramente o prazo de validade do link e o procedimento para solicitar novo acesso. Não mostre arquivos privados antes da confirmação.

10. Painel administrativo privado

Crie um painel responsivo, protegido por Firebase Authentication e regra de autorização exclusiva para o proprietário. Implemente controle de acesso também no backend e nas regras do Firestore/Storage; esconder rotas no frontend não é suficiente.

No painel, inclua:

•
Resumo: total de beats publicados, rascunhos, pedidos recentes e vendas confirmadas, com valores derivados de pedidos pagos.

•
Gerenciar beats: criar, editar, duplicar, publicar/despublicar, arquivar e excluir com confirmação. Permitir destaque no catálogo, slug editável e pré-visualização antes de publicar.

•
Cadastro de beat: título, slug, descrição, capa, gênero, tags, BPM, tonalidade, duração, data, status, destaque e observações internas opcionais.

•
Upload de arquivos: capa de imagem, prévia de áudio e arquivos de venda. Aceitar MP3 e WAV e, para stems, arquivos individuais ou ZIP, respeitando limites definidos. Exibir progresso, validação de tipo/tamanho, sucesso e erro. Permitir substituir arquivos. Separar claramente arquivos públicos de prévia dos arquivos privados de compra.

•
Gerenciar licenças: criar/editar tipos, preços por beat quando necessário, arquivos incluídos, regras, termos, status ativo e exclusividade. Permitir ativar/desativar cada licença sem apagar dados existentes.

•
Pedidos: listar e consultar pedidos e status de pagamento, licença comprada, e-mail do cliente e arquivos liberados. Não oferecer edição manual que marque pedido como pago sem trilha/auditoria segura.

•
Configurações da loja: nome artístico, logotipo, textos, links, e-mail de contato, redes sociais, moeda, política de download, gateway e textos de página.

•
Operações seguras: botão de logout, mensagens de confirmação, estados de carregamento e indicação de salvamento. Não incluir links de cadastro público nem endpoints secretos no cliente.

11. Modelo de dados sugerido

Organize os dados com coleções/documentos equivalentes no Firestore:

•
beats: título, slug, descrição, status, destaque, capa, previewPath público, metadados (BPM, tonalidade, duração, gênero, tags), datas e referências aos arquivos privados.

•
licenses: nome, resumo, termos, direitos, limites, preço-base, arquivos incluídos, ativa e exclusividade.

•
beatLicenses: associação entre beat e licença, preço específico e disponibilidade.

•
orders: identificador, itens, total, moeda, dados mínimos do comprador, status, referência do provedor, timestamps e registro de confirmação por webhook.

•
storeSettings: informações e conteúdo público da loja, editável apenas pelo admin.

Não guarde dados completos de cartão. Armazene caminhos/IDs de arquivo, não URLs públicas permanentes para masters. Valide os dados no backend e defina regras para que o visitante leia somente beats e licenças publicados. O admin autenticado autorizado pode editar. Pedidos e downloads devem seguir regras específicas e não podem ser acessados por qualquer visitante.

12. Segurança, privacidade e confiabilidade

•
Proteja arquivos WAV, MP3 de venda, trackouts e stems no armazenamento privado. A prévia não pode revelar o arquivo master.

•
Emita links temporários só após comprovação de pagamento no backend. Não use uma URL fixa pública como proteção.

•
Valide preço e licença no servidor; não confie no total calculado pelo navegador.

•
Valide notificações/webhooks do gateway e proteja contra pedidos duplicados, replay e liberação duplicada.

•
Restrinja uploads por MIME/type e tamanho, sanitize nomes e metadados e trate falhas de rede.

•
Minimize dados pessoais coletados e não registre informações sensíveis desnecessárias em logs.

•
Não publique chaves privadas em variáveis de frontend nem em arquivos versionados. Use secrets/variáveis de ambiente server-side.

•
Crie páginas de política e termos com campos editáveis e avise que o proprietário deve revisar o conteúdo para sua jurisdição antes do lançamento.

13. Responsividade, desempenho e SEO

•
Desenvolva primeiro para celular e depois adapte para tablet e desktop. Teste larguras pequenas, incluindo 360–390 px.

•
Evite overflow horizontal; garanta que player, filtros, carrinho e checkout sejam utilizáveis por toque.

•
Otimize imagens de capa e carregamento do catálogo. Use carregamento sob demanda quando apropriado.

•
Use títulos e descrições de página, URLs amigáveis, Open Graph e sitemap/robots quando compatível.

•
Não sacrifique a legibilidade para encaixar elementos. Mantenha ações principais acessíveis.

14. Critérios de aceite

Considere o MVP pronto quando:

1.

Uma pessoa consegue pesquisar beats por título e filtrar por tags e BPM.

2.

A pessoa consegue tocar uma prévia, pausar e mudar de beat sem que dois áudios toquem ao mesmo tempo.

3.

A pessoa consegue abrir o detalhe, entender as licenças e compartilhar o link.

4.

A pessoa consegue adicionar licença(s) ao carrinho e chegar ao checkout sem criar conta.

5.

Os masters e stems não ficam públicos; o download só pode ser liberado após confirmação de pagamento pelo backend.

6.

O administrador consegue entrar de forma privada, subir um beat com prévia e arquivos de venda, editar metadados e publicar/despublicar.

7.

O site funciona e é legível em celular, tablet e desktop.

8.

Não existe dependência de Supabase, cadastro de comprador, botão falso de compra ou promessa de pagamento real sem gateway configurado.

9.

O projeto mostra mensagens úteis para catálogo vazio, erro de áudio, upload, pagamento pendente e compra confirmada.

15. Ordem de implementação

Implemente por etapas, mas mantenha a navegação e a estrutura integradas:

1.

Construa a identidade visual e o catálogo responsivo com dados de demonstração claramente identificados.

2.

Implemente player global, busca, filtros, página de detalhe, licenças, compartilhamento e carrinho.

3.

Crie Firebase e o painel de administração, com upload separado de prévias e masters e regras seguras.

4.

Implemente checkout e integração server-side com o gateway em modo de teste, deixando explícito o que exige credenciais.

5.

Teste os fluxos de visitante, admin, dispositivos móveis, estados de erro e proteção dos downloads.

Ao final, apresente um resumo do que está implementado, as integrações ainda pendentes, as variáveis de ambiente necessárias e uma lista curta de passos para publicar. Não pare em um mockup estático: construa as páginas e interações reais possíveis no projeto. Se uma operação externa não puder ser concluída sem credenciais, deixe a conexão preparada e indique precisamente o que falta, sem fingir que está ativa.

Campos para personalizar antes de publicar

•
Nome artístico exibido: Mussy (confirmar grafia e estilo do nome)

•
E-mail de contato: [seu e-mail]

•
Instagram / YouTube / TikTok: [seus links]

•
País onde a conta comercial do vendedor será registrada: [informar país]

•
Gateway de pagamento: [Stripe, se disponível para a conta do vendedor; PayPal Business como alternativa opcional]

•
Moeda de exibição e cobrança inicial: USD (US$)

•
Idioma padrão da loja: inglês; idioma alternativo: português do Brasil

•
Faixa de preços por licença: [definir]

•
Termos e limites de cada licença: [revisar e definir]

•
Política de validade dos links de download: [definir]

Observação importante

O público internacional pode comprar sem criar conta na Mussy, mas a administração precisa de acesso privado. Para receber beats novos e manter arquivos protegidos, o projeto precisa de armazenamento e lógica server-side. O prompt pede Firebase, não Supabase. Vender em USD significa cobrar o cliente em dólares; não garante que o provedor deposite dólares na conta bancária do vendedor. Isso depende do país e das opções de liquidação/saque da conta comercial. O pagamento real também depende de abrir/configurar uma conta de provedor elegível e adicionar suas credenciais no ambiente seguro do projeto.

## Stack

- **Framework**: TanStack Start (React 19) + Vite, deployed to Vercel via Nitro.
- **Database**: Turso (libSQL) accessed through Drizzle ORM, server-side only.
- **Auth**: single-owner admin login (password + signed session cookie).
- **Payments/delivery**: 100% handled by Payhip; this store hosts no files or payment data.

## Deploy on Vercel

1. Import this repository on Vercel. The framework preset should read **TanStack Start** (also pinned in `vercel.json`).
2. Add the environment variables below (Production + Preview).
3. Deploy.

### Environment variables

| Variable              | Required | Description                                              |
| --------------------- | -------- | -------------------------------------------------------- |
| `TURSO_DATABASE_URL`  | yes      | Turso database URL (`libsql://...`).                     |
| `TURSO_AUTH_TOKEN`    | yes      | Turso auth token.                                        |
| `ADMIN_EMAIL`         | yes      | Owner email allowed to sign in to `/admin`.              |
| `ADMIN_PASSWORD`      | yes      | Admin password.                                          |
| `SESSION_SECRET`      | yes      | Random string used to sign the admin session cookie.     |

## Development

You need Node.js and npm.

```sh
npm i
npm run dev
```

Copy `.env.example` to `.env` (or export the variables in your shell) before
running the admin locally. The database schema is created automatically on
first connection; to apply it manually run the SQL in `drizzle/migrations/`.

