import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core'

export const downloadPlatforms = [
  'linux-amd64',
  'linux-arm64',
  'darwin-amd64',
  'darwin-arm64',
] as const
export const installations = sqliteTable(
  'installations',
  {
    id: text().primaryKey(),
    edition: text().notNull(),
    version: text().notNull(),
    arch: text().notNull(),
    os: text().notNull(),
    firstSeen: integer('first_seen').notNull(),
    lastSeen: integer('last_seen').notNull(),
    credential: text().notNull(),
    permit: text().notNull(),
  },
  (t) => [index('last_contact').on(t.lastSeen)],
)

export const permits = sqliteTable(
  'permits',
  {
    permit: text().primaryKey(),
    id: text().notNull(),
    credential: text().notNull(),
    expires: integer().notNull(),
  },
  (t) => [index('pending').on(t.id), index('permit_expiry').on(t.expires)],
)

export const limits = sqliteTable(
  'limits',
  {
    bucket: text().primaryKey(),
    requests: integer().notNull(),
    expires: integer().notNull(),
  },
  (t) => [index('limit_expiry').on(t.expires)],
)

export const daily = sqliteTable('daily', {
  day: text().primaryKey(),
  newCount: integer('new_count').notNull(),
})

export const downloads = sqliteTable(
  'downloads',
  {
    day: text().notNull(),
    platform: text({ enum: downloadPlatforms }).notNull(),
    requests: integer().notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (t) => [primaryKey({ columns: [t.day, t.platform] })],
)

export const updateDedup = sqliteTable('update_dedup', {
  id: text().primaryKey(),
  firstSeen: integer('first_seen').notNull(),
})

export const samples = sqliteTable('samples', {
  day: text().primaryKey(),
  sampledAt: integer('sampled_at').notNull(),
  running7d: integer('running_7d').notNull(),
  running30d: integer('running_30d').notNull(),
})

export const snapshot = sqliteTable('snapshot', {
  id: integer().primaryKey(),
  asOf: integer('as_of').notNull(),
  data: text().notNull(),
})
