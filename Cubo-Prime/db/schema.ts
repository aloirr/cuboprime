import { integer, sqliteTable, text, index } from 'drizzle-orm/sqlite-core'
export const rooms = sqliteTable('trio_rooms', {
  code: text('code').primaryKey(),
  revision: integer('revision').notNull(),
  expires: integer('expires').notNull(),
  data: text('data').notNull()
},t=>[index('trio_expiry').on(t.expires)])
