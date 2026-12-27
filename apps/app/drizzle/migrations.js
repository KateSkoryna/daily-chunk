// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_create_profile.sql';
import m0001 from './0001_create_words.sql';
import m0002 from './0002_create_lessons.sql';
import m0003 from './0003_add_word_tip.sql';
import m0004 from './0004_add_profile_level.sql';
import m0005 from './0005_lesson_xp_only.sql';
import m0006 from './0006_create_review_log.sql';
import m0007 from './0007_retag_other_words.sql';
import m0008 from './0008_create_boss_round.sql';
import m0009 from './0009_boss_round_mistakes.sql';
import m0010 from './0010_add_profile_settings.sql';
import m0011 from './0011_add_digest_days.sql';
import m0012 from './0012_add_word_checks_per_day.sql';
import m0013 from './0013_drop_digest_days.sql';
import m0014 from './0014_add_digest_schedule.sql';
import m0015 from './0015_add_words_per_lesson.sql';
import m0016 from './0016_add_name_sex_notifications.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004,
m0005,
m0006,
m0007,
m0008,
m0009,
m0010,
m0011,
m0012,
m0013,
m0014,
m0015,
m0016
    }
  }
  