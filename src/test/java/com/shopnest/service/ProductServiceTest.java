package com.shopnest.service;

import com.shopnest.dto.ProductDto;
import com.shopnest.entity.Category;
import com.shopnest.entity.Product;
import com.shopnest.exception.ResourceNotFoundException;
import com.shopnest.repository.CategoryRepository;
import com.shopnest.repository.ProductRepository;
import com.shopnest.service.impl.ProductServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private ProductServiceImpl productService;

    private Product mockProduct;
    private ProductDto mockProductDto;
    private Category mockCategory;

    @BeforeEach
    void setUp() {
        mockCategory = Category.builder()
                .id(1L)
                .name("Electronics")
                .build();

        mockProduct = Product.builder()
                .id(100L)
                .name("Smartphone")
                .description("Flagship model")
                .price(BigDecimal.valueOf(999.99))
                .stockQuantity(50)
                .imageUrl("http://example.com/phone.jpg")
                .category(mockCategory)
                .build();

        mockProductDto = ProductDto.builder()
                .id(100L)
                .name("Smartphone")
                .description("Flagship model")
                .price(BigDecimal.valueOf(999.99))
                .stockQuantity(50)
                .imageUrl("http://example.com/phone.jpg")
                .categoryName("Electronics")
                .build();
    }

    @Test
    void getProductById_Success_ReturnsProductDto() {
        // Arrange
        when(productRepository.findById(100L)).thenReturn(Optional.of(mockProduct));
        when(modelMapper.map(mockProduct, ProductDto.class)).thenReturn(mockProductDto);

        // Act
        ProductDto result = productService.getProductById(100L);

        // Assert
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(100L);
        assertThat(result.getName()).isEqualTo("Smartphone");
        verify(productRepository, times(1)).findById(100L);
    }

    @Test
    void getProductById_NotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(productRepository.findById(100L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThatThrownBy(() -> productService.getProductById(100L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Product not found with id : '100'");

        verify(modelMapper, never()).map(any(), any());
    }

    @Test
    void createProduct_Success_ReturnsProductDto() {
        // Arrange
        when(categoryRepository.findByName("Electronics")).thenReturn(Optional.of(mockCategory));
        when(modelMapper.map(mockProductDto, Product.class)).thenReturn(mockProduct);
        when(productRepository.save(any(Product.class))).thenReturn(mockProduct);
        when(modelMapper.map(mockProduct, ProductDto.class)).thenReturn(mockProductDto);

        // Act
        ProductDto result = productService.createProduct(mockProductDto);

        // Assert
        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo("Smartphone");
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    void deleteProduct_Success() {
        // Arrange
        when(productRepository.findById(100L)).thenReturn(Optional.of(mockProduct));
        doNothing().when(productRepository).delete(mockProduct);

        // Act
        productService.deleteProduct(100L);

        // Assert
        verify(productRepository, times(1)).findById(100L);
        verify(productRepository, times(1)).delete(mockProduct);
    }
}
