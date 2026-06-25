'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Star, Eye, Heart, Github, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface ProjectInteractiveDetailsProps {
  project: {
    id: string;
    title: string;
    description: string;
    category: string;
    image: string;
    images: string;
    githubUrl: string;
    liveUrl: string;
    views: number;
    likes: number;
    featured: boolean;
  };
  allImages: string[];
}

export function ProjectInteractiveDetails({ project, allImages }: ProjectInteractiveDetailsProps) {
  const [activeImage, setActiveImage] = useState(project.image);
  const [likesCount, setLikesCount] = useState(project.likes);
  const [hasLiked, setHasLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check local storage to see if user has already liked this project
    const likedProjects = localStorage.getItem('liked_projects');
    if (likedProjects) {
      try {
        const parsed = JSON.parse(likedProjects) as string[];
        if (parsed.includes(project.id)) {
          setHasLiked(true);
        }
      } catch (e) {
        console.error('Error parsing liked projects', e);
      }
    }
  }, [project.id]);

  const handleLike = async () => {
    if (hasLiked) {
      toast({
        title: 'Already Liked',
        description: 'You have already liked this project!',
        variant: 'default',
      });
      return;
    }

    if (isLiking) return;

    setIsLiking(true);
    try {
      const res = await fetch(`/api/projects/${project.id}/like`, {
        method: 'POST',
      });

      if (!res.ok) {
        throw new Error('Failed to like project');
      }

      const data = await res.json() as { likes: number };
      setLikesCount(data.likes);
      setHasLiked(true);

      // Save to local storage
      const likedProjects = localStorage.getItem('liked_projects');
      let likedList: string[] = [];
      if (likedProjects) {
        try {
          likedList = JSON.parse(likedProjects) as string[];
        } catch {}
      }
      if (!likedList.includes(project.id)) {
        likedList.push(project.id);
        localStorage.setItem('liked_projects', JSON.stringify(likedList));
      }

      toast({
        title: 'Liked!',
        description: 'Thank you for your support! ❤️',
        variant: 'default',
      });
    } catch (error) {
      console.error('Failed to like:', error);
      toast({
        title: 'Error',
        description: 'Could not update likes. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Gallery & Description Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Image Viewport */}
        <div className="md:col-span-2 relative aspect-video rounded-xl overflow-hidden border border-border shadow-lg bg-muted/20 group">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeImage}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="w-full h-full relative"
            >
              <Image
                src={activeImage}
                alt={project.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 80vw"
                priority
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Info Panel */}
        <div className="flex flex-col gap-4 justify-between bg-card/30 border border-border/50 rounded-xl p-5 md:p-6 backdrop-blur-sm">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="bg-violet-500/10 text-violet-300 border border-violet-500/20">
                {project.category}
              </Badge>
              {project.featured && (
                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg shadow-amber-500/20 animate-pulse">
                  <Star className="size-3 mr-1 fill-current" />
                  Featured
                </Badge>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">{project.title}</h1>
            <p className="text-muted-foreground text-sm leading-relaxed">{project.description}</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex gap-2">
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button variant="outline" className="w-full gap-2 hover:border-violet-500/50 hover:text-violet-400 transition-colors">
                    <Github className="size-4" />
                    GitHub
                  </Button>
                </a>
              )}
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button className="w-full gap-2 bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-lg hover:shadow-violet-500/25 transition-all">
                    <ExternalLink className="size-4" />
                    Live Demo
                  </Button>
                </a>
              )}
            </div>

            {/* Interaction Row */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/50">
              <span className="flex items-center gap-1.5 bg-muted/30 px-2.5 py-1 rounded-full border border-border/20">
                <Eye className="size-3.5 text-cyan-400" /> {project.views} views
              </span>
              
              {/* Like Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLike}
                disabled={isLiking}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full border transition-all duration-300 ${
                  hasLiked
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 shadow-sm shadow-rose-500/10'
                    : 'bg-muted/30 border-border/20 hover:border-rose-500/30 hover:text-rose-400 hover:bg-rose-500/5'
                }`}
              >
                <Heart
                  className={`size-3.5 transition-colors ${
                    hasLiked ? 'fill-rose-500 text-rose-500' : 'text-muted-foreground group-hover:text-rose-400'
                  }`}
                />
                <span className="font-semibold">{likesCount} likes</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Thumbnails Showcase */}
      {allImages.length > 1 && (
        <div className="bg-card/20 border border-border/30 rounded-xl p-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Project Screenshots</h3>
          <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
            {allImages.map((img, idx) => {
              const isActive = img === activeImage;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`relative aspect-video rounded-lg overflow-hidden border transition-all duration-300 ${
                    isActive
                      ? 'border-violet-500 ring-2 ring-violet-500/20 shadow-md shadow-violet-500/10 scale-102'
                      : 'border-border/50 hover:border-violet-500/50 hover:scale-102'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${project.title} thumbnail ${idx + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 25vw, 15vw"
                  />
                  {isActive && (
                    <div className="absolute inset-0 bg-violet-500/10 flex items-center justify-center z-10">
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-400 shadow-lg shadow-violet-400" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
