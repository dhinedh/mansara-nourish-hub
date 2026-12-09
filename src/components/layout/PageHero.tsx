import React from 'react';
import { useHeroContent, HeroConfig } from '@/hooks/useHeroContent';
import ProgressiveImage from '@/components/ui/ProgressiveImage';

interface PageHeroProps {
    pageKey: keyof Omit<HeroConfig, 'home' | 'homeSettings'>;
    children?: React.ReactNode;
    className?: string;
    contentPlacement?: 'center' | 'top';
    overlayClassName?: string;
}

const PageHero: React.FC<PageHeroProps> = ({
    pageKey,
    children,
    className = "py-16 md:py-24",
    contentPlacement = 'center',
    overlayClassName = 'bg-black/20',
}) => {
    const { heroConfig } = useHeroContent();
    const content = heroConfig[pageKey];

    if (!content) return null;

    const imagePositionClass = contentPlacement === 'top' ? 'object-bottom' : '';
    const headingClass = contentPlacement === 'top'
        ? 'font-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-1.5 sm:mb-2 tracking-tight drop-shadow-md'
        : 'font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight';
    const subtitleClass = contentPlacement === 'top'
        ? 'text-zinc-100 text-xs sm:text-base md:text-lg max-w-2xl leading-snug sm:leading-relaxed font-medium drop-shadow'
        : 'text-zinc-200 text-lg max-w-2xl leading-relaxed font-medium';

    return (
        <section className={`relative overflow-hidden ${className}`}>
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                {content.mobileImage ? (
                    <>
                        <ProgressiveImage
                            src={content.image}
                            alt={content.title || 'Page Hero'}
                            loading="eager"
                            fetchpriority="high"
                            className={`hidden md:block w-full h-full object-cover ${imagePositionClass}`}
                        />
                        <ProgressiveImage
                            src={content.mobileImage}
                            alt={content.title || 'Page Hero'}
                            loading="eager"
                            fetchpriority="high"
                            className={`block md:hidden w-full h-full object-cover ${imagePositionClass}`}
                        />
                    </>
                ) : (
                    <ProgressiveImage
                        src={content.image}
                        alt={content.title || 'Page Hero'}
                        loading="eager"
                        fetchpriority="high"
                        className={`w-full h-full object-cover ${imagePositionClass}`}
                    />
                )}
                {/* Overlay for readability */}
                <div className={`absolute inset-0 ${overlayClassName}`} />
            </div>

            {/* Content */}
            <div className={`w-full px-4 sm:px-6 lg:px-12 xl:px-16 max-w-[1400px] mx-auto relative z-10 flex flex-col ${content.alignment === 'left' ? 'items-start text-left' : content.alignment === 'right' ? 'items-end text-right' : 'items-center text-center'}`}>
                <div className="animate-fade-in-up">
                    {children}

                    {content.title && (
                        <h1 className={headingClass}>
                            {content.title}
                        </h1>
                    )}
                    {content.subtitle && (
                        <p className={subtitleClass}>
                            {content.subtitle}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
};

export default PageHero;
