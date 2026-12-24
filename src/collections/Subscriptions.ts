import type { CollectionConfig } from 'payload'

export const Subscriptions: CollectionConfig = {
  slug: 'subscriptions',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['firstName', 'lastName', 'email', 'subscribed', 'createdAt'],
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'firstName',
      type: 'text',
      required: true,
    },
    {
      name: 'lastName',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
    },
    {
      name: 'subscribed',
      type: 'checkbox',
      defaultValue: true,
      required: true,
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data

        return {
          ...data,
          firstName: typeof data.firstName === 'string' ? data.firstName.trim() : data.firstName,
          lastName: typeof data.lastName === 'string' ? data.lastName.trim() : data.lastName,
          email: typeof data.email === 'string' ? data.email.trim().toLowerCase() : data.email,
        }
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc

        let emailSettings: { subscriptionRecipientEmail?: unknown } = {}
        try {
          emailSettings = await req.payload.findGlobal({
            slug: 'email-settings',
            overrideAccess: true,
          })
        } catch (error) {
          console.warn(
            'Email Settings global is unavailable; using environment recipient fallbacks.',
            error,
          )
        }
        const recipient =
          (typeof emailSettings.subscriptionRecipientEmail === 'string'
            ? emailSettings.subscriptionRecipientEmail
            : '') ||
          process.env.SUBSCRIPTION_RECIPIENT_EMAIL ||
          process.env.EMAIL_RECIPIENT ||
          process.env.SMTP_USER

        if (!recipient) {
          console.warn(
            'Subscription saved, but no email recipient is configured in Payload or environment variables.',
          )
          return doc
        }

        try {
          await req.payload.sendEmail({
            to: recipient,
            replyTo: typeof doc.email === 'string' ? doc.email : undefined,
            subject: 'New Ministry Reach subscription',
            text: [
              `Name: ${String(doc.firstName || '')} ${String(doc.lastName || '')}`,
              `Email: ${String(doc.email || '')}`,
              `Subscribed: ${doc.subscribed ? 'Yes' : 'No'}`,
            ].join('\n'),
          })
        } catch (error) {
          console.error('Failed to send subscription notification.', error)
        }

        return doc
      },
    ],
  },
}
