import type { CamelCasedPropertiesDeep } from 'type-fest';

export type TimeRange = {
  start: Date;
  end: Date;
};

export type RawLogbookEntry = {
  when: string;
  name: string;
  message?: string;
  domain?: string;
  entity_id?: string;
  context_id?: string;
  context_user_id?: string | null;
  icon?: string;
  source?: string;
};

export type LogbookEntry = CamelCasedPropertiesDeep<RawLogbookEntry>;
