export interface HeroSlide {
    id: string;
    image: string;
    mobileImage?: string;
    title: string;
    subtitle: string;
    ctaText?: string;
    ctaLink?: string;
    alignment?: 'left' | 'center' | 'right';
}

export interface PageHero {
    image: string;
    mobileImage?: string;
    title: string;
    subtitle: string;
    alignment?: 'left' | 'center' | 'right';
}

export interface HeroConfig {
    home: HeroSlide[];
    newArrivals: PageHero;
    offers: PageHero;
    combos: PageHero;
    products: PageHero;
    about: PageHero;
    contact: PageHero;
    cart: PageHero;
    blog: PageHero;
    press: PageHero;
    careers: PageHero;
    homeSettings: {
        interval: number;
    };
}

export const heroConfig: HeroConfig = {
    home: [
        {
            id: '1',
            image: '/hero-desktop.png',
            mobileImage: '/hero-mobile.png',
            title: 'Traditional Health Mixes & Porridge Mixes from Chennai',
            subtitle: 'Nourish from Within with Pure Natural Ingredients',
            ctaText: 'Shop Now',
            ctaLink: '/products'
        },
        {
            id: '2',
            image: '/hero-desktop-2.png',
            mobileImage: '/hero-desktop.png',
            title: 'Authentic South Indian Porridge & Idly Podi Mixes',
            subtitle: 'Handcrafted Heritage Recipes Delivered Worldwide',
            ctaText: 'View Combos',
            ctaLink: '/combos'
        },
        {
            id: '3',
            image: '/hero-porridge-desktop.png',
            mobileImage: '/hero-porridge-mobile.png',
            title: 'Wholesome Traditional Porridge Mixes',
            subtitle: 'Urad Dal, Black Rice & Ancient Millet Blends for Everyday Energy',
            ctaText: 'Shop Porridge Mixes',
            ctaLink: '/products?category=urad-porridge-mix',
            alignment: 'left'
        }
    ],
    newArrivals: {
        image: '/hero-new-arrivals.png',
        title: 'New Launch: Ragi Choco Malt',
        subtitle: 'The perfect blend of tradition and taste. Nutritious Ragi meets premium Cocoa.'
    },
    offers: {
        image: '/hero-womens-day-offer-final.png',
        title: '',
        subtitle: ''
    },
    combos: {
        image: '/hero-combos-final.png',
        title: 'Perfect Pairings',
        subtitle: 'Curated combinations for the ultimate taste experience. Save more with our value packs!'
    },
    products: {
        image: '/hero-products.png',
        mobileImage: '/hero-products-mobile.png',
        title: 'Our Clean Range',
        subtitle: 'Pure, wholesome, and made for your well-being.'
    },
    about: {
        image: '/hero-about.png',
        mobileImage: '/hero-about-mobile.png',
        title: 'Our Tradition of Wellness',
        subtitle: 'Handcrafted with care, rooted in heritage.'
    },
    contact: {
        image: 'https://images.unsplash.com/photo-1516387938699-a93567ec168e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80',
        title: 'Contact Us',
        subtitle: "We'd love to hear from you. Whether you have a question about our products, feedback to share, or would like to collaborate with us."
    },
    cart: {
        image: '/hero-cart.jpg',
        title: 'Your Cart',
        subtitle: 'Review your selection of wholesome goodness.'
    },
    blog: {
        image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80',
        title: 'Latest Insights',
        subtitle: 'Stories, recipes, and wellness tips from Mansara.'
    },
    press: {
        image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80',
        title: 'Newsroom',
        subtitle: 'Latest updates and announcements from Mansara Foods.'
    },
    careers: {
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80',
        title: 'Join Our Team',
        subtitle: 'Build the future of healthy food with us.'
    },
    homeSettings: {
        interval: 5000
    }
};
