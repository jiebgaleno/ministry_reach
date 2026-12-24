import configPromise from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import { aboutPageDefaults } from '../../../globals/aboutPageDefaults'
import type { About } from '../../../payload-types'

export const metadata = {
  title: 'About | Ministry Reach',
  description: 'Learn about the mission, vision, and beliefs of Ministry Reach.',
}

export default async function AboutPage() {
  await connection()
  let about: About | undefined
  let cmsUnavailable = false

  try {
    const payload = await getPayload({ config: configPromise })
    about = await payload.findGlobal({ slug: 'about' })
  } catch (error) {
    console.error('Failed to load About page content from Payload.', error)

    if (process.env.NODE_ENV !== 'development') {
      throw error
    }

    cmsUnavailable = true
  }

  const content = about ?? aboutPageDefaults
  const missionVisionEyebrow =
    content.missionVisionEyebrow ?? aboutPageDefaults.missionVisionEyebrow
  const missionVisionTitle = content.missionVisionTitle ?? aboutPageDefaults.missionVisionTitle
  const missionLabel = content.missionLabel ?? aboutPageDefaults.missionLabel
  const mission = content.mission ?? aboutPageDefaults.mission
  const visionLabel = content.visionLabel ?? aboutPageDefaults.visionLabel
  const vision = content.vision ?? aboutPageDefaults.vision
  const scriptureReference = content.scriptureReference ?? aboutPageDefaults.scriptureReference
  const scripture = content.scripture ?? aboutPageDefaults.scripture
  const faithEyebrow = content.faithEyebrow ?? aboutPageDefaults.faithEyebrow
  const faithTitle = content.faithTitle ?? aboutPageDefaults.faithTitle
  const faithSubtitle = content.faithSubtitle ?? aboutPageDefaults.faithSubtitle
  const coreDoctrines = content.coreDoctrines ?? aboutPageDefaults.coreDoctrines
  const secondaryDoctrinesTitle =
    content.secondaryDoctrinesTitle ?? aboutPageDefaults.secondaryDoctrinesTitle
  const secondaryDoctrines = content.secondaryDoctrines ?? aboutPageDefaults.secondaryDoctrines

  return (
    <>
      {cmsUnavailable && (
        <p
          className="m-0 border-b border-[#f2c27d] bg-[#fff7e8] px-6 py-3 text-center text-sm text-[#714b14]"
          role="alert"
        >
          Payload is unavailable. Showing default About content; check the database connection and
          migration to restore editable content.
        </p>
      )}
      <section
        aria-labelledby="mission-vision-heading"
        className="bg-[#f4f0e8] px-6 py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">
              {missionVisionEyebrow}
            </p>
            <h1
              className="m-0 text-3xl font-bold leading-tight tracking-[0.08em] text-[#171a3f] sm:text-4xl"
              id="mission-vision-heading"
            >
              {missionVisionTitle}
            </h1>
            <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-[#f57900]" />
          </div>

          <div className="grid gap-8 md:grid-cols-2 md:gap-10">
            <article className="rounded-2xl border border-[#e7dfd2] bg-[#fbfaf7] p-7 shadow-sm sm:p-9">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.16em] text-[#f57900]">
                {missionLabel}
              </h2>
              <p className="m-0 text-base leading-8 text-[#3d4039] sm:text-lg">{mission}</p>
            </article>
            <article className="rounded-2xl border border-[#e7dfd2] bg-[#fbfaf7] p-7 shadow-sm sm:p-9">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.16em] text-[#f57900]">
                {visionLabel}
              </h2>
              <p className="m-0 text-base leading-8 text-[#3d4039] sm:text-lg">{vision}</p>
            </article>
          </div>

          <figure className="mt-8 rounded-2xl border-l-4 border-[#8da4d8] bg-[#fbfaf7] px-7 py-6 sm:px-9">
            <figcaption className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#315447]">
              {scriptureReference}
            </figcaption>
            <blockquote className="m-0 text-base italic leading-7 text-[#596e60] sm:text-lg">
              “{scripture}”
            </blockquote>
          </figure>
        </div>
      </section>

      <section
        aria-labelledby="faith-heading"
        className="bg-[#fbfaf7] px-6 py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-5xl">
          <header className="mb-12 text-center sm:mb-14">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">
              {faithEyebrow}
            </p>
            <h2
              className="m-0 text-3xl font-bold tracking-[0.08em] text-[#171a3f] sm:text-4xl"
              id="faith-heading"
            >
              {faithTitle}
            </h2>
            <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-[#f57900]" />
          </header>

          <div className="rounded-2xl border border-[#e7dfd2] bg-white p-6 shadow-sm sm:p-10">
            <h3 className="mb-7 text-lg font-bold text-[#171a3f] sm:text-xl">{faithSubtitle}</h3>
            <div className="space-y-7">
              {coreDoctrines.map((doctrine, index) => (
                <article
                  className="border-b border-[#eee9e2] pb-7 last:border-0 last:pb-0"
                  key={`${doctrine.title}-${index}`}
                >
                  <h4 className="mb-2 text-sm font-bold text-[#e86d00]">{doctrine.title}</h4>
                  <p className="m-0 text-sm leading-7 text-[#42434c] sm:text-base">
                    {doctrine.body}
                  </p>
                </article>
              ))}
            </div>

            {secondaryDoctrines.length > 0 && (
              <section aria-labelledby="secondary-doctrines-heading" className="mt-10">
                <h3
                  className="mb-7 text-lg font-bold text-[#171a3f] sm:text-xl"
                  id="secondary-doctrines-heading"
                >
                  {secondaryDoctrinesTitle}
                </h3>
                <div className="space-y-7">
                  {secondaryDoctrines.map((doctrine, index) => (
                    <article
                      className="border-b border-[#eee9e2] pb-7 last:border-0 last:pb-0"
                      key={`${doctrine.title}-${index}`}
                    >
                      <h4 className="mb-2 text-sm font-bold text-[#e86d00]">{doctrine.title}</h4>
                      <p className="m-0 text-sm leading-7 text-[#42434c] sm:text-base">
                        {doctrine.body}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
