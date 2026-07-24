export const copy = {
  appName: 'Random Cook',
  tagline: 'Let dinner choose itself.',
  foodSafety:
    'Random Cook organizes recipes you choose. It does not verify allergens, nutrition, food safety, or cooking temperatures. Check ingredients and follow trusted food-safety guidance for your situation.',
  dietaryHelper:
    'Labels are personal organization only. Always verify ingredients and allergens yourself.',
  onboarding: {
    welcomeTitle: 'Let dinner choose itself.',
    welcomeBody:
      'Add meals you already know, draw one when you cannot decide, and turn cooking into a small daily quest.',
    buildPrimary: 'Build my cookbook',
    starterSecondary: 'Choose starter dishes',
    loop: [
      { title: 'Add your favorites', body: 'Save a name now; ingredients and steps can come later.' },
      { title: 'Draw a meal', body: 'Filter by time or mood, then get one balanced random pick.' },
      { title: 'Cook and progress', body: 'Follow your recipe, earn XP, and explore your Flavor Atlas.' },
    ],
    firstDrawTitle: 'Your quest deck is ready.',
    firstDrawBody:
      'Random Cook will choose only from active dishes that match your filters. You can always pick another for free.',
    firstDrawAction: 'Draw my first meal',
  },
  empty: {
    cookbook: {
      title: 'Your quest deck is empty',
      body: 'Add dishes you already enjoy, then let Random Cook decide.',
      action: 'Add a dish',
    },
    search: { title: 'No dishes found', body: 'Try another word or clear a filter.', action: 'Clear filters' },
    draw: { title: 'Nothing matches every filter', body: 'Relax one choice or include recently cooked dishes.', action: 'Review filters' },
    history: { title: 'Your first cooking quest awaits', body: 'Complete a dish and it will appear here.', action: 'Draw a meal' },
    achievements: { title: 'Your badge shelf is ready', body: 'Cook, explore new dishes, and build your cookbook.', action: 'View starter goals' },
    offline: { title: 'Offline, still cook-ready', body: 'Your cookbook, draw, and cooking mode remain available.', action: 'Dismiss' },
  },
  errors: {
    saveValidation: 'Check the highlighted fields. Your draft is still here.',
    storageQuota:
      'This device is low on site storage. Save without the photo, remove unused photos, or export a backup.',
    unsupportedImport:
      'This backup uses a newer format than this app supports. Update Random Cook and try again.',
    invalidImport: 'This file is not a valid Random Cook backup. Nothing was changed.',
    migrationFailure:
      'We could not upgrade your local cookbook safely. Export recoverable data or retry before resetting.',
    wakeLockUnavailable:
      'Keep your screen awake manually while cooking. Your progress will still save.',
    generic: 'That did not work, but your saved data is safe. Try again.',
  },
  offlineBanner: 'Offline — your cookbook and draws still work.',
} as const;
