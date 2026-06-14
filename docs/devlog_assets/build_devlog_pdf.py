from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "docs"
ASSET_DIR = OUT_DIR / "devlog_assets"
DOCX_PATH = OUT_DIR / "Relatorio_Devlog_Online_Shop.docx"


BLUE = RGBColor(46, 116, 181)
DARK_BLUE = RGBColor(31, 77, 120)
MUTED = RGBColor(90, 90, 90)
LIGHT_GRAY = "F2F4F7"
PALE_BLUE = "E8EEF5"
BORDER = "B7C2CC"
BLACK = RGBColor(0, 0, 0)


def font(size=28, bold=False):
    candidates = [
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
        r"C:\Windows\Fonts\calibri.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def draw_round_box(draw, xy, fill, outline, text, title=False):
    x1, y1, x2, y2 = xy
    draw.rounded_rectangle(xy, radius=22, fill=fill, outline=outline, width=3)
    lines = text.split("\n")
    title_font = font(27 if title else 24, bold=True)
    body_font = font(21, bold=False)
    y = y1 + 22
    for index, line in enumerate(lines):
        fnt = title_font if index == 0 else body_font
        bbox = draw.textbbox((0, 0), line, font=fnt)
        draw.text((x1 + (x2 - x1 - (bbox[2] - bbox[0])) / 2, y), line, font=fnt, fill=(20, 33, 48))
        y += 34 if index == 0 else 29


def arrow(draw, start, end, color=(55, 65, 81)):
    draw.line([start, end], fill=color, width=4)
    ex, ey = end
    sx, sy = start
    if ex > sx:
        points = [(ex, ey), (ex - 18, ey - 10), (ex - 18, ey + 10)]
    elif ex < sx:
        points = [(ex, ey), (ex + 18, ey - 10), (ex + 18, ey + 10)]
    else:
        points = [(ex, ey), (ex - 10, ey - 18), (ex + 10, ey - 18)]
    draw.polygon(points, fill=color)


def create_architecture_diagram(path: Path):
    img = Image.new("RGB", (1600, 930), "white")
    draw = ImageDraw.Draw(img)
    draw.text((50, 36), "Arquitetura do Online Shop", font=font(36, True), fill=(31, 77, 120))
    draw.text((50, 82), "Separacao em frontend React, API Spring Boot e persistencia relacional via Hibernate/H2.", font=font(22), fill=(82, 82, 82))

    boxes = [
        ((60, 170, 410, 355), "#EAF3FF", "#2E74B5", "Usuario\nADMIN ou CLIENTE\nNavegador"),
        ((505, 145, 1025, 380), "#F8FAFC", "#94A3B8", "Frontend React + Vite\nRotas protegidas\nRedux Toolkit\nContexto i18n\nAnt Design + Recharts"),
        ((1120, 170, 1540, 355), "#ECFDF5", "#059669", "Backend Spring Boot\nControllers REST\nServices\nDTOs + Validacao"),
        ((505, 530, 1025, 730), "#FFF7ED", "#F59E0B", "RBAC e Autenticacao\nLogin / Cadastro\nJWT\nBCrypt\nProtectedRoute"),
        ((1120, 520, 1540, 750), "#F5F3FF", "#7C3AED", "Persistencia\nSpring Data JPA\nHibernate ORM\nBanco H2 em arquivo"),
    ]

    for xy, fill, outline, text in boxes:
        draw_round_box(draw, xy, fill, outline, text, title=True)

    arrow(draw, (410, 262), (505, 262))
    arrow(draw, (1025, 262), (1120, 262))
    arrow(draw, (1328, 355), (1328, 520))
    arrow(draw, (765, 380), (765, 530))
    arrow(draw, (1025, 635), (1120, 635))
    arrow(draw, (765, 530), (765, 380))

    draw.text((78, 825), "Fluxo principal: usuario acessa a interface, autentica, recebe permissoes por perfil e consome dados da API.", font=font(22), fill=(55, 65, 81))
    draw.text((78, 858), "ADMIN acessa dashboard, clientes, produtos, usuarios e relatorios. CLIENTE fica limitado a loja e carrinho.", font=font(22), fill=(55, 65, 81))
    img.save(path)


def create_entities_diagram(path: Path):
    img = Image.new("RGB", (1600, 850), "white")
    draw = ImageDraw.Draw(img)
    draw.text((50, 36), "Entidades principais e responsabilidades", font=font(36, True), fill=(31, 77, 120))

    entities = [
        ((70, 140, 470, 385), "#EAF3FF", "#2E74B5", "UserAccount\nid, name, email\nphone, passwordHash\nrole, active, createdAt"),
        ((610, 140, 1010, 385), "#ECFDF5", "#059669", "Client\nid, name, email\naddress, phone\nstatus, createdAt"),
        ((70, 500, 470, 745), "#FFF7ED", "#F59E0B", "Product\nid, title, price\ndescription, category\nimage, createdAt"),
        ((610, 500, 1010, 745), "#F5F3FF", "#7C3AED", "Sale\nid, orderCode\ncustomerName, date\nitems, total, status"),
        ((1145, 300, 1515, 590), "#F8FAFC", "#64748B", "Regras de negocio\nE-mail unico\nSenha criptografada\nPerfis ADMIN/CLIENTE\nMetricas de dashboard"),
    ]

    for xy, fill, outline, text in entities:
        draw_round_box(draw, xy, fill, outline, text, title=True)

    arrow(draw, (470, 262), (610, 262))
    arrow(draw, (470, 620), (610, 620))
    arrow(draw, (1010, 262), (1145, 380))
    arrow(draw, (1010, 620), (1145, 505))
    draw.text((70, 790), "As entidades sao persistidas via JPA/Hibernate e acessadas por repositorios, servicos e controladores REST.", font=font(23), fill=(55, 65, 81))
    img.save(path)


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=80, start=120, bottom=80, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{margin}"))
        if node is None:
            node = OxmlElement(f"w:{margin}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_cell_border(cell, color=BORDER):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.find(qn("w:tcBorders"))
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = f"w:{edge}"
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), "4")
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def set_table_width(table, widths):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for row in table.rows:
        for cell, width in zip(row.cells, widths):
            cell.width = Inches(width)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_margins(cell)
            set_cell_border(cell)


def set_run_font(run, size=None, color=None, bold=None, italic=None):
    run.font.name = "Calibri"
    run._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    run._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    if size:
        run.font.size = Pt(size)
    if color:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def add_paragraph(doc, text="", style=None, after=6, before=0, align=None):
    p = doc.add_paragraph(style=style)
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.1
    if align is not None:
        p.alignment = align
    if text:
        run = p.add_run(text)
        set_run_font(run, 11, BLACK)
    return p


def add_heading(doc, text, level=1):
    p = doc.add_paragraph()
    p.style = f"Heading {level}"
    p.paragraph_format.space_before = Pt(16 if level == 1 else 12)
    p.paragraph_format.space_after = Pt(8 if level == 1 else 6)
    run = p.add_run(text)
    set_run_font(run, 16 if level == 1 else 13, BLUE if level <= 2 else DARK_BLUE, True)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.167
        run = p.add_run(item)
        set_run_font(run, 11, BLACK)


def add_numbered(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Number")
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.167
        run = p.add_run(item)
        set_run_font(run, 11, BLACK)


def add_label_value(doc, label, value):
    p = add_paragraph(doc, after=3)
    r1 = p.add_run(f"{label}: ")
    set_run_font(r1, 11, BLACK, True)
    r2 = p.add_run(value)
    set_run_font(r2, 11, BLACK)


def add_table(doc, headers, rows, widths):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_table_width(table, widths)
    for idx, header in enumerate(headers):
        cell = table.rows[0].cells[idx]
        set_cell_shading(cell, LIGHT_GRAY)
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        run = p.add_run(header)
        set_run_font(run, 10.5, BLACK, True)

    for row in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row):
            cell = cells[idx]
            set_cell_margins(cell)
            set_cell_border(cell)
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            run = p.add_run(str(value))
            set_run_font(run, 10, BLACK)
    set_table_width(table, widths)
    return table


def add_callout(doc, title, body):
    table = doc.add_table(rows=1, cols=1)
    set_table_width(table, [6.5])
    cell = table.rows[0].cells[0]
    set_cell_shading(cell, PALE_BLUE)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r1 = p.add_run(title)
    set_run_font(r1, 11, DARK_BLUE, True)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(0)
    r2 = p2.add_run(body)
    set_run_font(r2, 10.5, BLACK)
    add_paragraph(doc, after=4)


def configure_document(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    for side in ("top_margin", "bottom_margin", "left_margin", "right_margin"):
        setattr(section, side, Inches(1))
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.1

    for style_name, size, color in [
        ("Heading 1", 16, BLUE),
        ("Heading 2", 13, BLUE),
        ("Heading 3", 12, DARK_BLUE),
    ]:
        style = styles[style_name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = color

    header = section.header.paragraphs[0]
    header.text = "Relatorio Devlog - Online Shop"
    header.alignment = WD_ALIGN_PARAGRAPH.LEFT
    set_run_font(header.runs[0], 9, MUTED)

    footer = section.footer.paragraphs[0]
    footer.text = "Projeto individual | Online Shop"
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_run_font(footer.runs[0], 9, MUTED)


def build_doc():
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    arch_path = ASSET_DIR / "arquitetura_online_shop.png"
    entity_path = ASSET_DIR / "entidades_online_shop.png"
    create_architecture_diagram(arch_path)
    create_entities_diagram(entity_path)

    doc = Document()
    configure_document(doc)

    # Cover / memo masthead.
    add_paragraph(doc, "RELATORIO DEVLOG", after=4, before=18)
    title = add_paragraph(doc, "Online Shop - Evolucao de Loja Online para Sistema Completo", after=8)
    title_run = title.runs[0]
    set_run_font(title_run, 23, BLUE, True)
    subtitle = add_paragraph(
        doc,
        "Relatorio de decisoes, arquitetura, registros de desenvolvimento e dificuldades do projeto.",
        after=16,
    )
    set_run_font(subtitle.runs[0], 12, MUTED, italic=True)

    for label, value in [
        ("Aluno/desenvolvedor", "Vanderlei Junior - projeto individual"),
        ("Projeto base", "Loja online desenvolvida no ano anterior em Topicos Especiais de Programacao, com a Professora Lidiane"),
        ("Evolucao atual", "Inclusao de login, cadastro, painel administrativo, backend, persistencia, relatorios e controle de acesso"),
        ("Data do relatorio", "14/06/2026"),
        ("Formato de entrega", "PDF"),
    ]:
        add_label_value(doc, label, value)

    add_callout(
        doc,
        "Resumo do devlog",
        "O projeto original era uma loja online simples. Nesta versao, ele foi reorganizado e ampliado para atender requisitos de autenticacao, RBAC, dashboard administrativo, persistencia com Hibernate, graficos, internacionalizacao e documentacao de API.",
    )

    add_heading(doc, "1. Motivacao e contexto do projeto", 1)
    add_paragraph(
        doc,
        "A motivacao principal foi reaproveitar um projeto conhecido, feito individualmente no ano anterior, e transforma-lo em um sistema mais completo. A escolha de continuar o Online Shop ajudou a aproveitar a base visual e a ideia de catalogo de produtos, mas exigiu uma evolucao grande na arquitetura, pois o projeto anterior nao possuia tela de login, area administrativa, controle de permissoes nem backend proprio.",
    )
    add_paragraph(
        doc,
        "A nova versao foi pensada como uma loja online com dois perfis de acesso. O usuario comum consegue navegar pela loja e usar o carrinho, enquanto o administrador consegue gerenciar clientes, produtos, usuarios, configuracoes e relatorios. Essa separacao deixou o sistema mais proximo de uma aplicacao real.",
    )

    add_heading(doc, "2. Principais decisoes de projeto", 1)
    add_numbered(
        doc,
        [
            "Manter o tema de loja online, pois a base ja existia e permitia evoluir o projeto sem recomecar do zero.",
            "Migrar o frontend para React + Vite, deixando o ambiente de desenvolvimento mais simples e rapido.",
            "Criar autenticacao com login, cadastro, recuperacao de senha e logout, atendendo o fluxo basico de acesso.",
            "Separar permissoes por perfil ADMIN e CLIENTE, impedindo acesso manual a rotas administrativas.",
            "Adicionar backend Spring Boot com API REST, validacao, DTOs, servicos, repositorios, Hibernate e banco H2.",
            "Criar dashboard administrativo com indicadores, graficos e tabelas para cumprir a parte de relatorios/graficos.",
            "Preparar internacionalizacao automatica para portugues, ingles e espanhol, usando o idioma do navegador.",
        ],
    )

    add_heading(doc, "3. Arquitetura do sistema", 1)
    add_paragraph(
        doc,
        "A arquitetura ficou organizada em camadas. No frontend, as paginas e componentes React cuidam da interface, enquanto Redux Toolkit armazena estados globais como autenticacao, carrinho e produtos. Os services concentram chamadas HTTP e regras de integracao. No backend, os controllers recebem as requisicoes REST, os services aplicam regras de negocio e os repositories acessam o banco relacional por meio do Hibernate.",
    )
    doc.add_picture(str(arch_path), width=Inches(6.5))
    caption = add_paragraph(doc, "Figura 1 - Diagrama simplificado da arquitetura em camadas.", after=10)
    set_run_font(caption.runs[0], 9.5, MUTED, italic=True)

    add_heading(doc, "4. Organizacao dos componentes e pacotes", 1)
    add_table(
        doc,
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
        [1.55, 1.95, 3.0],
    )

    add_heading(doc, "5. Entidades principais do MVP", 1)
    add_paragraph(
        doc,
        "O sistema possui mais de tres entidades/classes principais, atendendo o requisito de MVP. As entidades centrais representam usuarios, clientes, produtos e vendas. Elas possuem regras de negocio associadas, como e-mail unico, senha criptografada, status de cliente, papel de usuario e calculo de indicadores de vendas.",
    )
    doc.add_picture(str(entity_path), width=Inches(6.5))
    caption = add_paragraph(doc, "Figura 2 - Entidades principais e regras associadas.", after=10)
    set_run_font(caption.runs[0], 9.5, MUTED, italic=True)

    add_heading(doc, "6. Registros de desenvolvimento e decisoes", 1)
    add_paragraph(
        doc,
        "Como o projeto foi feito individualmente, nao houve reunioes de grupo. Para atender o criterio de devlog, os registros abaixo documentam os momentos de planejamento, revisao e implementacao feitos no proprio ambiente de desenvolvimento. Tambem nao houve reunioes online, portanto nao existem screenshots de chamada para anexar.",
    )
    add_callout(
        doc,
        "Observacao sobre colaboracao em repositorio",
        "O item de comprovacao de colaboracao entre integrantes nao se aplica, pois o projeto foi desenvolvido individualmente por Vanderlei Junior. Por esse motivo, nao ha pull requests ou commits entre colegas de equipe para comprovar.",
    )
    add_table(
        doc,
        ["Data", "Local/formato", "Registro e decisoes"],
        [
            ("2025", "Disciplina Topicos Especiais de Programacao", "Criacao da primeira versao da loja online, orientada pela Professora Lidiane. A versao inicial tinha catalogo/carrinho, mas nao possuia login, admin nem backend proprio."),
            ("10/06/2026", "Desenvolvimento local", "Revisao dos criterios da nova entrega e decisao de evoluir a base antiga em vez de criar outro tema."),
            ("11/06/2026", "Desenvolvimento local", "Definicao dos perfis ADMIN e CLIENTE, criacao das telas de login/cadastro e protecao de rotas."),
            ("12/06/2026", "Desenvolvimento local", "Criacao do backend Java/Spring Boot, entidades JPA, repositorios, services, controllers e persistencia H2/Hibernate."),
            ("13/06/2026", "Desenvolvimento local", "Implementacao do dashboard administrativo com cards, graficos, tabelas, usuarios e relatorios."),
            ("14/06/2026", "Desenvolvimento local", "Validacao final, geracao de Javadoc/Swagger, internacionalizacao e preparacao deste relatorio em PDF."),
        ],
        [1.05, 1.7, 3.75],
    )

    add_heading(doc, "7. Responsabilidades", 1)
    add_paragraph(doc, "Todas as atividades do projeto ficaram sob responsabilidade de Vanderlei Junior, por se tratar de um desenvolvimento individual.")
    add_table(
        doc,
        ["Responsavel", "Atividades realizadas"],
        [
            ("Junior", "Definicao do tema, reaproveitamento da base anterior, organizacao do frontend, criacao das telas, regras de autenticacao e controle de acesso."),
            ("Junior", "Implementacao do backend Spring Boot, entidades, DTOs, services, repositories, controllers, validacoes e persistencia relacional."),
            ("Junior", "Criacao do dashboard, graficos com Recharts, tabelas administrativas, internacionalizacao e documentacao do projeto."),
            ("Junior", "Testes de login ADMIN/CLIENTE, bloqueio de rotas, build do frontend, testes do backend, Swagger e Javadoc."),
        ],
        [1.3, 5.2],
    )

    add_heading(doc, "8. Estruturas e conceitos mais interessantes", 1)
    add_bullets(
        doc,
        [
            "ProtectedRoute e RBAC: a rota verifica se o usuario esta autenticado e se o perfil possui permissao para acessar a area.",
            "Redux Toolkit: centraliza estados de autenticacao, carrinho e produtos, reduzindo repeticao entre componentes.",
            "DTOs e services no backend: separam dados recebidos/enviados da regra de negocio, deixando os controllers mais limpos.",
            "JPA/Hibernate: mapeia as classes para tabelas relacionais e permite persistir usuarios, clientes, produtos e vendas.",
            "JWT e BCrypt: o login retorna token e as senhas ficam armazenadas de forma criptografada, melhorando a seguranca.",
            "Recharts: transforma os dados de vendas/clientes/produtos em graficos para leitura administrativa.",
            "Internacionalizacao: os textos principais passam pelo dicionario PT/EN/ES e o idioma e escolhido automaticamente pelo navegador.",
        ],
    )

    add_heading(doc, "9. Maiores dificuldades", 1)
    add_bullets(
        doc,
        [
            "Evoluir um projeto antigo sem perder a identidade original da loja online.",
            "Organizar o controle de acesso para que o usuario comum nao conseguisse abrir paginas administrativas digitando a URL.",
            "Integrar frontend e backend sem quebrar a experiencia visual ja existente.",
            "Modelar as entidades e endpoints de forma coerente com o uso real do sistema.",
            "Criar um dashboard responsivo com varias informacoes sem deixar a tela poluida.",
            "Preparar internacionalizacao sem pedir que o usuario escolha manualmente o idioma.",
            "Garantir que cadastro, login, e-mail duplicado, logout e permissoes funcionassem juntos.",
        ],
    )

    add_heading(doc, "10. Evidencias de validacao", 1)
    add_table(
        doc,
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
        [2.0, 4.5],
    )

    add_heading(doc, "11. Conclusao", 1)
    add_paragraph(
        doc,
        "A evolucao do Online Shop transformou um projeto simples de loja em um sistema mais completo e organizado. A principal melhoria foi sair de uma aplicacao somente de interface para uma solucao com autenticacao, autorizacao por perfil, backend proprio, banco relacional, dashboard, relatorios, internacionalizacao e documentacao. O reaproveitamento da base anterior foi importante porque permitiu comparar a primeira versao com a versao atual e perceber a evolucao de arquitetura, organizacao e regras de negocio.",
    )

    DOCX_PATH.parent.mkdir(parents=True, exist_ok=True)
    doc.save(DOCX_PATH)


if __name__ == "__main__":
    build_doc()
    print(DOCX_PATH)
