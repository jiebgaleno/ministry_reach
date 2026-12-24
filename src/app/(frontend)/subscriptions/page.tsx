'use client'

import Image from 'next/image'
import { FormEvent, useEffect, useState } from 'react'

export default function SubscriptionsPage() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [heading, setHeading] = useState('The Peters Family')
  const [imageSrc, setImageSrc] = useState<string | null>(null)

  useEffect(() => {
    async function loadPageContent() {
      try {
        const response = await fetch('/api/globals/subscriptions?depth=1')
        if (!response.ok) return

        const page = await response.json()
        if (typeof page.heading === 'string' && page.heading.trim()) {
          setHeading(page.heading)
        }

        const image = page.familyImage
        if (
          typeof image === 'object' &&
          image !== null &&
          typeof image.url === 'string' &&
          image.url.startsWith('/api/media/file/')
        ) {
          setImageSrc(image.url)
        }
      } catch {
        // Keep the fallback heading if Payload is unavailable.
      }
    }

    void loadPageContent()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('submitting')
    setMessage('')

    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.get('firstName'),
          lastName: formData.get('lastName'),
          email: formData.get('email'),
          subscribed: true,
        }),
      })

      if (!response.ok) {
        const result = await response.json().catch(() => null)
        const duplicate = response.status === 409 || response.status === 422
        throw new Error(
          duplicate
            ? 'This email is already subscribed.'
            : result?.errors?.[0]?.message ||
                'We could not save your subscription. Please try again.',
        )
      }

      form.reset()
      setStatus('success')
      setMessage('Thank you! You have been subscribed to updates.')
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error
          ? error.message
          : 'We could not save your subscription. Please try again.',
      )
    }
  }

  return (
    <section className="bg-[#f7f5ef] px-5 py-10 sm:py-14">
      <div className="mx-auto max-w-[1050px] text-center">
        <h1 className="text-3xl font-bold text-[#2a1a14] sm:text-5xl">{heading}</h1>

        {imageSrc && (
          <div className="relative mx-auto mt-8 aspect-[1052/486] w-full max-w-[500px] overflow-hidden rounded-lg bg-[#ebeae5]">
            <Image
              src={imageSrc}
              alt={heading}
              fill
              sizes="(max-width: 540px) 90vw, 500px"
              className="object-contain object-top"
              priority
            />
          </div>
        )}

        <h2 className="mt-8 text-2xl font-bold text-[#20120f]">Subscribe to Updates</h2>
        <form className="mx-auto mt-6 max-w-[700px] text-left" onSubmit={handleSubmit}>
          <label className="mb-2 block text-sm font-bold text-[#3a302d]" htmlFor="firstName">
            First Name
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            required
            className="mb-5 h-12 w-full rounded-md border border-[#bbb8ae] bg-[#fbfbfa] px-4 outline-none focus:border-[#5a351f] focus:ring-2 focus:ring-[#5a351f]/20"
          />

          <label className="mb-2 block text-sm font-bold text-[#3a302d]" htmlFor="lastName">
            Last Name
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            required
            className="mb-5 h-12 w-full rounded-md border border-[#bbb8ae] bg-[#fbfbfa] px-4 outline-none focus:border-[#5a351f] focus:ring-2 focus:ring-[#5a351f]/20"
          />

          <label className="mb-2 block text-sm font-bold text-[#3a302d]" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="mb-5 h-12 w-full rounded-md border border-[#bbb8ae] bg-[#fbfbfa] px-4 outline-none focus:border-[#5a351f] focus:ring-2 focus:ring-[#5a351f]/20"
          />

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="h-12 w-full rounded-md bg-[#2b140a] text-base font-bold text-white transition-colors hover:bg-[#4a2617] disabled:cursor-wait disabled:opacity-70"
          >
            {status === 'submitting' ? 'Subscribing...' : 'Subscribe'}
          </button>

          {message && (
            <p
              role="status"
              className={`mt-4 text-center text-sm font-semibold ${status === 'success' ? 'text-[#1d4938]' : 'text-[#9a2e22]'}`}
            >
              {message}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
