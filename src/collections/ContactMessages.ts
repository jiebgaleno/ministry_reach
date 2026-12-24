import type { CollectionConfig } from 'payload'

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['name', 'email', 'subject', 'createdAt'],
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'subject',
      type: 'text',
      required: true,
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data

        return {
          ...data,
          name: typeof data.name === 'string' ? data.name.trim() : data.name,
          email: typeof data.email === 'string' ? data.email.trim().toLowerCase() : data.email,
          subject: typeof data.subject === 'string' ? data.subject.trim() : data.subject,
          message: typeof data.message === 'string' ? data.message.trim() : data.message,
        }
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc

        let emailSettings: { contactRecipientEmail?: unknown } = {}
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
          (typeof emailSettings.contactRecipientEmail === 'string'
            ? emailSettings.contactRecipientEmail
            : '') ||
          process.env.CONTACT_RECIPIENT_EMAIL ||
          process.env.EMAIL_RECIPIENT ||
          process.env.SMTP_USER

        if (!recipient) {
          console.warn(
            'Contact message saved, but no email recipient is configured in Payload or environment variables.',
          )
          return doc
        }

        try {
          await req.payload.sendEmail({
            to: recipient,
            replyTo: typeof doc.email === 'string' ? doc.email : undefined,
            subject: `New contact message: ${String(doc.subject || 'No subject')}`,
            text: [
              `Name: ${String(doc.name || '')}`,
              `Email: ${String(doc.email || '')}`,
              `Subject: ${String(doc.subject || '')}`,
              '',
              String(doc.message || ''),
            ].join('\n'),
          })
        } catch (error) {
          console.error('Failed to send contact message notification.', error)
        }

        return doc
      },
    ],
  },
}
