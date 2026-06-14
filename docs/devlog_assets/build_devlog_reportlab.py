from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm, inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Image,
    KeepTogether,
    ListFlowable,
    ListItem,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from build_devlog_pdf import create_architecture_diagram, create_entities_diagram


ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "docs"
ASSET_DIR = OUT_DIR / "devlog_assets"
PDF_PATH = OUT_DIR / "Relatorio_Devlog_Online_Shop.pdf"
ARCH_IMG = ASSET_DIR / "arquitetura_online_shop.png"
ENTITIES_IMG = ASSET_DIR / "entidades_online_shop.png"


def register_fonts():
    regular = Path(r"C:\Windows\Fonts\arial.ttf")
    bold = Path(r"C:\Windows\Fonts\arialbd.ttf")
    if regular.exists() and bold.exists():
        pdfmetrics.registerFont(TTFont("Arial", str(regular)))
        pdfmetrics.registerFont(TTFont("Arial-Bold", str(bold)))
        return "Arial", "Arial-Bold"
    return "Helvetica", "Helvetica-Bold"


FONT, FONT_BOLD = register_fonts()


def styles():
    base = getSampleStyleSheet()
    base.add(ParagraphStyle(
        name="CoverKicker",
        fontName=FONT_BOLD,
        fontSize=10,
        leading=13,
        textColor=colors.HexColor("#2E74B5"),
        spaceAfter=8,
        alignment=TA_LEFT,
    ))
    base.add(ParagraphStyle(
        name="CoverTitle",
        fontName=FONT_BOLD,
        fontSize=24,
        leading=29,
        textColor=colors.HexColor("#0B2545"),
        spaceAfter=10,
        alignment=TA_LEFT,
    ))
    base.add(ParagraphStyle(
        name="CoverSubtitle",
        fontName=FONT,
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#555555"),
        spaceAfter=18,
        alignment=TA_LEFT,
    ))
    base.add(ParagraphStyle(
        name="H1Custom",
        fontName=FONT_BOLD,
        fontSize=16,
        leading=20,
        textColor=colors.HexColor("#2E74B5"),
        spaceBefore=15,
        spaceAfter=8,
    ))
    base.add(ParagraphStyle(
        name="H2Custom",
        fontName=FONT_BOLD,
        fontSize=13,
        leading=17,
        textColor=colors.HexColor("#2E74B5"),
        spaceBefore=10,
        spaceAfter=6,
    ))
    base.add(ParagraphStyle(
        name="BodyCustom",
        fontName=FONT,
        fontSize=10.4,
        leading=14.2,
        alignment=TA_JUSTIFY,
        spaceAfter=7,
    ))
    base.add(ParagraphStyle(
        name="Small",
        fontName=FONT,
        fontSize=8.6,
        leading=11.4,
        spaceAfter=0,
    ))
    base.add(ParagraphStyle(
        name="SmallBold",
        fontName=FONT_BOLD,
        fontSize=8.6,
        leading=11.4,
        spaceAfter=0,
    ))
    base.add(ParagraphStyle(
        name="Caption",
        fontName=FONT,
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#555555"),
        alignment=TA_CENTER,
        spaceAfter=8,
    ))
    base.add(ParagraphStyle(
        name="CalloutTitle",
        fontName=FONT_BOLD,
        fontSize=10.5,
        leading=13,
        textColor=colors.HexColor("#1F4D78"),
        spaceAfter=3,
    ))
    base.add(ParagraphStyle(
        name="CalloutBody",
        fontName=FONT,
        fontSize=9.8,
        leading=13,
        textColor=colors.black,
    ))
    base.add(ParagraphStyle(
        name="BulletCustom",
        fontName=FONT,
        fontSize=10.2,
        leading=13.8,
        leftIndent=0,
        spaceAfter=4,
    ))
    return base


S = styles()


def p(text, style="BodyCustom"):
    return Paragraph(text, S[style])


def heading(text, level=1):
    return Paragraph(text, S["H1Custom" if level == 1 else "H2Custom"])


def bullet_list(items):
    return ListFlowable(
        [ListItem(p(item, "BulletCustom"), leftIndent=12) for item in items],
        bulletType="bullet",
        start="circle",
        leftIndent=18,
        bulletFontName=FONT,
        bulletFontSize=9,
        bulletOffsetY=1,
    )


def numbered_list(items):
    return ListFlowable(
        [ListItem(p(item, "BulletCustom"), leftIndent=14) for item in items],
        bulletType="1",
        leftIndent=20,
        bulletFontName=FONT,
        bulletFontSize=9,
        bulletOffsetY=1,
    )


def table(headers, rows, widths):
    data = [[p(h, "SmallBold") for h in headers]]
    for row in rows:
        data.append([p(str(cell), "Small") for cell in row])
    tbl = Table(data, colWidths=widths, repeatRows=1, hAlign="CENTER")
    tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F2F4F7")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.black),
        ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#B7C2CC")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return tbl


def callout(title, body):
    tbl = Table([[p(title, "CalloutTitle")], [p(body, "CalloutBody")]], colWidths=[16.4 * cm])
    tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#E8EEF5")),
        ("BOX", (0, 0), (-1, -1), 0.45, colors.HexColor("#9CB6CE")),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    return tbl


def metadata_rows(rows):
    flow = []
    for label, value in rows:
        flow.append(Paragraph(f"<b>{label}:</b> {value}", S["BodyCustom"]))
    return flow


def img_block(path, caption, width_cm=16.4):
    img = Image(str(path))
    max_w = width_cm * cm
    scale = max_w / img.drawWidth
    img.drawWidth *= scale
    img.drawHeight *= scale
    return KeepTogether([img, Paragraph(caption, S["Caption"])])


def page_decorator(canvas, doc):
    canvas.saveState()
    canvas.setFont(FONT, 8.2)
    canvas.setFillColor(colors.HexColor("#555555"))
    canvas.drawString(doc.leftMargin, A4[1] - 1.25 * cm, "Relatorio Devlog - Online Shop")
    canvas.drawRightString(A4[0] - doc.rightMargin, A4[1] - 1.25 * cm, "Projeto individual")
    canvas.line(doc.leftMargin, A4[1] - 1.38 * cm, A4[0] - doc.rightMargin, A4[1] - 1.38 * cm)
    canvas.drawCentredString(A4[0] / 2, 1.15 * cm, f"Pagina {doc.page}")
    canvas.restoreState()


def build_pdf():
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    create_architecture_diagram(ARCH_IMG)
    create_entities_diagram(ENTITIES_IMG)

    doc = SimpleDocTemplate(
        str(PDF_PATH),
        pagesize=A4,
        rightMargin=1.7 * cm,
        leftMargin=1.7 * cm,
        topMargin=2.2 * cm,
        bottomMargin=1.8 * cm,
        title="Relatorio Devlog - Online Shop",
        author="Junior",
    )

    story = []
    story.append(Paragraph("RELATORIO DEVLOG", S["CoverKicker"]))
    story.append(Paragraph("Online Shop - Evolucao de Loja Online para Sistema Completo", S["CoverTitle"]))
    story.append(Paragraph("Relatorio de decisoes, arquitetura, registros de desenvolvimento e dificuldades do projeto.", S["CoverSubtitle"]))
    story.extend(metadata_rows([
        ("Aluno/desenvolvedor", "Vanderlei Junior - projeto individual"),
        ("Projeto base", "Loja online desenvolvida no ano anterior em Topicos Especiais de Programacao, com a Professora Lidiane"),
        ("Evolucao atual", "Inclusao de login, cadastro, painel administrativo, backend, persistencia, relatorios e controle de acesso"),
        ("Data do relatorio", "14/06/2026"),
        ("Formato de entrega", "PDF"),
    ]))
    story.append(Spacer(1, 10))
    story.append(callout(
        "Resumo do devlog",
        "O projeto original era uma loja online simples. Nesta versao, ele foi reorganizado e ampliado para atender requisitos de autenticacao, RBAC, dashboard administrativo, persistencia com Hibernate, graficos, internacionalizacao e documentacao de API.",
    ))
    story.append(PageBreak())

    story.append(heading("1. Motivacao e contexto do projeto"))
    story.append(p("A motivacao principal foi reaproveitar um projeto conhecido, feito individualmente no ano anterior, e transforma-lo em um sistema mais completo. A escolha de continuar o Online Shop ajudou a aproveitar a base visual e a ideia de catalogo de produtos, mas exigiu uma evolucao grande na arquitetura, pois o projeto anterior nao possuia tela de login, area administrativa, controle de permissoes nem backend proprio."))
    story.append(p("A nova versao foi pensada como uma loja online com dois perfis de acesso. O usuario comum consegue navegar pela loja e usar o carrinho, enquanto o administrador consegue gerenciar clientes, produtos, usuarios, configuracoes e relatorios. Essa separacao deixou o sistema mais proximo de uma aplicacao real."))

    story.append(heading("2. Principais decisoes de projeto"))
    story.append(numbered_list([
        "Manter o tema de loja online, pois a base ja existia e permitia evoluir o projeto sem recomecar do zero.",
        "Migrar o frontend para React + Vite, deixando o ambiente de desenvolvimento mais simples e rapido.",
        "Criar autenticacao com login, cadastro, recuperacao de senha e logout, atendendo o fluxo basico de acesso.",
        "Separar permissoes por perfil ADMIN e CLIENTE, impedindo acesso manual a rotas administrativas.",
        "Adicionar backend Spring Boot com API REST, validacao, DTOs, servicos, repositorios, Hibernate e banco H2.",
        "Criar dashboard administrativo com indicadores, graficos e tabelas para cumprir a parte de relatorios/graficos.",
        "Preparar internacionalizacao automatica para portugues, ingles e espanhol, usando o idioma do navegador.",
    ]))

    story.append(heading("3. Arquitetura do sistema"))
    story.append(p("A arquitetura ficou organizada em camadas. No frontend, as paginas e componentes React cuidam da interface, enquanto Redux Toolkit armazena estados globais como autenticacao, carrinho e produtos. Os services concentram chamadas HTTP e regras de integracao. No backend, os controllers recebem as requisicoes REST, os services aplicam regras de negocio e os repositories acessam o banco relacional por meio do Hibernate."))
    story.append(img_block(ARCH_IMG, "Figura 1 - Diagrama simplificado da arquitetura em camadas."))

    story.append(heading("4. Organizacao dos componentes e pacotes"))
    story.append(table(
        ["Camada", "Arquivos/pacotes", "Responsabilidade"],
        [
            ("Frontend - paginas", "src/pages", "Login, cadastro, dashboard, relatorios, configuracoes e gerenciamento de usuarios."),
            ("Frontend - componentes", "src/components", "Cabecalho, rotas protegidas, produtos, clientes, carrinho e listas reutilizaveis."),
            ("Frontend - servicos", "src/services", "Autenticacao, integracao com API backend e fallback da API externa de produtos."),
            ("Frontend - estado", "src/store", "Slices de autenticacao, produtos e carrinho usando Redux Toolkit."),
            ("Backend - controllers", "backend/.../controller", "Endpoints REST para autenticacao, usuarios, clientes, produtos e dashboard."),
            ("Backend - services", "backend/.../service", "Regras de negocio, validacoes, login, JWT, dashboard e CRUDs."),
            ("Backend - repositorios", "backend/.../repository", "Acesso ao banco usando Spring Data JPA."),
            ("Backend - entidades", "backend/.../entity", "Classes persistidas com JPA/Hibernate."),
        ],
        [3.6 * cm, 4.5 * cm, 8.3 * cm],
    ))
    story.append(PageBreak())

    story.append(heading("5. Entidades principais do MVP"))
    story.append(p("O sistema possui mais de tres entidades/classes principais, atendendo o requisito de MVP. As entidades centrais representam usuarios, clientes, produtos e vendas. Elas possuem regras de negocio associadas, como e-mail unico, senha criptografada, status de cliente, papel de usuario e calculo de indicadores de vendas."))
    story.append(img_block(ENTITIES_IMG, "Figura 2 - Entidades principais e regras associadas."))

    story.append(heading("6. Registros de desenvolvimento e decisoes"))
    story.append(p("Como o projeto foi feito individualmente, nao houve reunioes de grupo. Para atender o criterio de devlog, os registros abaixo documentam os momentos de planejamento, revisao e implementacao feitos no proprio ambiente de desenvolvimento. Tambem nao houve reunioes online, portanto nao existem screenshots de chamada para anexar."))
    story.append(callout(
        "Observacao sobre colaboracao em repositorio",
        "O item de comprovacao de colaboracao entre integrantes nao se aplica, pois o projeto foi desenvolvido individualmente por Vanderlei Junior. Por esse motivo, nao ha pull requests ou commits entre colegas de equipe para comprovar.",
    ))
    story.append(table(
        ["Data", "Local/formato", "Registro e decisoes"],
        [
            ("2025", "Disciplina Topicos Especiais de Programacao", "Criacao da primeira versao da loja online, orientada pela Professora Lidiane. A versao inicial tinha catalogo/carrinho, mas nao possuia login, admin nem backend proprio."),
            ("10/06/2026", "Desenvolvimento local", "Revisao dos criterios da nova entrega e decisao de evoluir a base antiga em vez de criar outro tema."),
            ("11/06/2026", "Desenvolvimento local", "Definicao dos perfis ADMIN e CLIENTE, criacao das telas de login/cadastro e protecao de rotas."),
            ("12/06/2026", "Desenvolvimento local", "Criacao do backend Java/Spring Boot, entidades JPA, repositorios, services, controllers e persistencia H2/Hibernate."),
            ("13/06/2026", "Desenvolvimento local", "Implementacao do dashboard administrativo com cards, graficos, tabelas, usuarios e relatorios."),
            ("14/06/2026", "Desenvolvimento local", "Validacao final, geracao de Javadoc/Swagger, internacionalizacao e preparacao deste relatorio em PDF."),
        ],
        [2.5 * cm, 4.1 * cm, 9.8 * cm],
    ))

    story.append(heading("7. Responsabilidades"))
    story.append(p("Todas as atividades do projeto ficaram sob responsabilidade de Vanderlei Junior, por se tratar de um desenvolvimento individual."))
    story.append(table(
        ["Responsavel", "Atividades realizadas"],
        [
            ("Junior", "Definicao do tema, reaproveitamento da base anterior, organizacao do frontend, criacao das telas, regras de autenticacao e controle de acesso."),
            ("Junior", "Implementacao do backend Spring Boot, entidades, DTOs, services, repositories, controllers, validacoes e persistencia relacional."),
            ("Junior", "Criacao do dashboard, graficos com Recharts, tabelas administrativas, internacionalizacao e documentacao do projeto."),
            ("Junior", "Testes de login ADMIN/CLIENTE, bloqueio de rotas, build do frontend, testes do backend, Swagger e Javadoc."),
        ],
        [3 * cm, 13.4 * cm],
    ))

    story.append(heading("8. Estruturas e conceitos mais interessantes"))
    story.append(bullet_list([
        "ProtectedRoute e RBAC: a rota verifica se o usuario esta autenticado e se o perfil possui permissao para acessar a area.",
        "Redux Toolkit: centraliza estados de autenticacao, carrinho e produtos, reduzindo repeticao entre componentes.",
        "DTOs e services no backend: separam dados recebidos/enviados da regra de negocio, deixando os controllers mais limpos.",
        "JPA/Hibernate: mapeia as classes para tabelas relacionais e permite persistir usuarios, clientes, produtos e vendas.",
        "JWT e BCrypt: o login retorna token e as senhas ficam armazenadas de forma criptografada, melhorando a seguranca.",
        "Recharts: transforma os dados de vendas/clientes/produtos em graficos para leitura administrativa.",
        "Internacionalizacao: os textos principais passam pelo dicionario PT/EN/ES e o idioma e escolhido automaticamente pelo navegador.",
    ]))

    story.append(heading("9. Maiores dificuldades"))
    story.append(bullet_list([
        "Evoluir um projeto antigo sem perder a identidade original da loja online.",
        "Organizar o controle de acesso para que o usuario comum nao conseguisse abrir paginas administrativas digitando a URL.",
        "Integrar frontend e backend sem quebrar a experiencia visual ja existente.",
        "Modelar as entidades e endpoints de forma coerente com o uso real do sistema.",
        "Criar um dashboard responsivo com varias informacoes sem deixar a tela poluida.",
        "Preparar internacionalizacao sem pedir que o usuario escolha manualmente o idioma.",
        "Garantir que cadastro, login, e-mail duplicado, logout e permissoes funcionassem juntos.",
    ]))

    story.append(heading("10. Evidencias de validacao"))
    story.append(table(
        ["Item validado", "Resultado"],
        [
            ("Login ADMIN", "Acesso completo ao dashboard, clientes, usuarios, relatorios, produtos e configuracoes."),
            ("Login CLIENTE", "Acesso restrito a loja/produtos/carrinho, sem links administrativos."),
            ("URL administrativa manual", "Usuario CLIENTE e redirecionado para a pagina de acesso negado."),
            ("Cadastro", "Todos os campos sao validados e e-mail duplicado e bloqueado."),
            ("Dashboard", "5 cards, 4 graficos e 3 tabelas administrativas renderizados."),
            ("Backend", "API REST ativa em /api, Swagger em /swagger-ui.html e persistencia H2/Hibernate."),
            ("Build/testes", "Frontend: tsc, build e Vitest. Backend: Maven test e Javadoc."),
        ],
        [4.5 * cm, 11.9 * cm],
    ))

    story.append(heading("11. Conclusao"))
    story.append(p("A evolucao do Online Shop transformou um projeto simples de loja em um sistema mais completo e organizado. A principal melhoria foi sair de uma aplicacao somente de interface para uma solucao com autenticacao, autorizacao por perfil, backend proprio, banco relacional, dashboard, relatorios, internacionalizacao e documentacao. O reaproveitamento da base anterior foi importante porque permitiu comparar a primeira versao com a versao atual e perceber a evolucao de arquitetura, organizacao e regras de negocio."))

    doc.build(story, onFirstPage=page_decorator, onLaterPages=page_decorator)
    print(PDF_PATH)


if __name__ == "__main__":
    build_pdf()
