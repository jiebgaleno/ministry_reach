import configPromise from '@payload-config'
import Image from 'next/image'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import PrayerGlobe from '../components/PrayerGlobe'
import { homePageDefaults } from '../../globals/homePageDefaults'
import type { Home } from '../../payload-types'
import { normalizeGoogleFormsUrl } from '../../utils/googleFormsUrl'
import './styles.css'

type ImageRelation = Home['familyImage']
type ImageDetails = { src: string; width: number; height: number }

function getImageDetails(image: ImageRelation, fallback: ImageDetails): ImageDetails {
  if (typeof image === 'object' && image !== null && image.url?.startsWith('/api/media/file/')) {
    return {
      src: image.url,
      width: image.width ?? fallback.width,
      height: image.height ?? fallback.height,
    }
  }

  return fallback
}

export default async function HomePage() {
  await connection()
  let home: Home | undefined
  let cmsUnavailable = false

  try {
    const payload = await getPayload({ config: configPromise })
    home = await payload.findGlobal({ slug: 'home', depth: 1 })
  } catch (error) {
    console.error('Failed to load Home page content from Payload.', error)

    if (process.env.NODE_ENV !== 'development') {
      throw error
    }

    cmsUnavailable = true
  }

  const content = {
    heroHeading: home?.heroHeading ?? homePageDefaults.heroHeading,
    heroBackground: home?.heroBackground ?? homePageDefaults.heroBackground,
    familyEyebrow: home?.familyEyebrow ?? homePageDefaults.familyEyebrow,
    familyHeading: home?.familyHeading ?? homePageDefaults.familyHeading,
    familyCopy: home?.familyCopy ?? homePageDefaults.familyCopy,
    familyImage: home?.familyImage ?? homePageDefaults.familyImage,
    familyImageAlt: home?.familyImageAlt ?? homePageDefaults.familyImageAlt,
    danielEyebrow: home?.danielEyebrow ?? homePageDefaults.danielEyebrow,
    danielHeading: home?.danielHeading ?? homePageDefaults.danielHeading,
    danielCopy: home?.danielCopy ?? homePageDefaults.danielCopy,
    danielImage: home?.danielImage ?? homePageDefaults.danielImage,
    danielImageAlt: home?.danielImageAlt ?? homePageDefaults.danielImageAlt,
    lilyEyebrow: home?.lilyEyebrow ?? homePageDefaults.lilyEyebrow,
    lilyHeading: home?.lilyHeading ?? homePageDefaults.lilyHeading,
    lilyCopy: home?.lilyCopy ?? homePageDefaults.lilyCopy,
    lilyImage: home?.lilyImage ?? homePageDefaults.lilyImage,
    lilyImageAlt: home?.lilyImageAlt ?? homePageDefaults.lilyImageAlt,
    prayerEyebrow: home?.prayerEyebrow ?? homePageDefaults.prayerEyebrow,
    prayerHeading: home?.prayerHeading ?? homePageDefaults.prayerHeading,
    prayerCopy: home?.prayerCopy ?? homePageDefaults.prayerCopy,
    prayerFormUrl: home?.prayerFormUrl ?? homePageDefaults.prayerFormUrl,
    prayerFormButtonLabel: home?.prayerFormButtonLabel ?? homePageDefaults.prayerFormButtonLabel,
    prayerFormUnavailableLabel:
      home?.prayerFormUnavailableLabel ?? homePageDefaults.prayerFormUnavailableLabel,
  }
  const familyImage = getImageDetails(content.familyImage, {
    src: '/family.jpg',
    width: 768,
    height: 1152,
  })
  const danielImage = getImageDetails(content.danielImage, {
    src: '/daniel.jpg',
    width: 768,
    height: 1152,
  })
  const lilyImage = getImageDetails(content.lilyImage, {
    src: '/lily.jpg',
    width: 1636,
    height: 2047,
  })
  const heroBackground = getImageDetails(content.heroBackground, {
    src: '/Background.png',
    width: 1920,
    height: 1080,
  }).src
  const prayerFormUrl = normalizeGoogleFormsUrl(content.prayerFormUrl)
  const prayerFormUrlIsInvalid = Boolean(content.prayerFormUrl && !prayerFormUrl)

  return (
    <>
      {cmsUnavailable && (
        <p
          className="m-0 border-b border-[#f2c27d] bg-[#fff7e8] px-6 py-3 text-center text-sm text-[#714b14]"
          role="alert"
        >
          Payload is unavailable. Showing default homepage content; check the database connection
          and migration to restore editable content.
        </p>
      )}
      <section
        aria-label={content.heroHeading}
        className="relative isolate grid min-h-[540px] place-items-center overflow-hidden px-5 py-16 sm:min-h-[min(760px,calc(100svh-112px))]"
        style={{
          backgroundImage: `linear-gradient(180deg, rgb(13 31 42 / 4%) 20%, rgb(10 31 30 / 35%) 100%), url("${heroBackground}")`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      >
        <div className="flex w-full max-w-[650px] flex-col items-center gap-5 rounded-[2rem] border border-white/40 bg-[#c4d2ec]/75 p-7 shadow-2xl shadow-[#092b3a]/20 backdrop-blur-sm sm:p-11">
          <h1 className="sr-only">{content.heroHeading}</h1>
          <Image
            src="/WordMark.Logo.png"
            alt=""
            width={2872}
            height={1302}
            sizes="(max-width: 640px) 85vw, 600px"
            className="h-auto w-full"
            style={{ height: 'auto' }}
          />
        </div>
      </section>

      <section
        id="our-family"
        aria-labelledby="family-heading"
        className="bg-[#f4f0e8] px-6 py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1fr_0.85fr] md:gap-16 lg:gap-24">
          <div className="max-w-xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">
              {content.familyEyebrow}
            </p>
            <h2
              className="mb-5 text-4xl font-bold leading-tight tracking-tight text-[#183f30] sm:text-5xl lg:text-6xl"
              id="family-heading"
            >
              {content.familyHeading}
            </h2>
            <p className="m-0 text-lg leading-relaxed text-[#3d4039] sm:text-xl">
              {content.familyCopy}
            </p>
            <div className="mt-8 h-1 w-16 rounded-full bg-[#f57900]" />
          </div>

          <div className="relative mx-auto w-full max-w-[440px] md:justify-self-end">
            <div
              aria-hidden="true"
              className="absolute -bottom-3 -right-3 h-full w-full rounded-2xl border-2 border-[#d6a875]/70"
            />
            <Image
              alt={content.familyImageAlt}
              className="relative aspect-[0.72] w-full rounded-2xl object-cover shadow-xl shadow-[#29372e]/15"
              height={familyImage.height}
              src={familyImage.src}
              width={familyImage.width}
              sizes="(max-width: 768px) 90vw, 440px"
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="daniel-story-heading"
        className="bg-[#fbfaf7] px-6 py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[0.85fr_1fr] md:gap-16 lg:gap-24">
          <div className="relative mx-auto w-full max-w-[440px] md:mx-0">
            <div
              aria-hidden="true"
              className="absolute -left-3 -top-3 h-full w-full rounded-2xl bg-[#e8d9c6]"
            />
            <Image
              alt={content.danielImageAlt}
              className="relative aspect-[0.72] w-full rounded-2xl object-cover shadow-xl shadow-[#29372e]/15"
              height={danielImage.height}
              src={danielImage.src}
              width={danielImage.width}
              sizes="(max-width: 768px) 90vw, 440px"
            />
          </div>

          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">
              {content.danielEyebrow}
            </p>
            <h2
              className="mb-6 text-4xl font-bold leading-tight tracking-tight text-[#183f30] sm:text-5xl lg:text-6xl"
              id="daniel-story-heading"
            >
              {content.danielHeading}
            </h2>
            <p className="m-0 text-base leading-8 text-[#4c5049] sm:text-lg">
              {content.danielCopy}
            </p>
            <div className="mt-8 h-1 w-16 rounded-full bg-[#f57900]" />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="lily-story-heading"
        className="bg-[#f4f0e8] px-6 py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1fr_0.85fr] md:gap-16 lg:gap-24">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">
              {content.lilyEyebrow}
            </p>
            <h2
              className="mb-6 text-4xl font-bold leading-tight tracking-tight text-[#183f30] sm:text-5xl lg:text-6xl"
              id="lily-story-heading"
            >
              {content.lilyHeading}
            </h2>
            <p className="m-0 text-base leading-8 text-[#4c5049] sm:text-lg">{content.lilyCopy}</p>
            <div className="mt-8 h-1 w-16 rounded-full bg-[#f57900]" />
          </div>

          <div className="relative mx-auto w-full max-w-[440px] md:justify-self-end">
            <div
              aria-hidden="true"
              className="absolute -bottom-3 -right-3 h-full w-full rounded-2xl border-2 border-[#d6a875]/70"
            />
            <Image
              alt={content.lilyImageAlt}
              className="relative aspect-[0.8] w-full rounded-2xl object-cover shadow-xl shadow-[#29372e]/15"
              height={lilyImage.height}
              src={lilyImage.src}
              width={lilyImage.width}
              sizes="(max-width: 768px) 90vw, 440px"
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="prayer-heading"
        className="overflow-hidden bg-[#fbfaf7] px-6 py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <PrayerGlobe />

          <div className="max-w-xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#c96b19]">
              {content.prayerEyebrow}
            </p>
            <h2
              className="mb-5 text-4xl font-bold leading-tight tracking-tight text-[#183f30] sm:text-5xl lg:text-6xl"
              id="prayer-heading"
            >
              {content.prayerHeading}
            </h2>
            <p className="m-0 text-lg leading-relaxed text-[#4c5049] sm:text-xl">
              {content.prayerCopy}
            </p>
            {prayerFormUrl ? (
              <a
                className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[#183f30] px-7 py-3 font-semibold text-white transition-colors hover:bg-[#245a42] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f57900]"
                href={prayerFormUrl}
                rel="noreferrer"
                target="_blank"
              >
                {content.prayerFormButtonLabel}
              </a>
            ) : (
              <button
                className="mt-8 inline-flex min-h-12 cursor-not-allowed items-center justify-center rounded-full bg-[#183f30]/60 px-7 py-3 font-semibold text-white"
                disabled
                type="button"
              >
                {prayerFormUrlIsInvalid
                  ? 'Prayer form link unavailable'
                  : content.prayerFormUnavailableLabel}
              </button>
            )}
            {prayerFormUrlIsInvalid && (
              <p className="mt-3 text-sm text-[#9a3412]" role="alert">
                The Google Forms URL is invalid. Update it in Payload Admin under Home Page.
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
