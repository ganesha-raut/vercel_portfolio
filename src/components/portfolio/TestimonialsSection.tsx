'use client';

import { useCallback, useEffect, useState } from 'react';
import { testimonials as fallbackTestimonials } from '@/lib/portfolio-data';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import { Star, Quote } from 'lucide-react';
import Autoplay from 'embla-carousel-autoplay';

interface TestimonialCardProps {
  testimonial: typeof fallbackTestimonials[number];
}

function TestimonialCard({ testimonial }: TestimonialCardProps) {
  const initials = testimonial.name
    .split(' ')
    .map((n) => n[0])
    .join('');

  return (
    <div className="glass-card rounded-2xl p-6 h-full flex flex-col relative overflow-hidden">
      {/* Quote Mark */}
      <div className="absolute top-3 right-4 opacity-10">
        <Quote className="w-16 h-16 dark:text-violet-400 text-violet-300" />
      </div>

      {/* Quote Mark Top */}
      <Quote className="w-8 h-8 dark:text-violet-400/60 text-violet-600/60 mb-3 shrink-0" />

      {/* Content */}
      <p className="text-foreground/80 italic text-sm leading-relaxed mb-6 flex-1 line-clamp-5">
        &ldquo;{testimonial.content}&rdquo;
      </p>

      {/* Star Rating */}
      <div className="flex gap-1 mb-4 shrink-0">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < testimonial.rating
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-foreground/20'
            }`}
          />
        ))}
      </div>

      {/* Author */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
          {initials}
        </div>
        <div>
          <h4 className="text-foreground font-semibold text-sm">{testimonial.name}</h4>
          <p className="text-muted-foreground text-xs">
            {testimonial.role} at {testimonial.company}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const portfolioData = usePortfolio();
  const testimonials = portfolioData?.testimonials || fallbackTestimonials;
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  const onSelect = useCallback(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    setCount(api.scrollSnapList().length);
  }, [api]);

  useEffect(() => {
    if (!api) return;
    onSelect();
    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
    };
  }, [api, onSelect]);

  return (
    <section className="section-padding relative">
      <div className="container mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">What Clients Say</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Feedback from clients and collaborators I&apos;ve had the pleasure of working with
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-violet-500 to-cyan-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Carousel */}
        <div className="relative px-4 md:px-12">
          <Carousel
            setApi={setApi}
            opts={{
              align: 'start',
              loop: true,
            }}
            plugins={[
              Autoplay({
                delay: 5000,
                stopOnInteraction: true,
              }),
            ]}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {testimonials.map((testimonial) => (
                <CarouselItem key={testimonial.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                  <div className="h-full py-2">
                    <TestimonialCard testimonial={testimonial} />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>

            {/* Navigation Buttons */}
            <div className="hidden md:block">
              <CarouselPrevious className="left-0 top-1/2 -translate-y-1/2 border-border bg-foreground/5 text-foreground hover:bg-foreground/10 hover:text-foreground" />
              <CarouselNext className="right-0 top-1/2 -translate-y-1/2 border-border bg-foreground/5 text-foreground hover:bg-foreground/10 hover:text-foreground" />
            </div>
          </Carousel>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i === current
                    ? 'w-6 bg-gradient-to-r from-violet-500 to-cyan-500'
                    : 'bg-foreground/20 hover:bg-foreground/40'
                }`}
                onClick={() => api?.scrollTo(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
