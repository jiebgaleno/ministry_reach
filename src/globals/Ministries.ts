import type { GlobalConfig } from 'payload'
import { ministriesPageDefaults } from './ministriesPageDefaults'

function ministryArray(name: 'inReach' | 'outreach', singularLabel: string) {
  return {
    name,
    label: singularLabel,
    type: 'array' as const,
    labels: {
      singular: singularLabel,
      plural: singularLabel,
    },
    admin: {
      initCollapsed: true,
      description: `Add, edit, or reorder ${singularLabel} ministries.`,
    },
    fields: [
      {
        name: 'title',
        label: 'Ministry name',
        type: 'text' as const,
        required: true,
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea' as const,
      },
      {
        name: 'image',
        label: 'Icon or image',
        type: 'upload' as const,
        relationTo: 'media' as const,
      },
    ],
  }
}

export const Ministries: GlobalConfig = {
  slug: 'ministries',
  label: 'Ministries Page',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'pageHeading',
      label: 'Page heading',
      type: 'text',
      defaultValue: ministriesPageDefaults.pageHeading,
    },
    {
      type: 'collapsible',
      label: 'InReach',
      fields: [
        {
          name: 'inReachHeading',
          label: 'Section heading',
          type: 'text',
          defaultValue: ministriesPageDefaults.inReachHeading,
        },
        ministryArray('inReach', 'InReach ministry'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Outreach',
      fields: [
        {
          name: 'outreachHeading',
          label: 'Section heading',
          type: 'text',
          defaultValue: ministriesPageDefaults.outreachHeading,
        },
        ministryArray('outreach', 'Outreach ministry'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Building Projects',
      fields: [
        {
          name: 'buildingProjectsHeading',
          label: 'Section heading',
          type: 'text',
          defaultValue: ministriesPageDefaults.buildingProjectsHeading,
        },
        {
          name: 'buildingProjects',
          label: 'Building projects',
          type: 'array',
          labels: {
            singular: 'Building project',
            plural: 'Building projects',
          },
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'title',
              label: 'Project name',
              type: 'text',
              required: true,
            },
            {
              name: 'description',
              label: 'Description',
              type: 'textarea',
            },
            {
              name: 'progress',
              label: 'Progress (%)',
              type: 'number',
              min: 0,
              max: 100,
              defaultValue: 0,
            },
            {
              name: 'donateLink',
              label: 'Donate link',
              type: 'text',
            },
            {
              name: 'image',
              label: 'Project image',
              type: 'upload',
              relationTo: 'media',
            },
          ],
        },
      ],
    },
  ],
}
