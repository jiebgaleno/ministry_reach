import type { GlobalConfig } from 'payload'

export const EmailSettings: GlobalConfig = {
  slug: 'email-settings',
  label: 'Email & Gmail Settings',
  admin: {
    group: 'Settings',
    description:
      'Set the Gmail addresses that should receive Contact and Subscription form messages.',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'contactRecipientEmail',
      label: 'Gmail address for Contact messages',
      type: 'email',
      required: false,
      admin: {
        description:
          'Enter the Gmail address that should receive new Contact form messages.',
      },
    },
    {
      name: 'subscriptionRecipientEmail',
      label: 'Gmail address for Subscriptions',
      type: 'email',
      required: false,
      admin: {
        description:
          'Enter the Gmail address that should receive new Subscription notifications.',
      },
    },
  ],
}
