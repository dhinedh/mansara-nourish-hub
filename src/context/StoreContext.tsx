import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchProducts, fetchCombos, getCategories } from '@/lib/api';
import {
    products as staticProducts,
    categories as staticCategories,
    combos as staticCombos
} from '@/data/products';
import { fallbackProducts } from '@/data/fallbackProducts';
import { demoCombos } from '@/data/demoCombos';

import { sortInStockFirst } from '@/lib/utils';

// ========================================
// REFACTORED STORE CONTEXT - API FIRST
// ========================================

export interface Product {
    id: string;
    _id?: string;
    slug: string;
    name: string;
    category: string;
    categoryId?: string;
    price: number;
    offerPrice?: number;
    originalPrice?: number;
    image?: string;
    images?: string[];
    video?: string;
    description?: string;
    ingredients?: string;
    howToUse?: string;
    storage?: string;
    weight?: string;
    isOffer: boolean;
    offerNotice?: string;
    isNewArrival: boolean;
    isFeatured: boolean;
    isActive?: boolean;
    stock?: number;
    highlights?: string[];
    nutrition?: string;
    compliance?: string;
    sub_category?: string;
    short_description?: string;
    rating?: number;
    numReviews?: number;
    variants?: {
        weight: string;
        price: number;
        offerPrice?: number;
        originalPrice?: number;
        stock?: number;
        sku?: string;
    }[];
}

export interface Combo {
    id: string;
    slug: string;
    name: string;
    products?: string[];
    originalPrice: number;
    comboPrice: number;
    image: string;
    images?: string[];
    description: string;
    isActive?: boolean;
    stock?: number;
}

export interface Category {
    id: string;
    _id?: string;
    name: string;
    value: string;
    slug: string;
}

interface StoreContextType {
    products: Product[];
    combos: Combo[];
    categories: Category[];
    isLoading: boolean;
    error: string | null;

    addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
    updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
    deleteProduct: (id: string) => Promise<void>;
    getProduct: (id: string) => Product | undefined;

    addCombo: (combo: Omit<Combo, 'id'>) => Promise<void>;
    updateCombo: (id: string, updates: Partial<Combo>) => Promise<void>;
    deleteCombo: (id: string) => Promise<void>;

    addCategory: (name: string) => void;
    refetch: () => Promise<void>;
    getCategoryIdBySlug: (slug: string) => string | undefined;
    updateLocalStock: (id: string, newStock: number) => void;
    getCombo: (id: string) => Combo | undefined;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// ========================================
// HELPER FUNCTIONS
// ========================================

const normalizeId = (item: any) => ({
    ...item,
    id: item.id || item._id
});

const normalizeCategory = (item: any) => {
    const safeName = (item.name || '').toLowerCase();
    return {
        ...item,
        id: item.id || item._id,
        value: item.slug || item.value || safeName,
        slug: item.slug || item.value || safeName
    };
};

const normalizeProductPrice = (p: any, fallbackMrp?: number) => {
    const price = p.price || 0;
    const offerPrice = p.offerPrice;
    const defaultMrp = fallbackMrp || (price > 100 ? 165 : 75);
    const originalPrice = p.originalPrice || defaultMrp;

    const mrp = originalPrice || (offerPrice && offerPrice < price ? price : price);
    const selling = offerPrice || price;

    return {
        ...p,
        price: selling,
        offerPrice: selling < mrp ? selling : undefined,
        originalPrice: mrp
    };
};

const normalizeProductForStore = (p: any) => ({
    ...normalizeProductPrice(p, p.originalPrice),
    variants: Array.isArray(p.variants)
        ? p.variants.map((v: any) => normalizeProductPrice(v, v.originalPrice || p.originalPrice))
        : []
});

const extractArray = (data: any, key: string): any[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data[key] && Array.isArray(data[key])) return data[key];
    const possibleKeys = [key, `${key}s`, 'data', 'items'];
    for (const k of possibleKeys) {
        if (data[k] && Array.isArray(data[k])) return data[k];
    }
    return [];
};

const getToken = () => localStorage.getItem('mansara-token') || '';

const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';
const CACHE_KEY = IS_DEMO_MODE ? 'mansara-demo-store-cache-v4' : 'mansara-store-cache-v18'; // Demo cache isolated from production cache

// ========================================
// STORE PROVIDER
// ========================================

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [products, setProducts] = useState<Product[]>(
        sortInStockFirst((fallbackProducts as any[]).map(normalizeProductForStore))
    );
    const [combos, setCombos] = useState<Combo[]>((IS_DEMO_MODE ? demoCombos : staticCombos) as any);
    const [categories, setCategories] = useState<Category[]>(staticCategories as any);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Initial load from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(CACHE_KEY);
        if (saved) {
            try {
                const { products: p, combos: c, categories: cat } = JSON.parse(saved);
                if (p && p.length > 0) setProducts(sortInStockFirst(p));
                if (c && c.length > 0) setCombos(c);
                if (cat && cat.length > 0) setCategories(cat);
                setIsLoading(false);
            } catch (e) {
                console.error('[Store] Failed to load cache:', e);
            }
        }
    }, []);

    const fetchData = useCallback(async (forceRefresh = false) => {
        if (products.length === 0) setIsLoading(true);
        setError(null);

        try {
            console.log('[Store] Fetching fresh data...');
            const [productsData, combosData, categoriesData] = await Promise.all([
                fetchProducts(forceRefresh),
                fetchCombos(forceRefresh),
                getCategories(forceRefresh)
            ]);

            const baseApiProducts = extractArray(productsData, 'products').map(normalizeId);
            const demoCrmProducts = (IS_DEMO_MODE && Array.isArray((productsData as any)?.demoCrmProducts))
                ? (productsData as any).demoCrmProducts.map(normalizeId)
                : [];

            const normalizeNameKey = (rawName: any) =>
                String(rawName || '')
                    .replace(/Nutriminix/gi, 'NutriMix')
                    .replace(/^Rice Podi Mix$/i, 'Home Style Paruppu Podi')
                    .trim()
                    .toLowerCase();

            let apiProducts = [...baseApiProducts];
            if (IS_DEMO_MODE && demoCrmProducts.length > 0) {
                demoCrmProducts.forEach((crmP: any) => {
                    const crmSlug = String(crmP.slug || '').toLowerCase();
                    const crmName = normalizeNameKey(crmP.name);
                    const matchIdx = apiProducts.findIndex((p: any) => {
                        const pSlug = String(p.slug || '').toLowerCase();
                        const pName = normalizeNameKey(p.name);
                        return (
                            (crmP.id && (p.id === crmP.id || p._id === crmP.id)) ||
                            (crmSlug && pSlug && (pSlug === crmSlug || pSlug === crmSlug.replace(/-250g$/, '') || `${pSlug}-250g` === crmSlug)) ||
                            (crmName && pName && pName === crmName)
                        );
                    });
                    if (matchIdx >= 0) {
                        const existing = apiProducts[matchIdx];
                        const hasCrmUploadedImage = typeof crmP.image === 'string' && crmP.image.includes('/uploads/');
                        apiProducts[matchIdx] = {
                            ...existing,
                            category: crmP.category || existing.category,
                            categoryId: crmP.categoryId || existing.categoryId,
                            categoryName: crmP.categoryName || existing.categoryName,
                            stock: typeof crmP.stock === 'number' ? crmP.stock : existing.stock,
                            isActive: crmP.isActive !== false,
                            image: hasCrmUploadedImage ? crmP.image : (existing.image || crmP.image),
                            images: hasCrmUploadedImage
                                ? [crmP.image, ...((Array.isArray(existing.images) ? existing.images : []).filter((u: string) => u !== crmP.image))]
                                : existing.images
                        };
                    } else {
                        apiProducts.push(crmP);
                    }
                });
            }

            const apiCombos = extractArray(combosData, 'combos').map(normalizeId);
            const apiCategories = extractArray(categoriesData, 'categories').map(normalizeCategory);
            const allCrmCategories = (IS_DEMO_MODE && Array.isArray((categoriesData as any)?.allCategories))
                ? (categoriesData as any).allCategories.map(normalizeCategory)
                : [];

            // Collect inactive category & product keys from Demo CRM so deactivated items stay hidden
            const inactiveCategoryKeys = new Set<string>();
            if (IS_DEMO_MODE) {
                const rawInactiveCats = Array.isArray((productsData as any)?.inactiveCategoryKeys)
                    ? (productsData as any).inactiveCategoryKeys
                    : [];
                rawInactiveCats.forEach((k: any) => {
                    if (k) inactiveCategoryKeys.add(String(k).trim().toLowerCase());
                });
                allCrmCategories
                    .filter((c: any) => c.isActive === false)
                    .forEach((c: any) => {
                        if (c.id) inactiveCategoryKeys.add(String(c.id).trim().toLowerCase());
                        if (c._id) inactiveCategoryKeys.add(String(c._id).trim().toLowerCase());
                        if (c.slug) inactiveCategoryKeys.add(String(c.slug).trim().toLowerCase());
                        if (c.value) inactiveCategoryKeys.add(String(c.value).trim().toLowerCase());
                        if (c.name) inactiveCategoryKeys.add(String(c.name).trim().toLowerCase());
                    });
            }

            const inactiveProductKeys = new Set<string>(
                IS_DEMO_MODE && Array.isArray((productsData as any)?.inactiveProductKeys)
                    ? (productsData as any).inactiveProductKeys.map((k: any) => String(k).trim().toLowerCase())
                    : []
            );

            // 1. Categories Merge (respecting Demo CRM Active/Inactive state)
            let mergedCategories: any[] = [...staticCategories];
            apiCategories.forEach(apiCat => {
                const index = mergedCategories.findIndex(c =>
                    c.slug === apiCat.slug ||
                    c.id === apiCat.id ||
                    (c.name && apiCat.name && c.name.trim().toLowerCase() === apiCat.name.trim().toLowerCase())
                );
                if (index >= 0) {
                    mergedCategories[index] = { ...mergedCategories[index], ...apiCat };
                } else {
                    mergedCategories.push(apiCat);
                }
            });
            if (IS_DEMO_MODE && inactiveCategoryKeys.size > 0) {
                staticCategories.forEach((sc: any) => {
                    const keys = [sc.id, sc._id, sc.slug, sc.value, sc.name]
                        .filter(Boolean)
                        .map((v: any) => String(v).trim().toLowerCase());
                    if (keys.some(k => inactiveCategoryKeys.has(k))) {
                        keys.forEach(k => inactiveCategoryKeys.add(k));
                    }
                });
                mergedCategories = mergedCategories.filter((c: any) => {
                    const keys = [c.id, c._id, c.slug, c.value, c.name]
                        .filter(Boolean)
                        .map((v: any) => String(v).trim().toLowerCase());
                    return !keys.some(k => inactiveCategoryKeys.has(k));
                });
            }

            // 2. Products Merge (API First, but clean local descriptions, images & names take priority over generic/empty DB fallbacks)
            const resolvedProducts = apiProducts.map(apiP => {
                const apiSlug = typeof apiP.slug === 'string' ? apiP.slug : '';
                const staticP = staticProducts.find(p =>
                    (apiSlug && (
                        p.slug === apiSlug ||
                        p.slug === apiSlug.replace(/-250g$/, '') ||
                        `${p.slug}-250g` === apiSlug
                    )) ||
                    (p.id && p.id === apiP.id) ||
                    (p._id && p._id === apiP._id)
                );

                const cleanStaticP: any = staticP ? { ...staticP } : {};
                delete cleanStaticP.price;
                delete cleanStaticP.offerPrice;
                delete cleanStaticP.originalPrice;

                // Ensure non-empty arrays and strings don't get erased by blank or partial API values
                // If static fallback has full gallery (5+ angles), give it priority over incomplete API/DB 3-image fallbacks
                let safeImages = (IS_DEMO_MODE && Array.isArray(cleanStaticP.images) && cleanStaticP.images.some((u: string) => u.includes('-ambassador.') || u.includes('herbal-bathing-powder')))
                    ? cleanStaticP.images
                    : ((cleanStaticP.images && cleanStaticP.images.length >= (apiP.images?.length || 0))
                        ? cleanStaticP.images
                        : ((Array.isArray(apiP.images) && apiP.images.length > 0)
                            ? apiP.images
                            : (cleanStaticP.images || (apiP.image ? [apiP.image] : []))));

                if (Array.isArray(safeImages)) {
                    safeImages = safeImages.filter((img: string) => typeof img === 'string' && !img.includes('zoom'));
                }

                const safeDescription = (apiP.description && apiP.description.trim().length > 0 && !apiP.description.includes('Authentic South Indian health mix product prepared in Chennai using traditional slow-roasting'))
                    ? apiP.description
                    : (cleanStaticP.description || '');

                const safeIngredients = (apiP.ingredients && apiP.ingredients.trim().length > 0)
                    ? apiP.ingredients
                    : (cleanStaticP.ingredients || '');

                const safeHowToUse = (apiP.howToUse && apiP.howToUse.trim().length > 0)
                    ? apiP.howToUse
                    : (cleanStaticP.howToUse || '');

                const safeStorage = (apiP.storage && apiP.storage.trim().length > 0)
                    ? apiP.storage
                    : (cleanStaticP.storage || '');

                const safeHighlights = (Array.isArray(apiP.highlights) && apiP.highlights.length > 0)
                    ? apiP.highlights
                    : (cleanStaticP.highlights || []);

                const safeShortDesc = (apiP.short_description && apiP.short_description.trim().length > 0)
                    ? apiP.short_description
                    : (cleanStaticP.short_description || '');

                if (apiP.name === 'Rice Podi Mix') {
                    apiP.name = 'Home Style Paruppu Podi';
                }
                if (apiP.name && apiP.name.includes('Nutriminix')) {
                    apiP.name = apiP.name.replace(/Nutriminix/g, 'NutriMix');
                }

                let cleanImage = apiP.image || cleanStaticP.image || (safeImages && safeImages[0]) || '/logo.png';
                if (!Array.isArray(safeImages) || safeImages.length === 0) {
                    safeImages = [cleanImage];
                }
                const baseSlug = (apiSlug || cleanStaticP.slug || '').replace(/-250g$/, '');
                if (IS_DEMO_MODE && [
                    'urad-porridge-mix-classic',
                    'urad-porridge-mix-salt-pepper',
                    'urad-porridge-mix-millet-magic',
                    'urad-porridge-mix-premium',
                    'black-rice-delight-porridge-mix'
                ].includes(baseSlug) && cleanStaticP.image) {
                    cleanImage = cleanStaticP.image;
                } else if (apiSlug === 'millet-fusion-idly-podi' || cleanStaticP.slug === 'millet-fusion-idly-podi') {
                    cleanImage = '/products/millet-idly-podi-front.jpg';
                    safeImages = [
                        '/products/millet-idly-podi-front.jpg',
                        '/products/millet-idly-podi-ambassador.jpg',
                        '/products/millet-idly-podi-back.jpg'
                    ];
                } else if (apiSlug === 'traditional-idly-podi' || cleanStaticP.slug === 'traditional-idly-podi') {
                    cleanImage = '/products/traditional-idly-podi-front.jpg';
                    safeImages = [
                        '/products/traditional-idly-podi-front.jpg',
                        '/products/traditional-idly-podi-ambassador.jpg',
                        '/products/traditional-idly-podi-back.jpg'
                    ];
                } else if (apiSlug === 'pirandai-power' || cleanStaticP.slug === 'pirandai-power') {
                    cleanImage = '/products/rice-mix-pirandai-wide.jpg';
                    safeImages = [
                        '/products/rice-mix-pirandai-wide.jpg',
                        '/products/rice-mix-pirandai-ambassador.jpg',
                        '/products/rice-mix-pirandai-normal.jpg',
                        '/products/rice-mix-pirandai-top.jpg',
                        '/products/rice-mix-pirandai-product.jpg',
                        '/products/rice-mix-pirandai-back.jpg'
                    ];
                } else if (cleanImage.includes('MilletFusionIdlyPodi')) {
                    cleanImage = '/products/millet-idly-podi-front.jpg';
                } else if (cleanImage.includes('TraditionalIdlyPodi')) {
                    cleanImage = '/products/traditional-idly-podi-front.jpg';
                } else if (cleanImage.includes('NutriMix.PNG')) {
                    cleanImage = '/products/nutrimix-normal.jpg';
                } else if (cleanImage.includes('RagiChocoMalt.PNG')) {
                    cleanImage = '/products/ragi-choco-malt-normal.jpg';
                }

                const merged = {
                    ...cleanStaticP,
                    ...apiP,
                    ...(IS_DEMO_MODE && apiSlug === 'mansara-wellness-herbal-bathing-powder'
                        ? {
                            isActive: true,
                            isNewArrival: true,
                            stock: (typeof apiP.stock === 'number' && apiP.stock > 0) ? apiP.stock : 100,
                            price: cleanStaticP.price || 120,
                            originalPrice: cleanStaticP.originalPrice || 150,
                        }
                        : {}),
                    slug: apiSlug || cleanStaticP.slug || apiP.id || apiP._id,
                    image: cleanImage,
                    images: safeImages,
                    description: safeDescription,
                    ingredients: safeIngredients,
                    howToUse: safeHowToUse,
                    storage: safeStorage,
                    highlights: safeHighlights,
                    short_description: safeShortDesc,
                    variants: (apiP.variants && apiP.variants.length > 0 ? apiP.variants : (staticP?.variants || [])).map((v: any) =>
                        normalizeProductPrice(v, cleanStaticP.originalPrice)
                    )
                };

                return normalizeProductPrice(merged, cleanStaticP.originalPrice);
            });

            if (IS_DEMO_MODE && !resolvedProducts.some(p => p.slug === 'mansara-wellness-herbal-bathing-powder')) {
                const wellnessStatic = staticProducts.find(p => p.slug === 'mansara-wellness-herbal-bathing-powder');
                if (wellnessStatic) {
                    resolvedProducts.push(normalizeProductForStore(wellnessStatic));
                }
            }

            // Exclude deactivated products and products in inactive categories (Demo CRM sync)
            const activeResolvedProducts = IS_DEMO_MODE
                ? resolvedProducts.filter((p: any) => {
                    if (p.isActive === false) return false;
                    const pKeys = [p.id, p._id, p.slug, p.name]
                        .filter(Boolean)
                        .map((v: any) => String(v).trim().toLowerCase());
                    if (pKeys.some(k => inactiveProductKeys.has(k))) return false;

                    const catKeys = [
                        typeof p.category === 'object' ? (p.category?.id || p.category?._id || p.category?.slug || p.category?.name) : p.category,
                        p.categoryId,
                        p.categoryName
                    ]
                        .filter(Boolean)
                        .map((v: any) => String(v).trim().toLowerCase());
                    if (catKeys.some(k => inactiveCategoryKeys.has(k))) return false;
                    return true;
                })
                : resolvedProducts;

            // 3. Combos Merge
            const resolvedCombos = IS_DEMO_MODE
                ? demoCombos
                : apiCombos.map(apiC => {
                    const staticC = staticCombos.find(c => c.slug === apiC.slug);
                    return {
                        ...(staticC || {}),
                        ...apiC
                    };
                });

            const sortedProducts = sortInStockFirst(activeResolvedProducts);
            setProducts(sortedProducts);
            setCombos(resolvedCombos);
            setCategories(mergedCategories);

            // Persist
            localStorage.setItem(CACHE_KEY, JSON.stringify({
                products: sortedProducts,
                combos: resolvedCombos,
                categories: mergedCategories
            }));

            setIsLoading(false);
        } catch (err: any) {
            console.error('[Store] Fetch error:', err);
            setError(err.message);
            setIsLoading(false);
        }
    }, [products.length]);

    useEffect(() => {
        fetchData(true);
        const interval = setInterval(() => fetchData(true), 600000);
        return () => clearInterval(interval);
    }, [fetchData]);

    const getCategoryIdBySlug = useCallback((slug: string) => {
        return categories.find(c => c.slug === slug || c.value === slug)?.id;
    }, [categories]);

    const addProduct = async (productData: any) => {
        try {
            const token = getToken();
            const { createProduct } = await import('@/lib/api');

            // Convert category slug to ID if needed
            let categoryToSend = productData.category;
            if (productData.category && !productData.category.match(/^[0-9a-fA-F]{24}$/)) {
                const categoryId = getCategoryIdBySlug(productData.category);
                if (categoryId) categoryToSend = categoryId;
            }

            const dataWithId = { ...productData, category: categoryToSend };
            await createProduct(dataWithId, token);
            await fetchData(true);
        } catch (err: any) {
            console.error('[Store] Add product failed:', err);
            throw err;
        }
    };

    const updateProduct = async (id: string, updates: any) => {
        try {
            const token = getToken();
            const { updateProduct: apiUpdate } = await import('@/lib/api');

            // Convert category slug to ID if needed
            let updatesToSend = { ...updates };
            if (updates.category && !updates.category.match(/^[0-9a-fA-F]{24}$/)) {
                const categoryId = getCategoryIdBySlug(updates.category);
                if (categoryId) updatesToSend.category = categoryId;
            }

            // Optimistic update
            setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));

            await apiUpdate(id, updatesToSend, token);
            await fetchData(true);
        } catch (err: any) {
            console.error('[Store] Update product failed:', err);
            throw err;
        }
    };

    const deleteProduct = async (id: string) => {
        const token = getToken();
        setProducts(prev => prev.filter(p => p.id !== id));
        const { deleteProduct: apiDelete } = await import('@/lib/api');
        await apiDelete(id, token);
        await fetchData(true);
    };

    const getProduct = (id: string) => {
        if (!id) return undefined;
        const direct = products.find(p => p.id === id || p._id === id || p.slug === id);
        if (direct) return direct;

        const with250g = id.endsWith('-250g') ? id : `${id}-250g`;
        const without250g = id.replace(/-250g$/, '');

        const suffixMatch = products.find(p => p.slug === with250g || p.slug === without250g);
        if (suffixMatch) return suffixMatch;

        return staticProducts.find(p =>
            p.id === id ||
            p._id === id ||
            p.slug === id ||
            p.slug === with250g ||
            p.slug === without250g
        );
    };

    const addCombo = async (data: any) => {
        const token = getToken();
        const { createCombo } = await import('@/lib/api');
        await createCombo(data, token);
        await fetchData(true);
    };

    const updateCombo = async (id: string, updates: any) => {
        const token = getToken();
        const { updateCombo: apiUpdate } = await import('@/lib/api');
        await apiUpdate(id, updates, token);
        await fetchData(true);
    };

    const deleteCombo = async (id: string) => {
        const token = getToken();
        const { deleteCombo: apiDelete } = await import('@/lib/api');
        await apiDelete(id, token);
        await fetchData(true);
    };

    const getCombo = (id: string) => combos.find(c => c.id === id || c.slug === id);

    const updateLocalStock = (id: string, newStock: number) => {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: newStock } : p));
    };

    const value = {
        products,
        combos,
        categories,
        isLoading,
        error,
        addProduct,
        updateProduct,
        deleteProduct,
        getProduct,
        addCombo,
        updateCombo,
        deleteCombo,
        addCategory: (name: string) => { }, // Not implemented
        refetch: () => fetchData(true),
        getCategoryIdBySlug,
        updateLocalStock,
        getCombo
    };

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
    const context = useContext(StoreContext);
    if (!context) throw new Error('useStore must be used within a StoreProvider');
    return context;
};