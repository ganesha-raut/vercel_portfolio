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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Star, Quote, PenLine, Loader2, CheckCircle2 } from 'lucide-react';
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

interface ReviewFormData {
  name: string;
  role: string;
  company: string;
  rating: number;
  content: string;
}

function WriteReviewCard({ onClick }: { onClick: () => void }) {
  return (
    <div className="glass-card rounded-2xl p-6 h-full flex flex-col items-center justify-center cursor-pointer group transition-all duration-300 hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-500/10"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); }}
    >
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center mb-4 group-hover:from-violet-500/30 group-hover:to-cyan-500/30 transition-all duration-300">
        <PenLine className="w-6 h-6 dark:text-violet-400 text-violet-600" />
      </div>
      <h4 className="text-foreground font-semibold text-sm mb-1">Write a Review</h4>
      <p className="text-muted-foreground text-xs text-center">
        Share your experience working with me
      </p>
    </div>
  );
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
            className={`w-6 h-6 transition-colors ${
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

  // Review dialog state
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<ReviewFormData>({
    name: '',
    role: '',
    company: '',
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
      role: '',
      company: '',
      rating: 0,
      content: '',
    });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.role.trim() || !formData.content.trim()) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in all required fields (Name, Role, and Review).',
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
      const response = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          role: formData.role.trim(),
          company: formData.company.trim(),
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
        description: 'Thank you for sharing your experience. Your review has been received.',
      });

      resetForm();
      setReviewDialogOpen(false);

      // Refresh portfolio data to show the new testimonial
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
              {/* Write a Review Card */}
              <CarouselItem className="pl-4 md:basis-1/2 lg:basis-1/3">
                <div className="h-full py-2">
                  <WriteReviewCard onClick={() => setReviewDialogOpen(true)} />
                </div>
              </CarouselItem>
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

      {/* Write a Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PenLine className="w-5 h-5 dark:text-violet-400 text-violet-600" />
              Write a Review
            </DialogTitle>
            <DialogDescription>
              Share your experience working with me. Your feedback is greatly appreciated.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="review-name">
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="review-name"
                placeholder="Your full name"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            {/* Role */}
            <div className="space-y-2">
              <Label htmlFor="review-role">
                Role <span className="text-red-500">*</span>
              </Label>
              <Input
                id="review-role"
                placeholder="e.g. Product Manager, CTO, Developer"
                value={formData.role}
                onChange={(e) => handleFormChange('role', e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            {/* Company */}
            <div className="space-y-2">
              <Label htmlFor="review-company">Company (optional)</Label>
              <Input
                id="review-company"
                placeholder="Your company name"
                value={formData.company}
                onChange={(e) => handleFormChange('company', e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <Label>
                Rating <span className="text-red-500">*</span>
              </Label>
              <StarRatingInput
                value={formData.rating}
                onChange={(rating) => handleFormChange('rating', rating)}
              />
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="review-content">
                Review <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="review-content"
                placeholder="Share your experience working with me..."
                value={formData.content}
                onChange={(e) => handleFormChange('content', e.target.value)}
                disabled={isSubmitting}
                rows={4}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="secondary"
              onClick={() => {
                resetForm();
                setReviewDialogOpen(false);
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 text-white"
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
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
