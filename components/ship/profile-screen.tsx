'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { useShip } from './ship-provider'
import { useAppSettings } from '@/lib/theme-language-context'
import { BottomNav } from './bottom-nav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Settings,
  Edit2,
  Camera,
  Shield,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  Check,
  X,
  MapPin
} from 'lucide-react'

export function ProfileScreen() {
  const { user, updateProfile, logout, matches, setCurrentScreen, settings } = useShip()
  const { showAge, showOnlineStatus } = settings.privacy
  const { t } = useAppSettings()
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    name: user.name,
    bio: user.bio,
    interests: user.interests,
    photo: user.photo,
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const p = t.profile
  const interests = t.interests

  useEffect(() => {
    if (isEditing) {
      setEditData({
        name: user.name,
        bio: user.bio,
        interests: [...user.interests],
        photo: user.photo,
      })
    }
  }, [isEditing, user.name, user.bio, user.interests, user.photo])

  const handleSave = () => {
    updateProfile({
      name: editData.name,
      bio: editData.bio,
      interests: editData.interests,
      photo: editData.photo,
    })
    setIsEditing(false)
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setEditData(prev => ({ ...prev, photo: result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const toggleInterest = (interest: string) => {
    setEditData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }))
  }

  const menuItems = [
    { icon: Settings, label: p.settingsLabel, action: () => setCurrentScreen('settings') },
    { icon: Shield, label: p.privacy, action: () => setCurrentScreen('privacy') },
    { icon: Bell, label: p.notifications, action: () => setCurrentScreen('notifications') },
    { icon: HelpCircle, label: p.help, action: () => {} },
  ]

  return (
    <div className="min-h-screen pb-20">
      <motion.header
        className="relative h-48 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-background to-accent/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

        <motion.button
          onClick={() => setIsEditing(!isEditing)}
          className="absolute top-4 right-4 w-10 h-10 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center z-10"
          whileTap={{ scale: 0.9 }}
        >
          {isEditing ? <X className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
        </motion.button>
      </motion.header>

      <motion.div
        className="relative -mt-20 px-4 z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="relative inline-block">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-background shadow-lg">
            <Image
              src={isEditing ? editData.photo : user.photo}
              alt={isEditing ? editData.name : user.name}
              width={128}
              height={128}
              className="object-cover w-full h-full"
              unoptimized={(isEditing ? editData.photo : user.photo).startsWith('data:')}
            />
          </div>
          {isEditing && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <motion.button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-2 right-2 w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Camera className="w-5 h-5 text-primary-foreground" />
              </motion.button>
            </>
          )}
        </div>
      </motion.div>

      <div className="px-4 mt-4">
        <AnimatePresence mode="wait">
          {isEditing ? (
            <motion.div
              key="edit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="name">{p.name}</Label>
                <Input
                  id="name"
                  value={editData.name}
                  onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-secondary/50 border-border/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">{p.bio}</Label>
                <Textarea
                  id="bio"
                  value={editData.bio}
                  onChange={(e) => setEditData(prev => ({ ...prev, bio: e.target.value }))}
                  className="bg-secondary/50 border-border/50 min-h-[100px] resize-none"
                  maxLength={200}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {editData.bio.length}/200
                </p>
              </div>

              <div className="space-y-2">
                <Label>{p.interests}</Label>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest) => {
                    const isSelected = editData.interests.includes(interest)
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground'
                            : 'bg-secondary/50 text-foreground hover:bg-secondary'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                        {interest}
                      </button>
                    )
                  })}
                </div>
              </div>

              <Button
                onClick={handleSave}
                className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold"
              >
                {p.save}
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{user.name}{showAge ? `, ${user.age}` : ''}</h1>
                {showOnlineStatus && (
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full" />
                    <span className="text-xs text-muted-foreground">Online</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                <MapPin className="w-4 h-4" />
                <span>{p.location}</span>
              </div>
              <p className="text-foreground/80 mt-3">{user.bio}</p>

              <div className="flex flex-wrap gap-2 mt-4">
                {user.interests.map((interest) => (
                  <span
                    key={interest}
                    className="px-3 py-1.5 bg-secondary/50 rounded-full text-sm font-medium"
                  >
                    {interest}
                  </span>
                ))}
              </div>

              <div className="flex gap-6 mt-6 pt-6 border-t border-border/50">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{matches.length}</p>
                  <p className="text-sm text-muted-foreground">{p.matches}</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-accent">12</p>
                  <p className="text-sm text-muted-foreground">{p.barsVisited}</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">45</p>
                  <p className="text-sm text-muted-foreground">{p.likes}</p>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                {menuItems.map(({ icon: Icon, label, action }) => (
                  <button
                    key={label}
                    onClick={action}
                    className="w-full flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50 hover:border-primary/30 transition-all"
                  >
                    <Icon className="w-5 h-5 text-muted-foreground" />
                    <span className="flex-1 text-left font-medium">{label}</span>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                ))}

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20 hover:bg-destructive/20 transition-all"
                >
                  <LogOut className="w-5 h-5 text-destructive" />
                  <span className="flex-1 text-left font-medium text-destructive">{p.logout}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomNav />
    </div>
  )
}
