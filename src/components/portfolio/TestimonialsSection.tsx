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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { API } from '@/lib/api-config';
import { Star, Quote, PenLine, Loader2, CheckCircle2, ChevronDown, ChevronUp, MessageSquarePlus } from 'lucide-react';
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
    <div className="glass-card rounded-2xl p-4 sm:p-6 h-full flex flex-col relative overflow-hidden">
      {/* Quote Mark */}
      <div className="absolute top-3 right-4 opacity-10">
        <Quote className="w-16 h-16 dark:text-violet-400 text-violet-600" />
      </div>

      {/* Quote Mark Top */}
      <Quote className="w-6 h-6 sm:w-8 sm:h-8 dark:text-violet-400/60 text-violet-600/60 mb-3 shrink-0" />

      {/* Content */}
      <p className="text-foreground/80 italic text-xs sm:text-sm leading-relaxed mb-4 sm:mb-6 flex-1 line-clamp-4 sm:line-clamp-5">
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
            {testimonial.role}{testimonial.company ? ` at ${testimonial.company}` : ''}
          </p>
        </div>
      </div>
    </div>
  );
}

interface ReviewFormData {
  name: string;
  rating: number;
  content: string;
}

function StarRatingInput({ value, onChange }: { value: number; onChange: (rating: number) => void }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <button
          key={i}
          type="button"
          className="p-0.5 transition-transform hover:scale-110 focus:outline-none focus:ring-0"
          onMouseEnter={() => setHovered(i + 1)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(i + 1)}
          aria-label={`Rate ${i + 1} star${i > 0 ? 's' : ''}`}
        >
          <Star
            className={`w-7 h-7 transition-colors ${
              i < (hovered || value)
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-foreground/20'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  const portfolioData = usePortfolio();
  const testimonials = portfolioData?.testimonials || fallbackTestimonials;
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  // Review form state
  const [formOpen, setFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<ReviewFormData>({
    name: '',
    rating: 0,
    content: '',
  });

  const { toast } = useToast();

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

  const handleFormChange = (field: keyof ReviewFormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      rating: 0,
      content: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.content.trim()) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in your name and review.',
        variant: 'destructive',
      });
      return;
    }

    if (formData.rating === 0) {
      toast({
        title: 'Rating Required',
        description: 'Please select a star rating for your review.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(API.TESTIMONIALS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          role: 'Visitor',
          company: '',
          rating: formData.rating,
          content: formData.content.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit review');
      }

      toast({
        title: 'Review Submitted!',
        description: 'Thank you for your feedback! Your review is pending approval and will appear once approved.',
      });

      resetForm();
      setFormOpen(false);

      // Refresh portfolio data
      if (portfolioData?.refresh) {
        portfolioData.refresh();
      }
    } catch (error) {
      toast({
        title: 'Submission Failed',
        description: error instanceof Error ? error.message : 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section-padding relative bg-background dark:bg-black">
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

        {/* Carousel or Empty State */}
        <div className="relative px-2 sm:px-4 md:px-12">
          {testimonials && testimonials.length > 0 ? (
            <>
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
                    <CarouselItem key={testimonial.id} className="pl-4 basis-full sm:basis-1/2 lg:basis-1/3">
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
            </>
          ) : (
            <div className="text-center py-16 glass-card rounded-2xl mx-auto max-w-2xl">
              <MessageSquarePlus className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground text-lg mb-2">No reviews yet.</p>
              <p className="text-sm text-muted-foreground/70">Be the first to share your experience!</p>
            </div>
          )}
        </div>

        {/* Write a Review - Collapsible Form */}
        <div className="mt-12 max-w-2xl mx-auto">
          {/* Toggle Button */}
          <Button
            variant="outline"
            onClick={() => setFormOpen(!formOpen)}
            className="w-full sm:w-auto mx-auto flex items-center gap-2 border-violet-500/30 bg-violet-500/5 text-violet-700 dark:text-violet-300 hover:bg-violet-500/15 hover:border-violet-500/50 transition-all duration-300"
          >
            <MessageSquarePlus className="w-4 h-4" />
            Write a Review
            {formOpen ? (
              <ChevronUp className="w-4 h-4 ml-1" />
            ) : (
              <ChevronDown className="w-4 h-4 ml-1" />
            )}
          </Button>

          {/* Collapsible Form */}
          <div
            className={`overflow-hidden transition-all duration-500 ease-in-out ${
              formOpen ? 'max-h-[600px] opacity-100 mt-6' : 'max-h-0 opacity-0'
            }`}
          >
            <form
              onSubmit={handleSubmit}
              className="glass-card rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center gap-2 mb-2">
                <PenLine className="w-5 h-5 dark:text-violet-400 text-violet-600" />
                <h3 className="text-foreground font-semibold text-base">Share Your Experience</h3>
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="review-name" className="text-sm font-medium">
                  Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="review-name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  disabled={isSubmitting}
                  className="bg-background/50"
                />
              </div>

              {/* Rating */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Rating <span className="text-red-500">*</span>
                </Label>
                <StarRatingInput
                  value={formData.rating}
                  onChange={(rating) => handleFormChange('rating', rating)}
                />
              </div>

              {/* Review */}
              <div className="space-y-2">
                <Label htmlFor="review-content" className="text-sm font-medium">
                  Review <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="review-content"
                  placeholder="Share your experience..."
                  value={formData.content}
                  onChange={(e) => handleFormChange('content', e.target.value)}
                  disabled={isSubmitting}
                  rows={4}
                  className="resize-none bg-background/50"
                />
              </div>

              {/* Submit + Cancel */}
              <div className="flex items-center gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 text-white shadow-lg shadow-violet-500/20"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Submit Review
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    resetForm();
                    setFormOpen(false);
                  }}
                  disabled={isSubmitting}
                  className="text-muted-foreground"
                >
                  Cancel
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                Reviews are subject to approval before being displayed publicly.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
