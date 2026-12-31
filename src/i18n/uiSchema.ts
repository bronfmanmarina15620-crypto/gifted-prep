import type { GType } from '../gifted'
import type { Lang } from './types'

export type AreaKey = 'ארצי' | 'השרון' | 'תל אביב והמרכז' | 'חיפה והצפון' | 'ירושלים והסביבה' | 'הדרום'
export type PlatformKey = 'פייסבוק' | 'אתר' | 'אינסטגרם'
export type PlaceKindKey = 'קבוצת הורים' | 'מרכז מחוננים' | 'אתר מידע'

export interface UiStrings {
  siteTitle: string
  brandName: string
  langSwitchAria: string
  back: string
  homeBtn: string
  exit: string
  finish: string
  close: string
  disclaimer: string
  privacy: string
  privacyList: string[]
  calm: string
  waNote: string
  aboutLink: string
  hebrewQuestionsNote: string // empty in Hebrew; shown on practice/exam/review/paper in other languages

  // GType titles & tips
  gtypeTitle: Record<GType, string>
  gtypeShort: Record<GType, string>
  gtypeTip: Record<GType, string>
  examInstr: Record<GType, string>
  kindNames: Record<string, string>
  kindOther: string

  // Landing
  landHeading: string
  landLead: string
  landYear: string
  landGoalTitle: string
  landGoalBody: string
  landTypesTitle: string
  landWhatsTitle: string
  landWhatsList: string[]
  landHowTitle: string
  landHowList: string[]
  landPrivacyTitle: string
  landFree: string
  landUnofficial: string
  landFeedbackTitle: string
  landFeedbackBody: (waUrl: string) => string
  landBuiltBy: string
  landDontShow: string
  landStart: string
  landSkip: string
  landParentsLabel: string
  btnFaq: string
  btnGroups: string

  // Home
  homeLead: string
  btnMixed: string
  btnExam: string
  btnPaper: string
  btnPlan: string
  btnParent: string
  homeWhatIs: string
  homeAttemptsNote: string
  homeOfficialPrefix: string
  homeOfficialLink: string

  // Practice
  chipQuestion: string
  chipCorrect: string
  chipFirstTry: string
  attemptOf3: (n: number) => string
  btnStop: string
  confirmStopPractice: string
  fbBtn: string
  fbNote: string
  fbCopied1: string
  fbCopied2: (arrow: string) => string
  fbNotCopied: (arrow: string) => string
  fbOpenGroup: string
  fbPromptTemplate: (id: string, title: string, plain: string, opts: string) => string
  fbShape: string
  msgGreat: string
  msgGoodNow: string
  msgTryAgain1: string
  msgTryAgain2: string
  helpMsg: string
  btnGotIt: string
  whyRuleTitle: string
  whySentenceTitle: string
  whySentenceNote: string

  // Summary
  sumTitle: string
  sumHelpHeader: string
  sumAllSolved: string
  sumTipLabel: string
  sumAgain: string

  // Mock exam
  examTitle: string
  navTip: string
  examIntroNote: string
  examFullBtn: string
  examFullNote: string
  examBreaksBtn: string
  examSingleBtn: string
  examPickTitle: string
  examBetweenFull: string
  examBetweenBreaks: string
  examElapsed: (mins: number) => string
  examPartHeader: (ec: number, total: number, title: string) => string
  examInstrHeading: string
  examPartMeta: (n: number) => string
  examStartPart: string
  examTimer: (mmss: string) => string
  examTimeUp: string
  examRemind: (n: number) => string
  examPartProgress: (ec: number, total: number, eq: number, qTotal: number) => string
  examQMapAria: (n: number) => string
  examLegendDone: string
  examLegendEmpty: string
  examLegendFlag: string
  examPrev: string
  examFlagged: string
  examFlag: string
  examNext: string
  examToEnd: string
  examUnansweredTitle: (n: number) => string
  examUnansweredBody: string
  examGoEmpty: string
  examEndNow: string
  examEndPart: string
  examResultsTitle: string
  examResultsWellDone: string
  examTblPart: string
  examTblCorrect: string
  examTblEmpty: string
  examTblTime: string
  examReviewBtn: (n: number) => string
  examReviewNote: string
  examAllRight: string

  // Review
  revTitle: string
  revEmpty: string
  revMeta: (cur: number, total: number, choiceText: string, flagged: boolean) => string
  revSkipped: string
  revPicked: (letter: string) => string
  revFlagged: string
  revCorrectLabel: string
  revTogetherTitle: string
  revTogetherBody: string

  // Paper
  paperTitle: string
  paperIntroTitle: string
  paperTips: string[]
  paperOfficialTitle: string
  paperOfficialEx: string
  paperOfficialAns: string
  paperOfficialNote: string
  paperSiteTitle: string
  paperSiteNote: string
  paperPer5: string
  paperPer10: string
  paperAddKey: string
  paperMakeBtn: string
  paperReprintBtn: string
  paperPickOneAlert: string
  paperSheetHead: string
  paperSheetNameDate: (date: string) => string
  paperSheetNote: string
  paperPartHead: (n: number, title: string) => string
  paperPartMins: (mins: number) => string
  paperKeyHead: string
  paperKeyPart: string
  paperKeyQ: string
  paperKeyA: string

  // Plan
  planTitle: string
  planWeekOf: (week: number, total: number, phase: string) => string
  planWeekSing: string
  planWeeksPlur: string
  planTodayTitle: string
  planBtnStart: string
  planBtnDoneAgain: string
  planBtnMock: string
  planProgressLabel: string
  planProgressText: (done: number, planned: number) => string
  planProgressNote: string
  planNext7: string
  planRestShort: string
  planMockShort: string
  planRestartBtn: string
  planRestartConfirm: string
  weekdaysShort: readonly [string, string, string, string, string, string, string]
  dayPrefix: (shortDay: string) => string
  planPhases: readonly { id: 'intro' | 'build' | 'boost' | 'mocks' | 'rest'; name: string; goal: string }[]
  planDoneText: string
  planNotStartedText: string
  planRestText: string
  planMockText: string
  planPracticeIntro: (typeName: string) => string
  planPracticeWeak: (typeName: string) => string
  planPracticeMixed: string
  planPracticeRot: (typeName: string) => string
  planPracticeRestWeek: string
  planPracticeFocus: (typeName: string) => string

  // Parent & Insights
  pinTitle: string
  pinLead: string
  pinEnter: string
  pinForgot: string
  pinWrong: string
  parentTitle: string
  parentBottomLine: string
  parentConclusions: string
  parentRecentMocks: string
  parentMockFull: string
  parentMockSingle: string
  parentReviewMini: (n: number) => string
  parentMocksNote: string
  parentPaceTitle: string
  parentPaceList: string[]
  parentFaqBtn: string
  parentTipsTitle: string
  parentEasyHardTitle: string
  parentDailyLogTitle: string
  parentPinTitle: string
  parentPinHas: string
  parentPinNone: string
  parentPinLocal: string
  parentPinPlaceholder: string
  parentPinSave: string
  parentPinRemove: string
  parentPinInvalid: string
  parentPinSaved: string
  parentIdeasTitle: string
  parentIdeasBtn: string
  parentWipeBtn: string
  parentWipeConfirm: string
  parentNoPracticeYet: string
  parentEasy: (items: string) => string
  parentHard: (items: string) => string
  parentNeither: string
  parentOnlyOneDay: (topic: string) => string
  parentOnlyOneAll: (topic: string) => string
  parentTblType: string
  parentTblCount: string
  parentTblFirst: string
  parentTblOrderNote: string
  parentGroups: readonly [string, string, string, string]
  parentTapDay: string
  parentExercisesCount: (n: number) => string
  parentAvgPerExercise: (t: string) => string
  parentUpdatedNote: string
  parentNotInBank: string
  parentTryTag: (n: number) => string
  parentCorrectTag: string
  parentOutcomeFirst: string
  parentOutcomeSolved: (n: number) => string
  parentOutcomeHelp: string
  parentSeeFull: string
  parentCloseFull: string
  parentAttemptsLabel: string
  parentTimeLabel: string
  parentOrderLabel: string
  parentNoAnswer: string

  // Insights
  insNotEnough: string
  insStrongest: (topic: string, pct: number) => string
  insHardest: (topic: string, pct: number, help: number) => string
  insImproving: (a: number, b: number) => string
  insDeclining: (a: number, b: number) => string
  insSteady: (b: number) => string
  insSlowCorrect: (list: string) => string
  insFastWrong: (list: string) => string
  insRepeatedMiss: (items: string) => string
  insTimes: (n: number) => string
  insWeekSummary: (n: number, pct: number) => string
  insWeekNone: string
  insBottomBestFocus: (strong: string, weak: string) => string
  insBottomDontRush: string
  insSec: (s: number) => string
  insMin: (m: number, s: string) => string

  // About
  aboutTitle: string
  aboutWhatLabel: string
  aboutWhatBody: string
  aboutImportantLabel: string
  aboutImportantExtra: string
  aboutPrivacyLabel: string
  aboutOfficialLabel: string
  aboutOfficialPrefix: string
  aboutOfficialDesc: string
  aboutOfficialEx: string
  aboutOfficialAns: string
  aboutBuiltBy: (waUrl: string) => string

  // Resume & Replace
  resumeHeading: string
  resumePractice: (what: string) => string
  resumeMixed: string
  resumeExam: (mode: string) => string
  resumeMode: Record<'full' | 'breaks' | 'single', string>
  resumeReview: string
  resumeQOf: (cur: number, total: number) => string
  resumePartOf: (cur: number, total: number) => string
  resumeBeforePart: string
  resumeLeft: (mmss: string) => string
  resumeQNum: (cur: number) => string
  resumeContinueBtn: string
  resumeRestartBtn: string
  replaceText: string
  replaceYes: string
  replaceNo: string

  // Groups
  groupsTitle: string
  groupsLead: (count: number) => string
  groupsOurTitle: string
  groupsOurLinks: readonly { name: string; desc: string; url: string }[]
  groupsDirTitle: string
  groupsSearchLabel: string
  groupsSearchPlaceholder: string
  groupsFilterAria: string
  groupsAllChip: string
  groupsAreas: Record<AreaKey, string>
  groupsPlatforms: Record<PlatformKey, string>
  groupsKinds: Record<PlaceKindKey, string>
  groupsCountAll: (n: number) => string
  groupsCountFiltered: (shown: number, total: number) => string
  groupsEmpty: string
  groupsHebrewDirNote: string // empty in Hebrew
  groupsMinistryTitle: string
  groupsMinistryLinks: readonly { name: string; desc: string; url: string }[]
  groupsMinistryIntro: string
  groupsInvite: (waUrl: string) => string
}

export type UiMap = Record<Lang, UiStrings>
