import { Platform, TextStyle } from 'react-native';

const systemFont = Platform.select({
  ios: '-apple-system',
  android: 'Roboto',
  default: 'System',
});

export const fonts: Record<string, TextStyle> = {
  journalTitle: {
    fontFamily: 'Georgia',
    fontSize: 22,
    fontStyle: 'italic',
  },
  journalTitleLg: {
    fontFamily: 'Georgia',
    fontSize: 26,
    fontStyle: 'italic',
  },
  sectionHead: {
    fontFamily: systemFont,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  body: {
    fontFamily: systemFont,
    fontSize: 15,
    lineHeight: 24,
  },
  bodySmall: {
    fontFamily: systemFont,
    fontSize: 13,
    lineHeight: 20,
  },
  caption: {
    fontFamily: systemFont,
    fontSize: 11,
  },
  amount: {
    fontFamily: systemFont,
    fontSize: 22,
    fontWeight: '500',
  },
  amountSm: {
    fontFamily: systemFont,
    fontSize: 15,
    fontWeight: '500',
  },
  tabLabel: {
    fontFamily: systemFont,
    fontSize: 9,
    letterSpacing: 0.5,
    textTransform: 'lowercase',
  },
};
