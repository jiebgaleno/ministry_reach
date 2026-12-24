import * as migration_20261121_081938_initial_schema from './20261121_081938_initial_schema'
import * as migration_20261121_082224_add_ministry_schemas from './20261121_082224_add_ministry_schemas'
import * as migration_20261208_054405_about_page_content from './20261208_054405_about_page_content'
import * as migration_20261208_060551_home_page_content from './20261208_060551_home_page_content'
import * as migration_20261209_003000_partners_page_content from './20261209_003000_partners_page_content'
import * as migration_20261217_000000_partners_content from './20261217_000000_partners_content'
import * as migration_20261217_160000_ministries_page from './20261217_160000_ministries_page'
import * as migration_20261224_000000_email_settings from './20261224_000000_email_settings'

export const migrations = [
  {
    up: migration_20261121_081938_initial_schema.up,
    down: migration_20261121_081938_initial_schema.down,
    name: '20261121_081938_initial_schema',
  },
  {
    up: migration_20261121_082224_add_ministry_schemas.up,
    down: migration_20261121_082224_add_ministry_schemas.down,
    name: '20261121_082224_add_ministry_schemas',
  },
  {
    up: migration_20261208_054405_about_page_content.up,
    down: migration_20261208_054405_about_page_content.down,
    name: '20261208_054405_about_page_content',
  },
  {
    up: migration_20261208_060551_home_page_content.up,
    down: migration_20261208_060551_home_page_content.down,
    name: '20261208_060551_home_page_content',
  },
  {
    up: migration_20261209_003000_partners_page_content.up,
    down: migration_20261209_003000_partners_page_content.down,
    name: '20261209_003000_partners_page_content',
  },
  {
    up: migration_20261217_000000_partners_content.up,
    down: migration_20261217_000000_partners_content.down,
    name: '20261217_000000_partners_content',
  },
  {
    up: migration_20261217_160000_ministries_page.up,
    down: migration_20261217_160000_ministries_page.down,
    name: '20261217_160000_ministries_page',
  },
  {
    up: migration_20261224_000000_email_settings.up,
    down: migration_20261224_000000_email_settings.down,
    name: '20261224_000000_email_settings',
  },
]
