import type { GlobalConfig } from 'payload'

export const Subscriptions: GlobalConfig = {
  slug: 'subscriptions',
  label: 'Subscriptions Page',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'The Peters Family',
    },
    {
      name: 'familyImage',
      label: 'Family image',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description: 'Upload the family photo shown above the subscription form.',
      },
    },
  ],
}
