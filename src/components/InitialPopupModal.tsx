'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  Newspaper,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import NewsShowcase3D from './NewsShowcase3D';

interface InitialPopupModalProps {
  imageSrc?: string;
  articleUrl?: string;
}

const SESSION_STORAGE_KEY = 'krishna_news_popup_seen';

export default function InitialPopupModal({
  imageSrc = '/pop_up/news-image.jpeg',
  articleUrl = 'https://makkalkural.net/ramanathapuram-5/',
}: InitialPopupModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [showLauncher, setShowLauncher] = useState(false);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setIsZoomed(false);
    setShowLauncher(true);
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  const handleReopen = () => {
    setIsZoomed(false);
    setIsOpen(true);
  };

  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_STORAGE_KEY) === 'true';
    } catch {
      alreadySeen = false;
    }

    const timer = setTimeout(
      () => {
        if (alreadySeen) {
          setShowLauncher(true);
        } else {
          setIsOpen(true);
        }
      },
      alreadySeen ? 200 : 450
    );

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (isZoomed) {
          setIsZoomed(false);
        } else {
          handleClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isZoomed, handleClose]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="news-showcase-heading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] overflow-hidden bg-[#031B1C]/88 backdrop-blur-md"
          >
            {/* Ambient Radial Glow Behind 3D Stage */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(27,138,141,0.28),transparent_62%)]"
            />

            {/* Top Floating Header Bar */}
            <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-5">
              <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#052F30]/80 px-3.5 py-2 text-white shadow-lg backdrop-blur-md">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/30 text-teal-200">
                  <Newspaper className="h-3.5 w-3.5" />
                </span>
                <span
                  id="news-showcase-heading"
                  className="text-xs font-medium tracking-wide text-slate-100 sm:text-sm"
                >
                  Makkal Kural Press Feature
                </span>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close press showcase"
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-accent active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Full-Viewport Three.js Interactive 3D Stage */}
            <div className="absolute inset-0 z-10">
              <NewsShowcase3D
                imageSrc={imageSrc}
                isFlipped={false}
                isZoomed={isZoomed}
                onCardClick={() => setIsZoomed((prev) => !prev)}
                onBackdropClick={handleClose}
              />
            </div>

            {/* Bottom Floating Control Dock */}
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 pb-4 sm:pb-6">
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#052F30]/85 p-1.5 shadow-2xl backdrop-blur-xl sm:rounded-full sm:px-2.5 sm:py-2">
                <button
                  type="button"
                  onClick={() => setIsZoomed((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-white/12 cursor-pointer sm:rounded-full sm:text-sm"
                >
                  {isZoomed ? (
                    <>
                      <ZoomOut className="h-4 w-4 text-teal-300" />
                      <span>Fit View</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="h-4 w-4 text-teal-300" />
                      <span>Zoom to Read</span>
                    </>
                  )}
                </button>

                <a
                  href={articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-accent/30 transition-all duration-200 hover:bg-accent-light sm:rounded-full sm:px-5 sm:text-sm"
                >
                  <span>Read Full Article</span>
                  <ExternalLink className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>

              <p className="text-center text-[11px] font-medium tracking-wide text-slate-300/75 sm:text-xs">
                {isZoomed
                  ? 'Drag or scroll to read clipping • Tap card or press ESC to reset'
                  : 'Drag to tilt in 3D • Tap clipping to zoom • Click outside to enter site'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Left Reopen Pill (keeps bottom-right clear for WhatsApp) */}
      <AnimatePresence>
        {showLauncher && !isOpen && (
          <motion.button
            type="button"
            onClick={handleReopen}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            aria-label="View Makkal Kural news coverage"
            className="fixed bottom-6 left-4 sm:left-6 z-40 inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-white/95 hover:bg-white text-[#2D1A22] shadow-lg border border-slate-200/90 backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer group"
          >
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white transition-colors">
              <Newspaper className="w-4 h-4" />
            </span>
            <span className="text-xs sm:text-sm font-semibold pr-1">
              In the News
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
