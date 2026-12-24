import type { GlobalConfig } from 'payload'
import { normalizeGoogleFormsUrl } from '../utils/googleFormsUrl'
import { partnersPageDefaults } from './partnersPageDefaults'

function googleFormsUrlField() {
  return {
    name: 'signupFormUrl',
    label: 'Google Forms URL',
    type: 'text' as const,
    defaultValue: partnersPageDefaults.signupFormUrl,
    validate: (value: string | string[] | null | undefined) => {
      if (typeof value !== 'string' || !value) {
        return true
      }

      return normalizeGoogleFormsUrl(value)
        ? true
        : 'Use a secure Google Forms URL from docs.google.com or forms.gle.'
    },
    admin: {
      description: 'Paste the public Google Forms share link. Visitors will open it in a new tab.',
      placeholder: 'https://docs.google.com/forms/...',
    },
  }
}

function externalLinkField(name: 'missionBoardLink' | 'sendingChurchLink', label: string) {
  return {
    name,
    label,
    type: 'text' as const,
    validate: (value: string | string[] | null | undefined) => {
      if (typeof value !== 'string' || !value) {
        return true
      }

      try {
        const url = new URL(value)
        return url.protocol === 'http:' || url.protocol === 'https:' ? true : 'Use an http or https URL.'
      } catch {
        return 'Enter a valid URL.'
      }
    },
    admin: {
      description: 'Paste the full external URL, including https://.',
      placeholder: 'https://example.org',
    },
  }
}

function partnerArray(name: 'pastors' | 'volunteers', singularLabel: string) {
  return {
    name,
    label: singularLabel === 'Pastor' ? 'Pastors' : 'Volunteers',
    type: 'array' as const,
    labels: {
      singular: singularLabel,
      plural: singularLabel === 'Pastor' ? 'Pastors' : 'Volunteers',
    },
    admin: {
      initCollapsed: true,
      description: `Add, edit, or reorder ${singularLabel.toLowerCase()} profiles shown on the Partners page.`,
    },
    fields: [
      {
        name: 'name',
        label: 'Name',
        type: 'text' as const,
        required: true,
      },
      {
        name: 'position',
        label: 'Position',
        type: 'text' as const,
        required: true,
      },
      {
        name: 'bio',
        label: 'Bio',
        type: 'textarea' as const,
        defaultValue: 'Need update... their ministry, specific needs',
      },
      {
        name: 'photo',
        label: 'Photo',
        type: 'upload' as const,
        relationTo: 'media' as const,
      },
      {
        name: 'supportGoal',
        label: 'Support goal',
        type: 'number' as const,
        required: true,
        min: 1,
        defaultValue: 100,
        admin: {
          description: 'The percentage is calculated from the number of named supporters divided by this goal.',
        },
      },
      {
        name: 'supporters',
        label: 'Supporters',
        type: 'array' as const,
        labels: {
          singular: 'Supporter',
          plural: 'Supporters',
        },
        admin: {
          initCollapsed: true,
          description: 'Add one row per person supporting this ministry.',
        },
        fields: [
          {
            name: 'name',
            label: 'Name',
            type: 'text' as const,
            required: true,
          },
        ],
      },
    ],
  }
}

export const Partners: GlobalConfig = {
  slug: 'partners',
  label: 'Partners Page',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Page introduction',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'eyebrow',
          label: 'Intro label',
          type: 'text',
          defaultValue: partnersPageDefaults.eyebrow,
        },
        {
          name: 'heading',
          label: 'Heading',
          type: 'text',
          defaultValue: partnersPageDefaults.heading,
        },
        {
          name: 'intro',
          label: 'Intro text',
          type: 'textarea',
          defaultValue: partnersPageDefaults.intro,
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Pastors',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'pastorsHeading',
          label: 'Section heading',
          type: 'text',
          defaultValue: partnersPageDefaults.pastorsHeading,
        },
        {
          name: 'pastorsCopy',
          label: 'Section description',
          type: 'textarea',
          defaultValue: partnersPageDefaults.pastorsCopy,
        },
        partnerArray('pastors', 'Pastor'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Volunteers',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'volunteersHeading',
          label: 'Section heading',
          type: 'text',
          defaultValue: partnersPageDefaults.volunteersHeading,
        },
        {
          name: 'volunteersCopy',
          label: 'Section description',
          type: 'textarea',
          defaultValue: partnersPageDefaults.volunteersCopy,
        },
        partnerArray('volunteers', 'Volunteer'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Mission Board and Sending Church',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'missionBoardHeading',
          label: 'Mission Board heading',
          type: 'text',
          defaultValue: partnersPageDefaults.missionBoardHeading,
        },
        {
          ...externalLinkField('missionBoardLink', 'Mission Board link'),
        },
        {
          name: 'sendingChurchHeading',
          label: 'Sending Church heading',
          type: 'text',
          defaultValue: partnersPageDefaults.sendingChurchHeading,
        },
        {
          ...externalLinkField('sendingChurchLink', 'Sending Church link'),
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Sign-up invitation',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'signupEyebrow',
          label: 'Intro label',
          type: 'text',
          defaultValue: partnersPageDefaults.signupEyebrow,
        },
        {
          name: 'signupHeading',
          label: 'Heading',
          type: 'text',
          defaultValue: partnersPageDefaults.signupHeading,
        },
        {
          name: 'signupCopy',
          label: 'Text',
          type: 'textarea',
          defaultValue: partnersPageDefaults.signupCopy,
        },
        googleFormsUrlField(),
        {
          name: 'signupButtonLabel',
          label: 'Button label',
          type: 'text',
          defaultValue: partnersPageDefaults.signupButtonLabel,
        },
        {
          name: 'signupUnavailableLabel',
          label: 'Label when no form is configured',
          type: 'text',
          defaultValue: partnersPageDefaults.signupUnavailableLabel,
        },
      ],
    },
  ],
}
