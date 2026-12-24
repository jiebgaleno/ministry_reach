import type { GlobalConfig } from 'payload'
import { homePageDefaults } from './homePageDefaults'
import { normalizeGoogleFormsUrl } from '../utils/googleFormsUrl'

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Home Page',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Hero',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'heroHeading',
          label: 'Accessible heading',
          type: 'text',
          defaultValue: homePageDefaults.heroHeading,
          admin: {
            description: 'Screen-reader heading displayed over the hero image.',
          },
        },
        {
          name: 'heroBackground',
          label: 'Background image',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Optional. Leave empty to keep the current background image.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Our family',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'familyEyebrow',
          label: 'Intro label',
          type: 'text',
          defaultValue: homePageDefaults.familyEyebrow,
        },
        {
          name: 'familyHeading',
          label: 'Heading',
          type: 'text',
          defaultValue: homePageDefaults.familyHeading,
        },
        {
          name: 'familyCopy',
          label: 'Text',
          type: 'textarea',
          defaultValue: homePageDefaults.familyCopy,
        },
        {
          name: 'familyImage',
          label: 'Photo',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'familyImageAlt',
          label: 'Photo description',
          type: 'text',
          defaultValue: homePageDefaults.familyImageAlt,
        },
      ],
    },
    {
      type: 'collapsible',
      label: "Daniel's story",
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'danielEyebrow',
          label: 'Intro label',
          type: 'text',
          defaultValue: homePageDefaults.danielEyebrow,
        },
        {
          name: 'danielHeading',
          label: 'Heading',
          type: 'text',
          defaultValue: homePageDefaults.danielHeading,
        },
        {
          name: 'danielCopy',
          label: 'Text',
          type: 'textarea',
          defaultValue: homePageDefaults.danielCopy,
        },
        {
          name: 'danielImage',
          label: 'Photo',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'danielImageAlt',
          label: 'Photo description',
          type: 'text',
          defaultValue: homePageDefaults.danielImageAlt,
        },
      ],
    },
    {
      type: 'collapsible',
      label: "Lily's story",
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'lilyEyebrow',
          label: 'Intro label',
          type: 'text',
          defaultValue: homePageDefaults.lilyEyebrow,
        },
        {
          name: 'lilyHeading',
          label: 'Heading',
          type: 'text',
          defaultValue: homePageDefaults.lilyHeading,
        },
        {
          name: 'lilyCopy',
          label: 'Text',
          type: 'textarea',
          defaultValue: homePageDefaults.lilyCopy,
        },
        {
          name: 'lilyImage',
          label: 'Photo',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'lilyImageAlt',
          label: 'Photo description',
          type: 'text',
          defaultValue: homePageDefaults.lilyImageAlt,
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Prayer request',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'prayerEyebrow',
          label: 'Intro label',
          type: 'text',
          defaultValue: homePageDefaults.prayerEyebrow,
        },
        {
          name: 'prayerHeading',
          label: 'Heading',
          type: 'text',
          defaultValue: homePageDefaults.prayerHeading,
        },
        {
          name: 'prayerCopy',
          label: 'Text',
          type: 'textarea',
          defaultValue: homePageDefaults.prayerCopy,
        },
        {
          name: 'prayerFormUrl',
          label: 'Google Forms URL',
          type: 'text',
          defaultValue: homePageDefaults.prayerFormUrl,
          validate: (value: string | string[] | null | undefined) => {
            if (typeof value !== 'string' || !value) {
              return true
            }

            return normalizeGoogleFormsUrl(value)
              ? true
              : 'Use a secure Google Forms URL from docs.google.com or forms.gle.'
          },
          admin: {
            description:
              'Paste the public Google Forms share link. Visitors will open it in a new tab.',
            placeholder: 'https://docs.google.com/forms/...',
          },
        },
        {
          name: 'prayerFormButtonLabel',
          label: 'Button label',
          type: 'text',
          defaultValue: homePageDefaults.prayerFormButtonLabel,
        },
        {
          name: 'prayerFormUnavailableLabel',
          label: 'Label when no form is configured',
          type: 'text',
          defaultValue: homePageDefaults.prayerFormUnavailableLabel,
        },
      ],
    },
  ],
}
