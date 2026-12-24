import type { GlobalConfig } from 'payload'
import { aboutPageDefaults } from './aboutPageDefaults'

export const About: GlobalConfig = {
  slug: 'about',
  label: 'About Page',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'missionVisionEyebrow',
      label: 'Mission and vision intro label',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.missionVisionEyebrow,
    },
    {
      name: 'missionVisionTitle',
      label: 'Mission and vision heading',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.missionVisionTitle,
    },
    {
      name: 'missionLabel',
      label: 'Mission label',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.missionLabel,
    },
    {
      name: 'mission',
      label: 'Mission statement',
      type: 'textarea',
      required: true,
      defaultValue: aboutPageDefaults.mission,
    },
    {
      name: 'visionLabel',
      label: 'Vision label',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.visionLabel,
    },
    {
      name: 'vision',
      label: 'Vision statement',
      type: 'textarea',
      required: true,
      defaultValue: aboutPageDefaults.vision,
    },
    {
      name: 'scriptureReference',
      label: 'Scripture reference',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.scriptureReference,
    },
    {
      name: 'scripture',
      label: 'Scripture text',
      type: 'textarea',
      required: true,
      defaultValue: aboutPageDefaults.scripture,
    },
    {
      name: 'faithEyebrow',
      label: 'Statement of faith intro label',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.faithEyebrow,
    },
    {
      name: 'faithTitle',
      label: 'Statement of faith heading',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.faithTitle,
    },
    {
      name: 'faithSubtitle',
      label: 'Core doctrines heading',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.faithSubtitle,
    },
    {
      name: 'coreDoctrines',
      label: 'Core doctrines',
      type: 'array',
      labels: {
        singular: 'Doctrine',
        plural: 'Doctrines',
      },
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'title',
          label: 'Doctrine title',
          type: 'text',
          required: true,
        },
        {
          name: 'body',
          label: 'Doctrine text',
          type: 'textarea',
          required: true,
        },
      ],
      defaultValue: aboutPageDefaults.coreDoctrines,
    },
    {
      name: 'secondaryDoctrinesTitle',
      label: 'Secondary doctrines heading',
      type: 'text',
      required: true,
      defaultValue: aboutPageDefaults.secondaryDoctrinesTitle,
    },
    {
      name: 'secondaryDoctrines',
      label: 'Secondary doctrines',
      type: 'array',
      labels: {
        singular: 'Doctrine',
        plural: 'Doctrines',
      },
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'title',
          label: 'Doctrine title',
          type: 'text',
          required: true,
        },
        {
          name: 'body',
          label: 'Doctrine text',
          type: 'textarea',
          required: true,
        },
      ],
      defaultValue: aboutPageDefaults.secondaryDoctrines,
    },
  ],
}
