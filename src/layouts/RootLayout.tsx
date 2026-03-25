import React from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import PageTransition from '@/components/providers/PageTransition'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageTransition>
      <Navbar />
      <main className="flex-1 flex flex-col w-full relative">
        {children}
      </main>
      <Footer />
    </PageTransition>
  )
}
