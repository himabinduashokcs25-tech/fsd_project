const TARGET_PROFILES = {
  numberedRooms: {
    label: 'Rooms 205–208',
    matches: /\b20[5-8]\b/i,
    weekdayKwh: 14,
    weekendKwh: 3,
  },
  numberedLabs: {
    label: 'Labs 1–4',
    matches: /\blab\s*[1-4]\b/i,
    weekdayKwh: 60,
    weekendKwh: 10,
  },
};

function getTargetProfile(roomName = '') {
  return Object.values(TARGET_PROFILES).find((profile) => profile.matches.test(roomName)) || null;
}

function getTargetForDate(profile, date = new Date()) {
  if (!profile) return null;
  const day = date.getDay();
  const isWeekend = day === 0 || day === 6;
  return {
    ...profile,
    targetKwh: isWeekend ? profile.weekendKwh : profile.weekdayKwh,
    dayType: isWeekend ? 'weekend' : 'weekday',
  };
}

module.exports = { getTargetProfile, getTargetForDate };
