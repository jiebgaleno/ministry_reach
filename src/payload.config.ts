import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { About } from './globals/About'
import { Home } from './globals/Home'
import { Partners } from './globals/Partners'
import { Ministries } from './globals/Ministries'
import { Subscriptions } from './collections/Subscriptions'
import { Subscriptions as SubscriptionsPage } from './globals/Subscriptions'
import { ContactMessages } from './collections/ContactMessages'
import { EmailSettings } from './globals/EmailSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const smtpHost = process.env.SMTP_HOST
const smtpUser = process.env.SMTP_USER
const smtpPass = process.env.SMTP_PASS
const smtpPort = Number(process.env.SMTP_PORT || 587)
const smtpConfigured = Boolean(smtpHost && smtpUser && smtpPass)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  email: smtpConfigured
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || smtpUser!,
        defaultFromName: process.env.EMAIL_FROM_NAME || 'Ministry Reach',
        skipVerify: process.env.SMTP_SKIP_VERIFY === 'true',
        transportOptions: {
          host: smtpHost,
          port: smtpPort,
          secure: process.env.SMTP_SECURE
            ? process.env.SMTP_SECURE === 'true'
            : smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        },
      })
    : undefined,
  collections: [Users, Media, Subscriptions, ContactMessages],
  globals: [Home, About, Partners, Ministries, SubscriptionsPage, EmailSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    push: process.env.NODE_ENV === 'development',
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [],
})
