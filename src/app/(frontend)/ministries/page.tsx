import configPromise from '@payload-config'
import Image from 'next/image'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import type { Ministry as MinistriesGlobal } from '../../../payload-types'
import { ministriesPageDefaults } from '../../../globals/ministriesPageDefaults'

type Upload = number | null | undefined | { url?: string | null }

function getMediaUrl(media: Upload) {
  if (typeof media === 'object' && media !== null && media.url) return media.url
  return undefined
}

function SectionHeading({
  eyebrow,
  heading,
}: {
  eyebrow: string
  heading: string
}) {
  return (
    <div className="flex items-end justify-between gap-6 border-b border-[#dedbd4] pb-5">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">{eyebrow}</p>
        <h2 className="m-0 text-3xl font-extrabold tracking-tight text-[#211b4f] sm:text-4xl">{heading}</h2>
      </div>
      <span aria-hidden="true" className="mb-1 hidden h-px w-24 bg-[#f57900] sm:block" />
    </div>
  )
}

function MinistryCard({
  title,
  description,
  image,
}: {
  title: string
  description?: string | null
  image?: Upload
}) {
  const imageUrl = getMediaUrl(image)

  return (
    <article className="group grid grid-cols-[1fr_88px] items-center gap-6 border-b border-[#ebe8e1] py-7 sm:grid-cols-[1fr_104px]">
      <div>
        <h3 className="m-0 text-lg font-bold leading-tight text-[#211b4f]">{title}</h3>
        {description && (
          <p className="mb-0 mt-3 max-w-xl text-sm leading-6 text-[#62616c]">{description}</p>
        )}
      </div>
      <div className="grid h-20 w-20 justify-self-end place-items-center overflow-hidden rounded-2xl bg-[#f1efe9] sm:h-24 sm:w-24">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            width={96}
            height={96}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <svg aria-hidden="true" className="h-8 w-8 text-[#a9a69e]" viewBox="0 0 24 24" fill="none">
            <path d="M4 19V5m0 14h16M7 16l3-4 3 2 4-6 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </article>
  )
}

export default async function MinistriesPage() {
  await connection()
  let page: MinistriesGlobal | undefined
  let cmsUnavailable = false

  try {
    const payload = await getPayload({ config: configPromise })
    page = await payload.findGlobal({ slug: 'ministries', depth: 1 })
  } catch (error) {
    console.error('Failed to load Ministries page content from Payload.', error)
    if (process.env.NODE_ENV !== 'development') throw error
    cmsUnavailable = true
  }

  const inReach = page?.inReach?.length ? page.inReach : ministriesPageDefaults.inReach
  const outreach = page?.outreach?.length ? page.outreach : ministriesPageDefaults.outreach
  const buildingProjects = page?.buildingProjects?.length
    ? page.buildingProjects
    : ministriesPageDefaults.buildingProjects

  const ministrySections = [
    {
      eyebrow: 'Community & discipleship',
      heading: page?.inReachHeading ?? ministriesPageDefaults.inReachHeading,
      items: inReach,
    },
    {
      eyebrow: 'Local & global engagement',
      heading: page?.outreachHeading ?? ministriesPageDefaults.outreachHeading,
      items: outreach,
    },
  ]

  return (
    <main className="min-h-screen bg-[#f8f6f1]">
      {cmsUnavailable && (
        <p className="m-0 border-b border-[#f2c27d] bg-[#fff7e8] px-6 py-3 text-center text-sm" role="alert">
          Payload is unavailable. Showing default Ministries page content.
        </p>
      )}

      <header className="bg-[#211b4f] px-6 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-[#ffc27e]">What we do</p>
          <h1 className="m-0 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
            {page?.pageHeading ?? ministriesPageDefaults.pageHeading}
          </h1>
          <p className="mb-0 mt-5 max-w-2xl text-base leading-7 text-white/75">
            Ministry programs and projects created to serve people, strengthen communities, and advance the Gospel.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-16 px-6 py-14 sm:space-y-20 sm:px-10 sm:py-20">
        {ministrySections.map((section) => (
          <section key={section.heading}>
            <SectionHeading eyebrow={section.eyebrow} heading={section.heading} />
            {section.items.length ? (
              <div className="grid sm:grid-cols-2 sm:gap-x-14">
                {section.items.map((item) => (
                  <MinistryCard
                    key={item.id ?? item.title}
                    title={item.title}
                    description={item.description}
                    image={item.image}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 py-10 text-center text-sm text-[#686777]">No ministries added yet.</p>
            )}
          </section>
        ))}

        <section>
          <SectionHeading
            eyebrow="Facilities & initiatives"
            heading={page?.buildingProjectsHeading ?? ministriesPageDefaults.buildingProjectsHeading}
          />
          {buildingProjects.length ? (
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              {buildingProjects.map((project) => {
                const progress = Math.min(100, Math.max(0, project.progress ?? 0))
                const image = getMediaUrl(project.image)
                return (
                  <article key={project.id ?? project.title} className="overflow-hidden rounded-2xl border border-[#e5e1d8] bg-white shadow-[0_16px_45px_-32px_rgba(33,27,79,.45)]">
                    <div className="relative h-52 overflow-hidden bg-[#ecebe7]">
                      {image ? (
                        <Image src={image} alt="" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
                      ) : (
                        <div className="grid h-full place-items-center">
                          <svg aria-hidden="true" className="h-12 w-12 text-[#aaa79f]" viewBox="0 0 24 24" fill="none">
                            <path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="m-0 text-xl font-bold text-[#211b4f]">{project.title}</h3>
                      {project.description && (
                        <p className="mb-5 mt-3 text-sm leading-6 text-[#62616c]">{project.description}</p>
                      )}
                      <div className="flex items-center gap-4">
                        <div
                          className="h-2 flex-1 overflow-hidden rounded-full bg-[#e8e5df]"
                          role="progressbar"
                          aria-label={`${project.title} progress`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={progress}
                        >
                          <div className="h-full rounded-full bg-[#f57900]" style={{ width: `${progress}%` }} />
                        </div>
                        <span className="w-10 text-right text-sm font-bold text-[#393744]">{progress}%</span>
                      </div>
                      {project.donateLink && (
                        <a
                          className="mt-6 inline-flex rounded-full bg-[#f57900] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#d96900]"
                          href={project.donateLink}
                          rel="noreferrer"
                          target="_blank"
                        >
                          Support project
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="m-0 py-10 text-center text-sm text-[#686777]">No building projects added yet.</p>
          )}
        </section>
      </div>
    </main>
  )
}
