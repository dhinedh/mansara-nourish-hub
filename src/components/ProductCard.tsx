import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Zap, Check } from 'lucide-react';
import { calculateUnitPrice, optimizeImage } from '@/lib/utils';
import ProgressiveImage from '@/components/ui/ProgressiveImage';
import WhatsAppBuyButton from './WhatsAppBuyButton';
import VariantSelectionModal from './VariantSelectionModal';
import { Product as DataProduct } from '@/data/products';
import { Product as StoreProduct } from '@/context/StoreContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

// Define a union type for the prop
type Product = DataProduct | StoreProduct;

interface ProductCardProps {
  product: Product;
  showBadge?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, showBadge = true }) => {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [showVariantModal, setShowVariantModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<'cart' | 'buy' | 'whatsapp' | null>(null);

  // Normalize product data common fields
  const getCleanProductImage = () => {
    if (product.slug === 'millet-fusion-idly-podi' || product.name?.toLowerCase().includes('millet fusion')) {
      return '/products/millet-idly-podi-front.jpg';
    }
    if (product.slug === 'traditional-idly-podi' || product.name?.toLowerCase().includes('traditional idly')) {
      return '/products/traditional-idly-podi-front.jpg';
    }

    // If gallery exists, prefer the first non-zoom photoshoot angle
    if (product.images && product.images.length > 0) {
      const validFirst = product.images.find(img => img && !img.includes('zoom'));
      if (validFirst) return validFirst;
    }
    const baseImg = product.image || (product as any).image_url || '';
    if (baseImg.includes('MilletFusionIdlyPodi')) {
      return '/products/millet-idly-podi-front.jpg';
    }
    if (baseImg.includes('TraditionalIdlyPodi')) {
      return '/products/traditional-idly-podi-front.jpg';
    }
    if (baseImg.includes('NutriMix.PNG')) {
      return '/products/nutrimix-normal.jpg';
    }
    if (baseImg.includes('RagiChocoMalt.PNG')) {
      return '/products/ragi-choco-malt-normal.jpg';
    }
    return baseImg;
  };

  const rawImage = getCleanProductImage();
  const imageUrl = optimizeImage(rawImage, 400);
  const cleanProductName = product.name?.replace(/Nutriminix/g, 'NutriMix') || product.name;

  const hasVariants = product.variants && product.variants.length > 0;
  const [selectedWeight, setSelectedWeight] = useState<string | null>(
    hasVariants ? product.variants![0].weight : null
  );

  // Always resolve the live variant from `product.variants` so API price updates reflect immediately
  const selectedVariant = hasVariants
    ? (product.variants!.find(v => v.weight === selectedWeight) || product.variants![0])
    : null;

  // Determine effective stock
  const stock = selectedVariant ? selectedVariant.stock : product.stock;

  const basePrice = selectedVariant ? selectedVariant.price : product.price;
  const baseOriginalPrice = selectedVariant ? (selectedVariant as any).originalPrice : (product as any).originalPrice;

  const displayPrice = basePrice;
  const mrp = baseOriginalPrice;
  const hasDiscount = !!(mrp && mrp > displayPrice);

  // Calculate discount percentage
  let maxDiscountPercent = 0;
  if (hasDiscount) {
    maxDiscountPercent = Math.round(((mrp - displayPrice) / mrp) * 100);
  }

  // Check all variants for deeper discounts (for badge display)
  if (product.variants && product.variants.length > 0) {
    product.variants.forEach(v => {
      const vSelling = v.price;
      const vMrp = (v as any).originalPrice;

      if (vMrp && vMrp > vSelling) {
        const discount = Math.round(((vMrp - vSelling) / vMrp) * 100);
        if (discount > maxDiscountPercent) {
          maxDiscountPercent = discount;
        }
      }
    });
  }

  const isNewArrival = product.isNewArrival;
  const showDiscountBadge = maxDiscountPercent > 0 || product.isOffer;

  const performAddToCart = async (variant = selectedVariant) => {
    if (stock === 0) {
      toast({
        title: "Out of stock",
        description: `${product.name} is currently out of stock.`,
        variant: "destructive",
      });
      return;
    }

    setAdding(true);
    try {
      const cartItemStruture = {
        ...product,
        image: imageUrl,
        price: variant ? variant.price : product.price,
        originalPrice: variant ? (variant as any).originalPrice : (product as any).originalPrice,
        weight: variant ? variant.weight : product.weight,
        variant: variant ? { weight: variant.weight } : undefined
      };

      addToCart(cartItemStruture as any, 'product');

      toast({
        title: "Added to cart!",
        description: `${product.name} (${variant ? variant.weight : product.weight}) added.`,
      });
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Error",
        description: "Failed to add product to cart.",
        variant: "destructive",
      });
    }
    setAdding(false);
  };

  const performBuyNow = async (variant = selectedVariant) => {
    if (stock === 0) return;

    const cartItemStruture = {
      ...product,
      image: imageUrl,
      price: variant ? variant.price : product.price,
      originalPrice: variant ? (variant as any).originalPrice : (product as any).originalPrice,
      weight: variant ? variant.weight : product.weight,
      variant: variant ? { weight: variant.weight } : undefined
    };

    addToCart(cartItemStruture as any, 'product');
    navigate('/checkout');
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasVariants) {
      setPendingAction('cart');
      setShowVariantModal(true);
    } else {
      performAddToCart();
    }
  };

  const handleBuyNowClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasVariants) {
      setPendingAction('buy');
      setShowVariantModal(true);
    } else {
      performBuyNow();
    }
  };

  const weightVarieties = product.variants && product.variants.length > 0
    ? product.variants.map(v => v.weight).join(', ')
    : product.weight;

  const productDetailSlug = product.slug?.endsWith('-250g')
    ? product.slug.replace(/-250g$/, '')
    : (product.slug || product.id || (product as any)._id);

  return (
    <div className="group bg-card rounded-xl overflow-hidden shadow-card hover:shadow-hover transition-all duration-300 border border-transparent hover:border-black/5 flex flex-col h-full">
      <Link
        to={`/product/${productDetailSlug}`}
        className="relative overflow-hidden aspect-square block"
      >
        <ProgressiveImage
          src={imageUrl}
          alt={`${cleanProductName} ${product.weight ? product.weight + ' pack' : ''} - Mansara Foods`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          placeholder="/placeholder.svg"
          loading="lazy"
          width={400}
          height={400}
        />
        {showBadge && (
          <>
            {isNewArrival && (
              <span
                className="absolute top-4 right-4 px-3 py-1 text-xs font-bold text-white rounded-full shadow-sm"
                style={{ backgroundColor: '#E91E63' }}
              >
                NEW
              </span>
            )}
            {showDiscountBadge && (
              <span
                className="absolute top-4 left-4 px-3 py-1 text-xs font-bold rounded-full shadow-sm"
                style={{ backgroundColor: '#FDB913', color: '#1a1a1a' }}
              >
                {maxDiscountPercent}% OFF
              </span>
            )}
          </>
        )}
        {stock === 0 && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="text-white font-bold text-lg tracking-wider">OUT OF STOCK</span>
          </div>
        )}
      </Link>

      <div className="p-5 flex flex-col flex-grow">
        <Link to={`/product/${productDetailSlug}`}>
          <h3 className="font-heading font-semibold text-lg mb-2 truncate text-foreground group-hover:text-primary transition-colors" title={cleanProductName}>
            {cleanProductName}
          </h3>
        </Link>
        
        {(product.short_description || product.description) && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {product.short_description || product.description}
          </p>
        )}

        <div className="mt-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-foreground">
                  ₹{displayPrice.toFixed(0)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through decoration-red-400/50">
                    ₹{mrp.toFixed(0)}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-medium mt-1">
                {hasVariants ? `Available in: ${weightVarieties}` : product.weight}
              </p>
              {product.offerNotice && (
                <p className="mt-2 px-2.5 py-1.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-medium leading-snug">
                  📦 {product.offerNotice}
                </p>
              )}
            </div>
            <button
              onClick={handleAddToCartClick}
              disabled={adding || stock === 0}
              className="p-3 rounded-xl transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground hover:scale-110 active:scale-95 btn-shine relative overflow-hidden group/btn"
              style={{
                backgroundColor: stock === 0 ? '#ccc' : '#FDB913',
                boxShadow: stock === 0 ? 'none' : '0 4px 15px -3px rgba(253, 185, 19, 0.4)'
              }}
              title={stock === 0 ? 'Out of stock' : 'Add to cart'}
            >
              <ShoppingCart className="w-5 h-5 text-black" />
            </button>
          </div>
          
          <button
            onClick={handleBuyNowClick}
            disabled={stock === 0}
            className="w-full py-2.5 px-4 bg-black text-white rounded-lg font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed uppercase text-xs tracking-wider"
          >
            <Zap size={16} className="fill-current" />
            Buy Now
          </button>
          
          {stock > 0 && (
            <WhatsAppBuyButton
              product={product}
              variant={selectedVariant}
              className="w-full mt-2"
              onClick={hasVariants ? (e) => {
                e.preventDefault();
                e.stopPropagation();
                setPendingAction('whatsapp');
                setShowVariantModal(true);
              } : undefined}
            />
          )}
          
          {stock > 0 && stock < 10 && (
            <p className="text-xs text-orange-600 font-medium mt-3 text-center">Only {stock} left!</p>
          )}
        </div>
      </div>

      <VariantSelectionModal
        isOpen={showVariantModal}
        onOpenChange={setShowVariantModal}
        product={product}
        actionType={pendingAction}
        onConfirm={(variant) => {
          setSelectedWeight(variant?.weight || null);
          if (pendingAction === 'cart') performAddToCart(variant);
          if (pendingAction === 'buy') performBuyNow(variant);
        }}
      />
    </div>
  );
};

export default ProductCard;