'use client'

import { FormEvent, useState } from 'react'

export default function ContactPage() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('submitting')
    setMessage('')

    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const response = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          subject: formData.get('subject'),
          message: formData.get('message'),
        }),
      })

      if (!response.ok) {
        const result = await response.json().catch(() => null)
        throw new Error(
          result?.errors?.[0]?.message || 'We could not send your message. Please try again.',
        )
      }

      form.reset()
      setStatus('success')
      setMessage('Thank you. Your message has been sent.')
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error ? error.message : 'We could not send your message. Please try again.',
      )
    }
  }

  return (
    <section className="bg-[#f7f5ef] px-5 py-14 sm:py-20">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">
            Contact Ministry Reach
          </p>
          <h1 className="text-4xl font-bold leading-tight text-[#171a3f] sm:text-5xl">
            Get in touch
          </h1>
          <p className="mt-5 text-lg leading-8 text-[#55566a]">
            Have a question or want to learn more about our ministries and mission? Send us a message.
          </p>
        </div>

        <div className="grid gap-10 rounded-xl border border-[#dedbd1] bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[0.75fr_1.25fr]">
          <aside className="border-b border-[#dedbd1] pb-8 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-10">
            <h2 className="text-xl font-bold text-[#171a3f]">How can we help?</h2>
            <p className="mt-4 leading-7 text-[#55566a]">
              Share your questions, prayer requests, partnership interest, or ministry updates with our team.
            </p>
            <div className="mt-8 border-l-4 border-[#d96900] pl-5">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#171a3f]">
                Response time
              </p>
              <p className="mt-2 text-sm leading-6 text-[#55566a]">
                We aim to respond as soon as possible.
              </p>
            </div>
          </aside>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#2d3038]" htmlFor="name">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="h-12 w-full rounded-md border border-[#bbb8ae] bg-[#fbfbfa] px-4 outline-none focus:border-[#1d4938] focus:ring-2 focus:ring-[#1d4938]/20"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-[#2d3038]" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="h-12 w-full rounded-md border border-[#bbb8ae] bg-[#fbfbfa] px-4 outline-none focus:border-[#1d4938] focus:ring-2 focus:ring-[#1d4938]/20"
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-bold text-[#2d3038]" htmlFor="subject">
                Subject
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                required
                className="h-12 w-full rounded-md border border-[#bbb8ae] bg-[#fbfbfa] px-4 outline-none focus:border-[#1d4938] focus:ring-2 focus:ring-[#1d4938]/20"
              />
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-bold text-[#2d3038]" htmlFor="message">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={7}
                className="w-full resize-y rounded-md border border-[#bbb8ae] bg-[#fbfbfa] px-4 py-3 outline-none focus:border-[#1d4938] focus:ring-2 focus:ring-[#1d4938]/20"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="mt-6 h-12 w-full rounded-md bg-[#1d4938] px-6 text-sm font-bold text-white transition-colors hover:bg-[#15372a] disabled:cursor-wait disabled:opacity-70"
            >
              {status === 'submitting' ? 'Sending...' : 'Send Message'}
            </button>

            {message && (
              <p
                role="status"
                className={`mt-4 text-center text-sm font-semibold ${
                  status === 'success' ? 'text-[#1d4938]' : 'text-[#9a2e22]'
                }`}
              >
                {message}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  )
}
