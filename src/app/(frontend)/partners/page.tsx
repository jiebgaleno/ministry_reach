import configPromise from '@payload-config'
import Image from 'next/image'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import type { Partner } from '../../../payload-types'
import { partnersPageDefaults } from '../../../globals/partnersPageDefaults'
import { normalizeGoogleFormsUrl } from '../../../utils/googleFormsUrl'

type PartnerEntry = NonNullable<Partner['pastors']>[number]

function getExternalLink(value: string | null | undefined) {
  if (!value) return undefined

  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : undefined
  } catch {
    return undefined
  }
}

function getPhoto(photo: PartnerEntry['photo']) {
  if (typeof photo === 'object' && photo !== null && photo.url?.startsWith('/api/media/file/')) {
    return {
      src: photo.url,
      width: photo.width ?? 640,
      height: photo.height ?? 640,
    }
  }

  return undefined
}

function PartnerCard({ partner, accent }: { partner: PartnerEntry; accent: 'orange' | 'indigo' }) {
  const photo = getPhoto(partner.photo)
  const initials = partner.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
  const supportGoal = Math.max(1, partner.supportGoal ?? 100)
  const supporterCount = partner.supporters?.length ?? 0
  const progress = Math.min(100, Math.round((supporterCount / supportGoal) * 100))
  const accentClasses =
    accent === 'orange'
      ? {
          text: 'text-[#b94f00]',
          fill: 'bg-[#f57900]',
          track: 'bg-[#f7d8bd]',
        }
      : {
          text: 'text-[#25118f]',
          fill: 'bg-[#25118f]',
          track: 'bg-[#d9d4f4]',
        }

  return (
    <article className="flex flex-col items-center rounded-3xl border border-[#ece7df] bg-white/80 px-6 py-8 text-center shadow-[0_12px_35px_-24px_rgba(27,29,53,0.3)] transition-transform duration-200 hover:-translate-y-1">
      <div className="relative mb-5 grid h-36 w-36 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#d8f1ff] via-[#f2f8f2] to-[#dce9b2] ring-4 ring-white shadow-md sm:h-40 sm:w-40">
        {photo ? (
          <Image
            src={photo.src}
            alt={partner.name}
            width={photo.width}
            height={photo.height}
            sizes="160px"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className={`text-4xl font-bold ${accentClasses.text}`} aria-hidden="true">
            {initials}
          </span>
        )}
      </div>
      <h3 className="m-0 text-xl font-bold tracking-tight text-[#211b4f]">{partner.name}</h3>
      <p className={`mt-1 text-sm font-medium ${accentClasses.text}`}>{partner.position}</p>
      {partner.bio && (
        <p className="mb-5 mt-3 text-sm leading-6 text-[#686777]">{partner.bio}</p>
      )}
      {!partner.bio && <div className="mb-5" />}
      <div className="flex w-full max-w-[220px] items-center gap-3">
        <div
          className={`h-3 flex-1 overflow-hidden rounded-full ${accentClasses.track}`}
          role="progressbar"
          aria-label={`${partner.name} ministry progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className={`h-full rounded-full ${accentClasses.fill}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="min-w-10 text-right text-sm font-semibold tabular-nums text-[#393744]">
          {progress}%
        </span>
      </div>
      <p className="mb-0 mt-3 text-xs text-[#686777]">
        {supporterCount} of {supportGoal} supporters
      </p>
    </article>
  )
}

function PartnerSection({
  id,
  heading,
  copy,
  partners,
  accent,
}: {
  id: string
  heading: string
  copy: string
  partners: PartnerEntry[]
  accent: 'orange' | 'indigo'
}) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id={id}
            className={`m-0 text-3xl font-extrabold tracking-tight sm:text-4xl ${accent === 'orange' ? 'text-[#b94f00]' : 'text-[#25118f]'}`}
          >
            {heading}
          </h2>
          <p className="mb-0 mt-2 max-w-2xl text-base leading-7 text-[#62616c]">{copy}</p>
        </div>
      </div>
      {partners.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((partner) => (
            <PartnerCard
              key={partner.id ?? `${partner.name}-${partner.position}`}
              partner={partner}
              accent={accent}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-[#d9d4cb] bg-white/50 px-5 py-6 text-center text-sm text-[#686777]">
          Partner profiles will be added soon.
        </p>
      )}
    </section>
  )
}

export default async function PartnersPage() {
  await connection()
  let page: Partner | undefined
  let cmsUnavailable = false

  try {
    const payload = await getPayload({ config: configPromise })
    page = await payload.findGlobal({ slug: 'partners', depth: 1 })
  } catch (error) {
    console.error('Failed to load Partners page content from Payload.', error)

    if (process.env.NODE_ENV !== 'development') {
      throw error
    }

    cmsUnavailable = true
  }

  const content = {
    eyebrow: page?.eyebrow ?? partnersPageDefaults.eyebrow,
    heading: page?.heading ?? partnersPageDefaults.heading,
    intro: page?.intro ?? partnersPageDefaults.intro,
    pastorsHeading: page?.pastorsHeading ?? partnersPageDefaults.pastorsHeading,
    pastorsCopy: page?.pastorsCopy ?? partnersPageDefaults.pastorsCopy,
    pastors: page?.pastors?.length ? page.pastors : partnersPageDefaults.pastors,
    volunteersHeading: page?.volunteersHeading ?? partnersPageDefaults.volunteersHeading,
    volunteersCopy: page?.volunteersCopy ?? partnersPageDefaults.volunteersCopy,
    volunteers: page?.volunteers?.length ? page.volunteers : partnersPageDefaults.volunteers,
    missionBoardHeading:
      page?.missionBoardHeading ?? partnersPageDefaults.missionBoardHeading,
    missionBoardLink: page?.missionBoardLink ?? partnersPageDefaults.missionBoardLink,
    sendingChurchHeading:
      page?.sendingChurchHeading ?? partnersPageDefaults.sendingChurchHeading,
    sendingChurchLink: page?.sendingChurchLink ?? partnersPageDefaults.sendingChurchLink,
    signupEyebrow: page?.signupEyebrow ?? partnersPageDefaults.signupEyebrow,
    signupHeading: page?.signupHeading ?? partnersPageDefaults.signupHeading,
    signupCopy: page?.signupCopy ?? partnersPageDefaults.signupCopy,
    signupFormUrl: page?.signupFormUrl ?? partnersPageDefaults.signupFormUrl,
    signupButtonLabel: page?.signupButtonLabel ?? partnersPageDefaults.signupButtonLabel,
    signupUnavailableLabel:
      page?.signupUnavailableLabel ?? partnersPageDefaults.signupUnavailableLabel,
  }
  const signupFormUrl = normalizeGoogleFormsUrl(content.signupFormUrl)
  const signupFormUrlIsInvalid = Boolean(content.signupFormUrl && !signupFormUrl)
  const missionBoardLink = getExternalLink(content.missionBoardLink)
  const sendingChurchLink = getExternalLink(content.sendingChurchLink)

  return (
    <div className="bg-[#f8f6f1]">
      {cmsUnavailable && (
        <p
          className="m-0 border-b border-[#f2c27d] bg-[#fff7e8] px-6 py-3 text-center text-sm text-[#714b14]"
          role="alert"
        >
          Payload is unavailable. Showing default Partners page content; check the database
          connection and migration to restore editable content.
        </p>
      )}
      <header className="relative overflow-hidden bg-[#f1ede4] px-6 py-16 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#f57900]/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">
            {content.eyebrow}
          </p>
          <h1 className="m-0 max-w-3xl text-5xl font-extrabold leading-tight tracking-tight text-[#211b4f] sm:text-6xl">
            {content.heading}
          </h1>
          <p className="mb-0 mt-5 max-w-2xl text-lg leading-8 text-[#4c4a55]">{content.intro}</p>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-6 py-14 sm:gap-20 sm:py-20">
        <PartnerSection
          id="pastors-heading"
          heading={content.pastorsHeading}
          copy={content.pastorsCopy}
          partners={content.pastors}
          accent="orange"
        />
        <PartnerSection
          id="volunteers-heading"
          heading={content.volunteersHeading}
          copy={content.volunteersCopy}
          partners={content.volunteers}
          accent="indigo"
        />

        <section aria-label="Partner organizations" className="grid gap-5 sm:grid-cols-2">
          {[
            {
              heading: content.missionBoardHeading,
              link: missionBoardLink,
            },
            {
              heading: content.sendingChurchHeading,
              link: sendingChurchLink,
            },
          ].map((organization) =>
            organization.link ? (
              <a
                key={organization.heading}
                className="rounded-2xl border border-[#ece7df] bg-white px-7 py-8 text-3xl font-extrabold text-[#25118f] shadow-[0_12px_35px_-24px_rgba(27,29,53,0.3)] transition-transform hover:-translate-y-1"
                href={organization.link}
                rel="noreferrer"
                target="_blank"
              >
                {organization.heading}
                <span className="mt-2 block text-sm font-normal text-[#c96b19]">Link</span>
              </a>
            ) : (
              <div
                key={organization.heading}
                className="rounded-2xl border border-[#ece7df] bg-white px-7 py-8 text-3xl font-extrabold text-[#25118f] shadow-[0_12px_35px_-24px_rgba(27,29,53,0.3)]"
              >
                {organization.heading}
                <span className="mt-2 block text-sm font-normal text-[#c96b19]">Link</span>
              </div>
            ),
          )}
        </section>

        <section
          id="signup"
          aria-labelledby="signup-heading"
          className="relative overflow-hidden rounded-[2rem] bg-[#211b4f] px-7 py-10 text-white shadow-xl shadow-[#211b4f]/15 sm:px-12 sm:py-14"
        >
          <div
            aria-hidden="true"
            className="absolute -bottom-28 -right-16 h-72 w-72 rounded-full border-[36px] border-white/5"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#ffc27e]">
                {content.signupEyebrow}
              </p>
              <h2 id="signup-heading" className="m-0 text-3xl font-extrabold sm:text-4xl">
                {content.signupHeading}
              </h2>
              <p className="mb-0 mt-4 text-base leading-7 text-white/80">{content.signupCopy}</p>
            </div>
            {signupFormUrl ? (
              <a
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-full bg-[#f57900] px-7 py-3 font-bold text-white transition-colors hover:bg-[#d96900] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                href={signupFormUrl}
                rel="noreferrer"
                target="_blank"
              >
                {content.signupButtonLabel}
                <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <path
                    d="M7 17 17 7M8 7h9v9"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </a>
            ) : (
              <button
                className="inline-flex min-h-12 shrink-0 cursor-not-allowed items-center justify-center rounded-full bg-white/15 px-7 py-3 font-bold text-white/80"
                disabled
                type="button"
              >
                {signupFormUrlIsInvalid
                  ? 'Sign-up form link unavailable'
                  : content.signupUnavailableLabel}
              </button>
            )}
          </div>
          {signupFormUrlIsInvalid && (
            <p className="relative mb-0 mt-5 text-sm text-[#ffd6b0]" role="alert">
              The Google Forms URL is invalid. Update it in Payload Admin under Partners Page.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
