import type { GlobalConfig } from 'payload'

export const EmailSettings: GlobalConfig = {
  slug: 'email-settings',
  label: 'Email Settings',
  access: {
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'contactRecipientEmail',
      label: 'Contact message recipient',
      type: 'email',
      required: false,
      admin: {
        description:
          'Gmail/address that receives contact form notifications. Leave blank to use environment fallbacks.',
      },
    },
    {
      name: 'subscriptionRecipientEmail',
      label: 'Subscription recipient',
      type: 'email',
      required: false,
      admin: {
        description:
          'Gmail/address that receives subscription notifications. Leave blank to use environment fallbacks.',
      },
    },
  ],
}
