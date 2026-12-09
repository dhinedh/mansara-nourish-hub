import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Zap } from 'lucide-react';
import { Combo } from '@/context/StoreContext';
import { useStore } from '@/context/StoreContext';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import ProgressiveImage from '@/components/ui/ProgressiveImage';
import { optimizeImage } from '@/lib/utils';

interface ComboCardProps {
  combo: Combo;
}

const ComboCard: React.FC<ComboCardProps> = ({ combo }) => {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { getProduct } = useStore();
  const navigate = useNavigate();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(combo as any, 'combo');
    toast({
      title: "Combo added to cart!",
      description: `${combo.name} has been added to your cart.`,
    });
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(combo as any, 'combo');
    navigate('/checkout');
  };

  const savings = combo.originalPrice - combo.comboPrice;
  const productNames = (combo.products || []).map(id => getProduct(id)?.name).filter(Boolean);
  const imageUrl = optimizeImage(combo.image, 500);
  const hasDetailPage = Boolean(combo.slug && getProduct(combo.slug));

  const imageContent = (
    <>
      <ProgressiveImage
        src={imageUrl}
        alt={`${combo.name} - Mansara Foods Combo Pack`}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        loading="lazy"
        width={500}
        height={375}
      />

      {/* Savings Badge */}
      <div className="absolute top-3 right-3">
        <span className="bg-accent text-accent-foreground text-sm font-bold px-4 py-2 rounded-full">
          Save ₹{savings}
        </span>
      </div>
    </>
  );

  return (
    <div className="bg-card rounded-xl overflow-hidden shadow-card hover:shadow-hover transition-all duration-300 transform hover:-translate-y-1">
      {/* Image Container */}
      {hasDetailPage ? (
        <Link to={`/product/${combo.slug}`} className="block relative aspect-[4/3] bg-secondary overflow-hidden group">
          {imageContent}
        </Link>
      ) : (
        <div className="block relative aspect-[4/3] bg-secondary overflow-hidden group">
          {imageContent}
        </div>
      )}

      {/* Content */}
      <div className="p-5">
        {hasDetailPage ? (
          <Link to={`/product/${combo.slug}`}>
            <h3 className="font-heading font-bold text-foreground text-lg mb-2 hover:text-primary transition-colors">
              {combo.name}
            </h3>
          </Link>
        ) : (
          <h3 className="font-heading font-bold text-foreground text-lg mb-2">
            {combo.name}
          </h3>
        )}

        <p className="text-muted-foreground text-sm mb-3">
          {combo.description}
        </p>

        {/* Included Products */}
        <div className="mb-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Includes:</p>
          <ul className="text-sm text-foreground space-y-1">
            {productNames.map((name, index) => (
              <li key={index} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                {name}
              </li>
            ))}
          </ul>
        </div>

        {/* Price */}
        <div className="flex items-center gap-3 mb-4">
          <span className="font-heading font-bold text-primary text-2xl">₹{combo.comboPrice}</span>
          <span className="text-muted-foreground line-through">₹{combo.originalPrice}</span>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            size="lg"
            className="w-full border-primary text-primary hover:bg-primary hover:text-white"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-5 w-5 mr-2" />
            Add to Cart
          </Button>

          <Button
            variant="default"
            size="lg"
            className="w-full bg-black hover:bg-slate-800 text-white"
            onClick={handleBuyNow}
          >
            <Zap className="h-5 w-5 mr-2" />
            Buy Now
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ComboCard;
