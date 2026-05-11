'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { useShip } from './ship-provider'
import type { Bar } from '@/lib/types'
import { MapPin, Users, Navigation, ChevronRight } from 'lucide-react'

interface BarCardProps {
  bar: Bar
}

export function BarCard({ bar }: BarCardProps) {
  const { selectBar, settings } = useShip()
  const { showDistance } = settings.privacy

  return (
    <motion.div
      className="bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all cursor-pointer group"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => selectBar(bar.id)}
    >
      <div className="relative h-36">
        <Image
          src={bar.photo}
          alt={bar.name}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
        
        {/* Online badge */}
        <div className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1.5">
          <span className="w-2 h-2 bg-ship-online rounded-full animate-pulse" />
          <span className="text-xs font-medium">{bar.usersOnline} online</span>
        </div>

        {/* Distance badge */}
        {showDistance && (
          <div className="absolute bottom-3 left-3 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1.5">
            <Navigation className="w-3 h-3 text-primary" />
            <span className="text-xs font-medium">{bar.distance} km</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
              {bar.name}
            </h3>
            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
              <MapPin className="w-3.5 h-3.5" />
              <span className="truncate">{bar.address}</span>
            </div>
          </div>
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>

        {/* Action hint */}
        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {bar.usersOnline} pessoas no local
              </span>
            </div>
            <span className="text-xs text-primary font-medium group-hover:underline">
              Ver bar
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
