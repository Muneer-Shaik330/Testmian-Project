import React, { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function SnapshotCarousel({ snapshots = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [touchStart, setTouchStart] = useState(null)
  const [touchEnd, setTouchEnd] = useState(null)
  const intervalRef = useRef(null)

  // Auto-slide functionality
  useEffect(() => {
    if (snapshots.length <= 1) return

    if (!isHovered) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % snapshots.length)
      }, 4000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [snapshots.length, isHovered])

  // Handle navigation
  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? snapshots.length - 1 : prevIndex - 1
    )
  }

  const goToNext = () => {
    setCurrentIndex((prevIndex) => 
      (prevIndex + 1) % snapshots.length
    )
  }

  const goToSlide = (index) => {
    setCurrentIndex(index)
  }

  // Touch handlers for mobile swipe
  const minSwipeDistance = 50

  const onTouchStart = (e) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe) {
      goToNext()
    } else if (isRightSwipe) {
      goToPrevious()
    }
  }

  // Format image URL (handle relative and absolute URLs)
  const formatImageUrl = (url) => {
    if (!url) return ''
    if (url.startsWith('http')) {
      return url
    } else if (url.startsWith('/')) {
      return `http://localhost:8084/api${url}`
    } else {
      return `http://localhost:8084/api/violations/${url}`
    }
  }

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return ''
    try {
      const date = new Date(timestamp)
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    } catch {
      return timestamp
    }
  }

  if (!snapshots || snapshots.length === 0) {
    return (
      <div className="bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 rounded-xl p-8 text-center border border-slate-200 dark:border-slate-600 shadow-sm">
        <p className="text-slate-600 dark:text-slate-300 text-base font-medium">No snapshots captured for this attempt.</p>
      </div>
    )
  }

  return (
    <div
      className="relative w-full max-w-3xl mx-auto bg-gradient-to-br from-white via-slate-50 to-slate-100 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Carousel Container */}
      <div className="relative w-full h-[220px] md:h-[340px] lg:h-[420px] overflow-hidden">
        {/* Slides */}
        <div
          className="flex transition-all duration-700 ease-in-out h-full"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {snapshots.map((snapshot, index) => (
            <div
              key={index}
              className="min-w-full h-full relative flex-shrink-0 flex items-center justify-center p-4"
            >
              <div className="relative w-full h-full rounded-xl overflow-hidden shadow-2xl border-2 border-white/80 dark:border-slate-600/80 bg-gradient-to-br from-white to-slate-50 dark:from-slate-700 dark:to-slate-800 group ring-2 ring-slate-200/50 dark:ring-slate-600/50">
                <img
                  src={formatImageUrl(snapshot.url || snapshot.snapshotUrl)}
                  alt={`Snapshot ${index + 1}`}
                  className="w-full h-full object-contain transition-all duration-500 group-hover:scale-[1.02] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900"
                  onError={(e) => {
                    console.error('Failed to load snapshot image:', snapshot.url || snapshot.snapshotUrl)
                    e.target.style.display = 'none'
                  }}
                  loading={index === currentIndex ? 'eager' : 'lazy'}
                />
                {/* Timestamp Badge */}
                <div className="absolute bottom-3 right-3 bg-gradient-to-r from-black/80 via-black/70 to-black/60 backdrop-blur-md text-white text-xs px-3 py-2 rounded-lg shadow-xl border border-white/20 transform transition-transform duration-300 group-hover:scale-105">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="font-semibold tracking-wide">{formatTimestamp(snapshot.timestamp || snapshot.createdAt)}</span>
                  </div>
                </div>
                {/* Overlay gradient for better text readability */}
                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/20 via-black/10 to-transparent pointer-events-none"></div>
                {/* Shine effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        {snapshots.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md text-slate-700 dark:text-slate-200 p-2.5 rounded-full hover:bg-white dark:hover:bg-slate-700 shadow-xl border border-slate-300/50 dark:border-slate-600/50 transition-all duration-300 z-20 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 hover:scale-110 active:scale-95"
              aria-label="Previous snapshot"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md text-slate-700 dark:text-slate-200 p-2.5 rounded-full hover:bg-white dark:hover:bg-slate-700 shadow-xl border border-slate-300/50 dark:border-slate-600/50 transition-all duration-300 z-20 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 hover:scale-110 active:scale-95"
              aria-label="Next snapshot"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
            </button>
          </>
        )}
      </div>

      {/* Dots Indicator */}
      {snapshots.length > 1 && (
        <div className="flex justify-center items-center gap-2.5 py-4 bg-gradient-to-t from-slate-50/80 to-transparent dark:from-slate-800/80 backdrop-blur-sm border-t border-slate-200/50 dark:border-slate-700/50">
          {snapshots.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all duration-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                index === currentIndex
                  ? 'w-3 h-3 bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400 shadow-lg ring-2 ring-primary-200 dark:ring-primary-800'
                  : 'w-2 h-2 bg-slate-400 dark:bg-slate-500 hover:bg-slate-500 dark:hover:bg-slate-400 hover:scale-125'
              }`}
              aria-label={`Go to snapshot ${index + 1}`}
            />
          ))}
        </div>
      )}
      
      {/* Slide Counter */}
      {snapshots.length > 1 && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/40 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full border border-white/20 z-10">
          <span className="font-medium">{currentIndex + 1} / {snapshots.length}</span>
        </div>
      )}
    </div>
  )
}

