import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import ProductCard from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import PageHero from '@/components/layout/PageHero';
import { useContent } from '@/context/ContentContext';
import SEO from '@/components/SEO';
import ProgressiveImage from '@/components/ui/ProgressiveImage';
import { optimizeImage, sortInStockFirst } from '@/lib/utils';

const Products: React.FC = () => {
  const { products, isLoading, categories: storeCategories } = useStore();
  const { getBannersByPage } = useContent();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search');
  const categoryParam = searchParams.get('category');
  const [selectedCategory, setSelectedCategory] = useState(() => categoryParam || 'all');
  const [filteredProducts, setFilteredProducts] = useState(products);

  const items = getBannersByPage('products');

  // Combine static "All" with dynamic categories
  const displayCategories = [
    { id: 'all', name: 'All Products', value: 'all' },
    ...storeCategories.map(c => ({ id: c.id, name: c.name, value: c.value }))
  ];

  // Keep selectedCategory synchronized with URL query param across navigation & refresh
  useEffect(() => {
    setSelectedCategory(categoryParam || 'all');
  }, [categoryParam]);

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', value);
    }
    setSearchParams(nextParams);
  };

  useEffect(() => {
    let result = products;

    // Filter by Category
    if (selectedCategory !== 'all') {
      // Find the category object to get its ID
      const categoryObj = storeCategories.find(c => c.value === selectedCategory || c.slug === selectedCategory);

      if (categoryObj) {
        result = result.filter((p) => {
          // Check if product is active
          if (p.isActive === false) return false;

          // Handle both unpopulated (ID string) and populated (Object) category field
          const category = p.category;
          const pCatId = category && typeof category === 'object' ? (category as any)?._id || (category as any)?.id : category;

          // Match against category ID or Slug/Value
          return (
            pCatId === categoryObj.id ||
            pCatId === categoryObj._id ||
            category === selectedCategory ||
            p.categoryId === categoryObj.id
          );
        });
      } else {
        // Fallback: match by string directly if no category object found
        result = result.filter(p => (p.isActive !== false) && (p.category === selectedCategory || p.categoryId === selectedCategory));
      }
    }

    // Filter by Search Query
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(lowerQuery) ||
        p.description.toLowerCase().includes(lowerQuery) ||
        (typeof p.category === 'string' && p.category.toLowerCase().includes(lowerQuery))
      );
    }

    // Always sort in-stock products first, pushing out-of-stock items to the bottom
    setFilteredProducts(sortInStockFirst(result));
  }, [selectedCategory, products, searchQuery, storeCategories]);

  return (
    <Layout>
      <SEO 
        title="Health Mix & Idly Podi Catalog | Mansara Foods"
        description="Explore pure traditional South Indian health mixes, sprouted urad porridge mixes & authentic idly podis from Mansara Foods Chennai. Order online."
        url="/products"
        schema={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.mansarafoods.com/" },
            { "@type": "ListItem", "position": 2, "name": "Products", "item": "https://www.mansarafoods.com/products" }
          ]
        }}
      />
      <div className="min-h-screen bg-background">
        {/* Hero Banner */}
        <PageHero
          pageKey="products"
          contentPlacement="top"
          overlayClassName="bg-gradient-to-b from-black/70 via-black/25 to-transparent"
          className="w-full aspect-[5/4] md:aspect-[2/1] lg:aspect-[12/5] max-h-[660px] pt-5 sm:pt-7 md:pt-8 lg:pt-10 pb-6 flex items-start"
        />

        {/* Promotional Banners */}
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 max-w-[1400px] mx-auto mt-8">
          {items.map((banner) => (
            <div key={banner.id} className="relative rounded-2xl overflow-hidden shadow-lg h-48 sm:h-64 cursor-pointer group">
              <ProgressiveImage
                src={optimizeImage(banner.image, 1200)}
                alt={banner.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                width={1200}
                height={400}
              />
              <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-center text-center p-6 text-white">
                <h3 className="font-heading text-2xl sm:text-3xl font-bold mb-2">{banner.title}</h3>
                <p className="text-lg opacity-90">{banner.subtitle}</p>
                {banner.link && (
                  <a href={banner.link} className="mt-4 inline-block bg-white text-primary px-6 py-2 rounded-full font-semibold text-sm hover:bg-gray-100 transition-colors">
                    Shop Now
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Products Grid */}
        <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 max-w-[1400px] mx-auto py-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="md:w-64 flex-shrink-0">
              <div className="bg-card rounded-xl p-6 shadow-sm sticky top-24 border border-border/50">
                <h3 className="font-semibold mb-4 text-foreground">
                  Categories
                </h3>
                <div className="space-y-2">
                  {displayCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.value)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${selectedCategory === category.value
                        ? 'font-semibold bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                        }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              <p className="text-gray-600 mb-6">
                Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
              </p>

              {filteredProducts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">No products found in this category</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Products;