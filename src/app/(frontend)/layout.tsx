import React from 'react'
import './styles.css'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'

export const metadata = {
  description: 'Ministry Reach',
  title: 'Ministry Reach',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
