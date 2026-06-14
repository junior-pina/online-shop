package com.onlineshop.service;

import com.onlineshop.dto.ProductRequest;
import com.onlineshop.dto.ProductResponse;
import com.onlineshop.entity.Product;
import com.onlineshop.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business rules for product catalog management.
 */
@Service
public class ProductService {

  private final ProductRepository productRepository;

  /**
   * Creates the product service.
   *
   * @param productRepository product persistence.
   */
  public ProductService(ProductRepository productRepository) {
    this.productRepository = productRepository;
  }

  /**
   * Seeds catalog products when the database is empty.
   */
  @Transactional
  public void seedDefaults() {
    demoProducts().stream()
        .filter(product -> !productRepository.existsByTitleIgnoreCase(product.getTitle()))
        .forEach(productRepository::save);
  }

  private List<Product> demoProducts() {
    return List.of(
        new Product("Mochila Executiva", new BigDecimal("249.90"), "Mochila resistente para notebook e rotina urbana.", "Acessorios", "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg", 4.6, 128),
        new Product("Camiseta Premium", new BigDecimal("89.90"), "Camiseta de algodao com corte moderno.", "Moda", "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg", 4.3, 96),
        new Product("Jaqueta Casual", new BigDecimal("319.90"), "Jaqueta versatil para dias frios.", "Moda", "https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_.jpg", 4.7, 74),
        new Product("Pulseira Minimalista", new BigDecimal("129.90"), "Acessorio elegante para uso diario.", "Joias", "https://fakestoreapi.com/img/71YXzeOuslL._AC_UY879_.jpg", 4.1, 62),
        new Product("Monitor LED", new BigDecimal("1099.90"), "Monitor amplo para trabalho e estudos.", "Eletronicos", "https://fakestoreapi.com/img/81QpkIctqPL._AC_SX679_.jpg", 4.8, 220),
        new Product("Smartphone Aurora X1", new BigDecimal("1899.90"), "Smartphone com tela ampla, camera dupla e bateria de longa duracao para uso diario.", "Eletronicos", "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80", 4.8, 214),
        new Product("Notebook Pro 14", new BigDecimal("4299.90"), "Notebook leve para estudos, trabalho e programacao, com acabamento moderno.", "Eletronicos", "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80", 4.7, 187),
        new Product("Headphone Studio Bass", new BigDecimal("349.90"), "Fone sem fio com isolamento acustico, graves fortes e almofadas confortaveis.", "Eletronicos", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80", 4.6, 156),
        new Product("Smartwatch Fit Plus", new BigDecimal("499.90"), "Relogio inteligente com monitor cardiaco, notificacoes e modos de treino.", "Eletronicos", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80", 4.5, 141),
        new Product("Camera Mirrorless Compacta", new BigDecimal("2599.90"), "Camera compacta para fotos e videos com alta definicao e lentes intercambiaveis.", "Eletronicos", "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80", 4.9, 92),
        new Product("Teclado Mecanico RGB", new BigDecimal("289.90"), "Teclado mecanico com iluminacao RGB, switches responsivos e estrutura reforcada.", "Informatica", "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80", 4.7, 168),
        new Product("Mouse Gamer Precision", new BigDecimal("159.90"), "Mouse ergonomico com alta precisao, botoes extras e ajuste de sensibilidade.", "Informatica", "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80", 4.4, 133),
        new Product("Monitor UltraWide 29", new BigDecimal("1399.90"), "Monitor ultrawide para produtividade, edicao e multitarefas com imagem nitida.", "Informatica", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80", 4.8, 119),
        new Product("Cadeira Ergonomica Office", new BigDecimal("899.90"), "Cadeira ajustavel com apoio lombar, bracos regulaveis e encosto respiravel.", "Casa e Escritorio", "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80", 4.6, 103),
        new Product("Luminaria LED Minimalista", new BigDecimal("129.90"), "Luminaria de mesa com luz ajustavel para estudo, leitura e escritorio.", "Casa e Escritorio", "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80", 4.3, 88),
        new Product("Mochila Urbana Impermeavel", new BigDecimal("219.90"), "Mochila resistente a agua com divisoria para notebook e bolsos organizadores.", "Acessorios", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80", 4.7, 177),
        new Product("Tenis Casual Branco", new BigDecimal("279.90"), "Tenis versatil com design limpo, solado confortavel e acabamento em couro sintetico.", "Moda", "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80", 4.5, 201),
        new Product("Jaqueta Jeans Classic", new BigDecimal("239.90"), "Jaqueta jeans com corte classico, bolsos frontais e visual atemporal.", "Moda", "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=80", 4.4, 97),
        new Product("Relogio Analogico Vintage", new BigDecimal("329.90"), "Relogio analogico com pulseira de couro e visual elegante para uso social.", "Acessorios", "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80", 4.6, 112),
        new Product("Oculos de Sol Polarizado", new BigDecimal("179.90"), "Oculos com lentes polarizadas, protecao UV e armacao leve.", "Acessorios", "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80", 4.3, 84),
        new Product("Bolsa Tote Premium", new BigDecimal("259.90"), "Bolsa espacosa com acabamento premium para rotina, trabalho e viagens curtas.", "Moda", "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=900&q=80", 4.7, 73),
        new Product("Garrafa Termica Inox", new BigDecimal("89.90"), "Garrafa termica em aco inox para manter bebidas frias ou quentes por mais tempo.", "Casa e Cozinha", "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80", 4.8, 248),
        new Product("Cafeteira Compacta", new BigDecimal("349.90"), "Cafeteira pratica para cafe fresco em casa, com reservatorio removivel.", "Casa e Cozinha", "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80", 4.5, 136),
        new Product("Conjunto de Panelas Ceramic", new BigDecimal("499.90"), "Kit de panelas com revestimento ceramico, tampas de vidro e cabos anatomicos.", "Casa e Cozinha", "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80", 4.6, 91),
        new Product("Tapete Decorativo Oslo", new BigDecimal("199.90"), "Tapete macio com padrao moderno para sala, quarto ou escritorio.", "Casa e Decoracao", "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=900&q=80", 4.2, 61),
        new Product("Kit Skincare Essencial", new BigDecimal("149.90"), "Kit com hidratante, serum e limpeza facial para rotina diaria de cuidados.", "Beleza", "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80", 4.7, 122),
        new Product("Perfume Urban Night", new BigDecimal("229.90"), "Perfume com notas amadeiradas e frescas, ideal para uso noturno.", "Beleza", "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80", 4.4, 76),
        new Product("Secador Profissional Ion", new BigDecimal("299.90"), "Secador potente com tecnologia ionica, controle de temperatura e bico direcionador.", "Beleza", "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80", 4.5, 82),
        new Product("Bicicleta Urbana 21 Marchas", new BigDecimal("1599.90"), "Bicicleta resistente para deslocamento urbano, lazer e atividades ao ar livre.", "Esporte", "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80", 4.8, 64),
        new Product("Tapete Yoga Antiderrapante", new BigDecimal("119.90"), "Tapete confortavel e antiderrapante para yoga, alongamento e exercicios em casa.", "Esporte", "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=900&q=80", 4.6, 145),
        new Product("Halteres Ajustaveis 20kg", new BigDecimal("399.90"), "Par de halteres ajustaveis para treino de forca com economia de espaco.", "Esporte", "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80", 4.7, 69),
        new Product("Violao Acustico Natural", new BigDecimal("649.90"), "Violao acustico com corpo em madeira, timbre equilibrado e boa tocabilidade.", "Musica", "https://images.unsplash.com/photo-1525201548942-d8732f6617a0?auto=format&fit=crop&w=900&q=80", 4.9, 54),
        new Product("Caixa de Som Bluetooth", new BigDecimal("249.90"), "Caixa portatil com som potente, bateria recarregavel e conexao Bluetooth.", "Eletronicos", "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80", 4.5, 158),
        new Product("Livro Design de Interfaces", new BigDecimal("79.90"), "Livro introdutorio sobre experiencia do usuario, componentes visuais e boas praticas.", "Livros", "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80", 4.6, 48),
        new Product("Organizador de Mesa Bamboo", new BigDecimal("99.90"), "Organizador compacto para mesa com divisorias para canetas, celular e acessorios.", "Casa e Escritorio", "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80", 4.4, 77)
    );
  }

  /**
   * Returns all products ordered by newest first.
   *
   * @return products.
   */
  @Transactional(readOnly = true)
  public List<ProductResponse> findAll() {
    return productRepository.findAll().stream()
        .sorted(Comparator.comparing(Product::getCreatedAt).reversed())
        .map(ProductResponse::from)
        .toList();
  }

  /**
   * Creates a product.
   *
   * @param request product payload.
   * @return created product.
   */
  @Transactional
  public ProductResponse create(ProductRequest request) {
    Product product = new Product(
        request.title().trim(),
        request.price(),
        request.description().trim(),
        request.category().trim(),
        request.image().trim(),
        0,
        0
    );
    return ProductResponse.from(productRepository.save(product));
  }

  /**
   * Updates a product.
   *
   * @param id product identifier.
   * @param request updated values.
   * @return updated product.
   */
  @Transactional
  public ProductResponse update(Long id, ProductRequest request) {
    Product product = productRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Produto nao encontrado."));

    product.setTitle(request.title().trim());
    product.setPrice(request.price());
    product.setDescription(request.description().trim());
    product.setCategory(request.category().trim());
    product.setImage(request.image().trim());
    return ProductResponse.from(product);
  }

  /**
   * Deletes a product.
   *
   * @param id product identifier.
   */
  @Transactional
  public void delete(Long id) {
    if (!productRepository.existsById(id)) {
      throw new NotFoundException("Produto nao encontrado.");
    }

    productRepository.deleteById(id);
  }
}
